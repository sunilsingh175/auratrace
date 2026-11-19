"""
AuraTrace Python SDK Metadata & Environment Detection
"""

import os
import platform
import socket
import sys
from typing import Any, Dict


def get_runtime_info() -> Dict[str, Any]:
    """Capture host, Python runtime, and environment information."""
    return {
        "language": "python",
        "python_version": platform.python_version(),
        "python_implementation": platform.python_implementation(),
        "os_name": platform.system(),
        "os_release": platform.release(),
        "os_platform": platform.platform(),
        "hostname": socket.gethostname(),
        "pid": os.getpid(),
    }


def resolve_service_name(configured_name: str | None = None) -> str:
    """Resolve service identifier from configuration, environment, or process name."""
    if configured_name and configured_name.strip():
        return configured_name.strip()

    env_name = os.getenv("AURATRACE_SERVICE_NAME") or os.getenv("AURA_SERVICE_NAME")
    if env_name and env_name.strip():
        return env_name.strip()

    # Fallback to main script name if available
    try:
        if sys.argv and sys.argv[0]:
            base = os.path.basename(sys.argv[0]).replace(".py", "")
            if base and base != "-c":
                return base
    except Exception:
        pass

    return "python-service"


def resolve_environment(configured_env: str | None = None) -> str:
    """Resolve deployment environment from configuration or environment variable."""
    if configured_env and configured_env.strip():
        return configured_env.strip()
    return (
        os.getenv("AURATRACE_ENV")
        or os.getenv("ENVIRONMENT")
        or os.getenv("NODE_ENV")
        or "production"
    )


def resolve_api_key(configured_key: str | None = None) -> str:
    """Resolve project API key from configuration or environment."""
    if configured_key and configured_key.strip():
        return configured_key.strip()
    return (
        os.getenv("AURATRACE_API_KEY")
        or os.getenv("AURA_API_KEY")
        or os.getenv("AURA_PROJECT_KEY")
        or ""
    )


def resolve_endpoint(configured_endpoint: str | None = None) -> str:
    """Resolve AuraTrace Ingestion endpoint URL."""
    if configured_endpoint and configured_endpoint.strip():
        return configured_endpoint.rstrip("/")
    env_url = (
        os.getenv("AURATRACE_ENDPOINT")
        or os.getenv("AURA_ENDPOINT")
        or os.getenv("AURA_API_URL")
        or os.getenv("AURA_BACKEND_URL")
    )
    if env_url and env_url.strip():
        return env_url.rstrip("/")
    return "http://localhost:8000"


def resolve_installation_id(configured_id: str | None = None) -> str:
    """
    Resolve anonymous privacy-preserving SDK installation identifier.
    Guarantees developers do not need mandatory registration or dashboard setup.
    """
    if configured_id and configured_id.strip():
        return configured_id.strip()
    env_id = os.getenv("AURATRACE_INSTALLATION_ID")
    if env_id and env_id.strip():
        return env_id.strip()

    try:
        dot_dir = os.path.join(os.getcwd(), ".auratrace")
        id_file = os.path.join(dot_dir, "installation_id")
        if os.path.exists(id_file):
            with open(id_file, "r", encoding="utf-8") as f:
                saved = f.read().strip()
                if saved:
                    return saved
        os.makedirs(dot_dir, exist_ok=True)
        import uuid
        new_id = f"inst_{uuid.uuid4().hex[:16]}"
        with open(id_file, "w", encoding="utf-8") as f:
            f.write(new_id)
        return new_id
    except Exception:
        import uuid
        return f"inst_{uuid.uuid4().hex[:16]}"
