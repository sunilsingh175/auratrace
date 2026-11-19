"""
Validates a unified diff patch before it reaches the sandbox.

Checks applied (in order):
  1. Non-empty, minimum length, NO_PATCH_AVAILABLE sentinel
  2. Size limit (50 KB)
  3. Diff headers (--- / +++) present
  4. At least one valid hunk header (@@ ... @@)
  5. Forbidden destructive-pattern list
  6. safety.py inspect_patch() -- path traversal, restricted files/dirs, dangerous commands
  7. Language mismatch -- conservative exclusive-token check
  8. Comment-only / no-op additions
  9. File count limit (> 5)
 10. Optional incident_file cross-reference

NOTE: A passing result here does NOT prove semantic correctness.
Repository application and relevant test-suite runs are still required
before any repair is accepted.
"""
import os
import re
from typing import List, Optional, Tuple

# ---------------------------------------------------------------------------
# safety.py integration -- imported with a graceful fallback so the module
# can be imported standalone (e.g. in unit tests without the full package).
# PatchSafetyResult has: .allowed (bool), .reasons (tuple[str, ...])
# ---------------------------------------------------------------------------
_inspect_patch = None
try:
    from backend.repair_engine.safety import inspect_patch as _inspect_patch  # type: ignore[assignment]
except (ImportError, ModuleNotFoundError):
    try:
        from repair_engine.safety import inspect_patch as _inspect_patch  # type: ignore[assignment]
    except (ImportError, ModuleNotFoundError):
        pass  # safety.py unavailable; other checks still apply

# ---------------------------------------------------------------------------
# Forbidden patterns (unchanged from original)
# ---------------------------------------------------------------------------
FORBIDDEN_PATTERNS = [
    (r"rm\s+-rf\s+/",                            "rm -rf / (destructive)"),
    (r"DROP\s+(TABLE|DATABASE)",                  "DROP TABLE/DATABASE"),
    (r"DELETE\s+FROM\s+\w+\s*;",                  "unqualified DELETE"),
    (r"TRUNCATE\s+TABLE",                         "TRUNCATE TABLE"),
    (r"eval\s*\(",                                "eval()"),
    (r"exec\s*\(",                                "exec()"),
    (r"os\.system\s*\(",                          "os.system()"),
    (r"subprocess\.[a-z_]*\(.*shell\s*=\s*True",  "shell=True"),
    (r"child_process\.exec\(",                    "child_process.exec()"),
    (r"__import__\s*\(",                          "__import__()"),
    (r"chmod\s+777",                              "chmod 777"),
    (r"\.env\b",                                  "touching .env file"),
]

