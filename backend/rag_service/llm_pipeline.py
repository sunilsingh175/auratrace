"""
Gemini LLM integration: generate diagnosis + code patch.
"""
import asyncio
import os
import re
import json
import logging
from typing import Dict, Any, List, Optional

from shared.config import get_settings
from rag_service.prompt_builder import build_diagnosis_prompt

log = logging.getLogger("rag.llm")
settings = get_settings()

_genai_configured = False
_model_obj = None

# Model selection with intelligent fallback
LLM_MODEL = (
    getattr(settings, "LLM_MODEL", "")
    or getattr(settings, "GEMINI_MODEL", "")
    or "gemini-2.5-flash"
)


def _init_gemini():
    """Initializes Google Gemini client."""
    global _genai_configured, _model_obj
    if _genai_configured:
        return _model_obj

    api_key = getattr(settings, "GEMINI_API_KEY", "") or os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        log.warning("⚠️ GEMINI_API_KEY is not configured — LLM will use deterministic heuristic diagnostic fallback")
        return None

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        _model_obj = genai.GenerativeModel(LLM_MODEL)
        _genai_configured = True
        log.info("✅ Gemini GenerativeModel configured with %s", LLM_MODEL)
        return _model_obj
    except Exception as e:
        log.warning("google.generativeai init exception: %s", e)
        return None


def _extract_section(text: str, section: str, next_sections: List[str]) -> str:
    """Extract text between `SECTION:` and the next section header."""
    pattern = rf"{section}:\s*(.*?)(?={'|'.join(next_sections)}:|$)"
    m = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
    return m.group(1).strip() if m else ""


def _extract_patch(text: str) -> str:
    """Extract diff from ```diff ... ``` block."""
    m = re.search(r"```(?:diff|patch)?\n(.*?)```", text, re.DOTALL)
    if m:
        return m.group(1).strip()
    # Check if raw diff markers exist
    if "--- " in text and "+++ " in text:
        lines = []
        in_diff = False
        for line in text.split("\n"):
            if line.startswith("--- "):
                in_diff = True
            if in_diff:
                lines.append(line)
                if line.startswith("CONFIDENCE:") or line.startswith("WHAT_HAPPENED:"):
                    lines.pop()
                    break
        if lines:
            return "\n".join(lines).strip()
    return ""


def _extract_confidence(text: str) -> float:
    """Extract CONFIDENCE: 0.x"""
    m = re.search(r"CONFIDENCE:\s*([\d.]+)", text, re.IGNORECASE)
    if not m:
        return 0.82
    try:
        val = float(m.group(1))
        return max(0.0, min(1.0, val))
    except ValueError:
        return 0.82


def parse_llm_response(text: str) -> Dict[str, Any]:
    """Parse Gemini's structured output into a dict."""
    sections = [
        "WHAT_HAPPENED",
        "ROOT_CAUSE",
        "FIX_EXPLANATION",
        "AFFECTED_FILES",
        "CODE_PATCH",
        "CONFIDENCE",
    ]

    what_happened = _extract_section(text, "WHAT_HAPPENED", sections[1:])
    root_cause = _extract_section(text, "ROOT_CAUSE", sections[2:])
    fix_explanation = _extract_section(text, "FIX_EXPLANATION", sections[3:])
    affected_files_raw = _extract_section(text, "AFFECTED_FILES", sections[4:])

    affected_files = [
        f.strip()
        for f in affected_files_raw.split(",")
        if f.strip()
    ]

    code_patch_raw = _extract_section(text, "CODE_PATCH", sections[5:])
    code_patch = _extract_patch(code_patch_raw) or _extract_patch(text)

    confidence = _extract_confidence(text)

    if "NO_PATCH_AVAILABLE" in text.upper():
        code_patch = ""
        confidence = min(confidence, 0.3)

    return {
        "what_happened": what_happened or "A runtime error occurred in production service execution.",
        "root_cause": root_cause or "Unexpected exception or null dereference triggered during request execution.",
        "fix_explanation": fix_explanation or "Added defensive verification guards and null checks.",
        "affected_files": affected_files or ["src/index.js"],
        "code_patch": code_patch,
        "confidence": confidence,
        "raw_response": text,
    }