# ---------------------------------------------------------------------------
# Conservative language-mismatch tokens.
#
# Only tokens that are syntactically EXCLUSIVE to one language are listed.
# Broad shared keywords (class, return, if, for) are intentionally omitted
# to avoid false positives on comments or multi-language codebases.
# ---------------------------------------------------------------------------
_PY_EXTENSIONS = {".py", ".pyw"}
_JS_EXTENSIONS = {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"}

# JS/TS-exclusive patterns that are invalid Python syntax
_JS_IN_PY: List[Tuple[str, str]] = [
    (r"\bconst\s+\w+\s*=",                "JS `const` declaration in Python file"),
    (r"\blet\s+\w+\s*=",                  "JS `let` declaration in Python file"),
    (r"\btypeof\s+\w+",                   "JS `typeof` operator in Python file"),
    (r"(?<![=!<>])===|!==",               "JS strict equality operator in Python file"),
    (r"\bthrow\s+new\s+\w*Error\s*\(",    "JS `throw new Error()` in Python file"),
    (r"\bmodule\.exports\s*=",             "CommonJS `module.exports` in Python file"),
    (r"\brequire\s*\(\s*['\"]",            "CommonJS `require()` in Python file"),
]

# Python-exclusive patterns that are invalid JS/TS syntax
_PY_IN_JS: List[Tuple[str, str]] = [
    (r"^\s{0,8}def\s+\w+\s*\(",           "Python `def` statement in JS/TS file"),
    (r"^\s{0,8}elif\s+",                  "Python `elif` in JS/TS file"),
    (r"^\s{0,8}except\s*[:\(]",           "Python `except` block in JS/TS file"),
    (r"^\s{0,8}from\s+\w[\w.]+\s+import\s+", "Python `from ... import` in JS/TS file"),
]

# Comment prefixes used by the comment-only check
_COMMENT_PREFIXES: dict = {
    ".py": ("#",), ".pyw": ("#",), ".rb": ("#",),
    ".go": ("//",),
    ".java": ("//", "/*", " *"), ".cs": ("//", "/*", " *"),
    ".js": ("//", "/*", " *"), ".jsx": ("//", "/*", " *"),
    ".ts": ("//", "/*", " *"), ".tsx": ("//", "/*", " *"),
}
_DEFAULT_COMMENT_PREFIXES = ("#", "//", "/*", " *", "--")


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def extract_files(patch: str) -> List[str]:
    """Extract file paths from a unified diff (unchanged public interface)."""
    files: List[str] = []
    if not patch:
        return files
    for line in patch.split("\n"):
        m = re.match(r"^\+\+\+ [b/]*(.+)$", line)
        if m and m.group(1).strip() != "/dev/null":
            clean = m.group(1).strip().lstrip("b/").lstrip("/")
            if clean and clean not in files:
                files.append(clean)
        m2 = re.match(r"^--- [a/]*(.+)$", line)
        if m2 and m2.group(1).strip() != "/dev/null":
            clean2 = m2.group(1).strip().lstrip("a/").lstrip("/")
            if clean2 and clean2 not in files:
                files.append(clean2)
    return files


def _added_lines(patch: str) -> List[str]:
    """Return the text of lines added by the patch (strips leading '+')."""
    return [
        line[1:]
        for line in patch.splitlines()
        if line.startswith("+") and not line.startswith("+++")
    ]


def _detect_language_mismatch(files: List[str], added: List[str]) -> Optional[str]:
    """
    Conservatively flag obvious cross-language syntax in added lines.

    Returns a human-readable reason string, or None if no clear mismatch.
    Only exclusive syntactic markers are checked -- shared keywords are not
    used so that multi-language strings or comments are not falsely rejected.
    """
    if not files or not added:
        return None
    added_block = "\n".join(added)
    for f in files:
        ext = os.path.splitext(f)[1].lower()
        if ext in _PY_EXTENSIONS:
            for pattern, label in _JS_IN_PY:
                if re.search(pattern, added_block, re.MULTILINE):
                    return f"Language mismatch -- {label} (target: {f})"
        elif ext in _JS_EXTENSIONS:
            for pattern, label in _PY_IN_JS:
                if re.search(pattern, added_block, re.MULTILINE):
                    return f"Language mismatch -- {label} (target: {f})"
    return None


def _is_comment_only(added: List[str], files: List[str]) -> bool:
    """
    Return True when every non-blank added line is a comment.
    A comment-only patch cannot fix a runtime crash.
    """
    ext = os.path.splitext(files[0])[1].lower() if files else ""
    prefixes = _COMMENT_PREFIXES.get(ext, _DEFAULT_COMMENT_PREFIXES)
    substantive = [
        ln for ln in added
        if ln.strip() and not any(ln.strip().startswith(p) for p in prefixes)
    ]
    return len(substantive) == 0


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------

def validate_patch(
    patch: str,
    incident_file: Optional[str] = None,
) -> Tuple[bool, str]:
    """
    Validate a unified diff patch before sandbox application.

    Parameters
    ----------
    patch : str
        Raw unified diff string.
    incident_file : str, optional
        File reported in the incident stack trace. When provided, the patch
        target files are cross-referenced. Omitting preserves the existing
        call signature: validate_patch(patch).

    Returns
    -------
    (True, "OK") on success, or (False, <reason>) on the first failed check.
    """
    # 1. Non-empty / sentinel / minimum length
    if not patch or not patch.strip():
        return False, "Empty patch"
    if patch.strip() == "NO_PATCH_AVAILABLE":
        return False, "No patch available"
    if len(patch) < 20:
        return False, "Patch too short"

    # 2. Size limit
    if len(patch) > 50_000:
        return False, "Patch too large (>50KB)"

    # 3. Diff headers
    if "---" not in patch or "+++" not in patch:
        return False, "No diff headers found in patch"

    # 4. Hunk header -- a patch without @@ produces no changes when applied
    if not re.search(r"^@@\s+-\d+", patch, re.MULTILINE):
        return False, "No valid hunk header (@@ ... @@) -- patch is malformed or empty"

    # 5. Forbidden destructive patterns
    for pattern, label in FORBIDDEN_PATTERNS:
        if re.search(pattern, patch, re.I | re.MULTILINE):
            return False, f"Forbidden pattern: {label}"

    # 6. safety.py -- path traversal, restricted filenames, dangerous commands
    if _inspect_patch is not None:
        result = _inspect_patch(patch)
        if not result.allowed:
            primary = result.reasons[0] if result.reasons else "safety gate rejected patch"
            return False, f"Safety gate: {primary}"

    files = extract_files(patch)
    added = _added_lines(patch)

    # 7. Conservative language-mismatch check
    mismatch = _detect_language_mismatch(files, added)
    if mismatch:
        return False, mismatch

    # 8. Comment-only / no-op additions
    if added and _is_comment_only(added, files):
        return False, "Patch adds only comments or blank lines -- no executable change detected"

    # 9. File count limit
    if len(files) > 5:
        return False, f"Too many files touched ({len(files)} > 5)"

    # 10. Optional incident_file cross-reference
    if incident_file:
        inc_base = os.path.basename(incident_file).lower()
        patch_bases = [os.path.basename(f).lower() for f in files]
        if inc_base and patch_bases and inc_base not in patch_bases:
            return False, (
                f"Patch targets {patch_bases} but incident reported error in "
                f"'{incident_file}' -- possible wrong-file fix"
            )

    return True, "OK"