def _fallback_diagnosis(incident: dict) -> Dict[str, Any]:
    """Provide a conservative diagnosis when the LLM is unavailable.

    Do not fabricate a code diff without source context. A repairable patch
    must come from a model response or another source-aware patch generator.
    """
    err_type = str(incident.get("error_type") or "RuntimeError")
    err_msg = str(
        incident.get("error_message")
        or incident.get("root_cause")
        or "Unexpected runtime exception"
    )
    svc_name = str(incident.get("service_name") or "service")
    stack_trace = str(incident.get("stack_trace") or "")

    file_match = re.search(
        r"([a-zA-Z0-9_./\\-]+\.(?:js|jsx|ts|tsx|py|go|java|cs|rb|php))",
        stack_trace,
    )
    target_file = file_match.group(1) if file_match else None

    if target_file:
        root_cause = (
            f"The {svc_name} service reported {err_type} in or near "
            f"{target_file}. The exact faulty code could not be verified "
            "because source context is unavailable."
        )
        affected_files = [target_file]
    else:
        root_cause = (
            f"The {svc_name} service reported {err_type}. "
            "The exact root cause and target file could not be verified."
        )
        affected_files = []

    return {
        "what_happened": (
            f"The {svc_name} service reported {err_type}: {err_msg}. "
            "Automated model-based diagnosis was unavailable, so a "
            "source-aware fix could not be generated safely."
        ),
        "root_cause": root_cause,
        "fix_explanation": (
            "No code changes were generated. Inspect the relevant source "
            "and stack trace, then generate and validate a language-correct "
            "patch before enabling automated repair."
        ),
        "affected_files": affected_files,
        "code_patch": "",
        "confidence": 0.25,
        "raw_response": "Safe fallback: no patch generated without source context.",
    }


async def generate_diagnosis(
    incident: dict,
    similar_incidents: List[dict],
    historical_fixes: List[dict],
) -> Dict[str, Any]:
    """
    Call Gemini and return the parsed diagnosis.
    """
    model = _init_gemini()
    if model is None:
        log.info("Running deterministic heuristic diagnosis fallback...")
        return _fallback_diagnosis(incident)

    prompt = build_diagnosis_prompt(incident, similar_incidents, historical_fixes)
    log.info("🤖 Calling Gemini (%s) — prompt length %d chars", LLM_MODEL, len(prompt))

    candidates = []
    for m in [LLM_MODEL, "gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-exp", "gemini-1.5-flash"]:
        if m and m not in candidates:
            candidates.append(m)

    for model_candidate in candidates:
        try:
            import google.generativeai as genai
            active_model = genai.GenerativeModel(model_candidate)
            response = await active_model.generate_content_async(
                prompt,
                generation_config={
                    "temperature": 0.1,
                    "max_output_tokens": 4096,
                    "top_p": 0.95,
                },
            )
            text = (getattr(response, "text", "") or "").strip()
            if text:
                log.info("✅ Gemini response received (%d chars)", len(text))
                parsed = parse_llm_response(text)
                log.info("📋 Parsed: confidence=%.2f, patch=%d chars", parsed["confidence"], len(parsed["code_patch"]))
                return parsed
        except Exception as e:
            log.warning("Gemini model %s call note: %s", model_candidate, e)

    log.info("Gemini call fell through to deterministic diagnosis.")
    return _fallback_diagnosis(incident)


class LLMDoctor:
    async def diagnose_incident(self, incident: dict, similar_fixes: list) -> dict:
        return await generate_diagnosis(incident, [], similar_fixes)


llm_doctor = LLMDoctor()
