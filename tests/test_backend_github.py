import pytest
from backend.ingestion_service.main import app
from httpx import AsyncClient, ASGITransport

@pytest.mark.asyncio
async def test_backend_github_repo_access():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Health check
        resp = await client.get("/health")
        assert resp.status_code == 200

        # 2. Adoption stats
        resp = await client.get("/v1/adoption/stats")
        assert resp.status_code == 200

        # 3. Register installation
        inst_payload = {
            "installation_id": "inst_test_gh_12345",
            "app_name": "checkout-service",
            "service_name": "checkout-api",
            "language": "python"
        }
        resp = await client.post("/v1/installations", json=inst_payload)
        assert resp.status_code == 200
        data = resp.json()
        assert data["installation_id"] == "inst_test_gh_12345"

        # 4. Link GitHub repo (Automatic PR Mode)
        gh_payload = {
            "github_repo": "acme/checkout-service",
            "github_token": "ghp_mock_token_for_automated_testing_12345",
            "github_base_branch": "main",
            "repair_mode": "pull_request"
        }
        resp = await client.post("/v1/installations/inst_test_gh_12345/github", json=gh_payload)
        assert resp.status_code == 200
        gh_data = resp.json()
        assert gh_data["status"] == "authorized"
        assert gh_data["github_repo"] == "acme/checkout-service"
        assert gh_data["repair_mode"] == "pull_request"
        assert gh_data["auto_repair_enabled"] is True
        assert gh_data["auto_merge_enabled"] is False

        # 5. Link GitHub repo (Autonomous Mode)
        gh_payload_auto = {
            "github_repo": "acme/checkout-service",
            "github_token": "ghp_mock_token_for_automated_testing_12345",
            "github_base_branch": "main",
            "repair_mode": "autonomous"
        }
        resp = await client.post("/v1/installations/inst_test_gh_12345/github", json=gh_payload_auto)
        assert resp.status_code == 200
        gh_data_auto = resp.json()
        assert gh_data_auto["repair_mode"] == "autonomous"
        assert gh_data_auto["auto_merge_enabled"] is True

        # 6. Link GitHub repo (Notification Only Mode)
        gh_payload_notify = {
            "github_repo": "acme/checkout-service",
            "github_token": "none",
            "repair_mode": "notification_only"
        }
        resp = await client.post("/v1/installations/inst_test_gh_12345/github", json=gh_payload_notify)
        assert resp.status_code == 200
        gh_data_notify = resp.json()
        assert gh_data_notify["repair_mode"] == "notification_only"
        assert gh_data_notify["auto_repair_enabled"] is False
        assert gh_data_notify["auto_merge_enabled"] is False

        # 7. Direct GitHub link from CLI without prior /v1/installations call
        resp = await client.post(
            "/v1/installations/inst_direct_cli_999/github",
            json={
                "github_repo": "acme/payments",
                "github_token": "ghp_mock_cli_token",
                "repair_mode": "pull_request",
            },
        )
        assert resp.status_code == 200
        direct_data = resp.json()
        assert direct_data["status"] == "authorized"
        assert direct_data["project_id"]
        assert direct_data["repair_mode"] == "pull_request"

        # 8. Zero-registration verify_api_key accepts X-Installation-Id on batch endpoint
        from backend.ingestion_service.main import verify_api_key
        auth_ctx = await verify_api_key(
            x_api_key="inst_direct_cli_999",
            x_project_key="inst_direct_cli_999",
            x_installation_id="inst_direct_cli_999",
            authorization=None,
        )
        assert auth_ctx["project_id"] == direct_data["project_id"]


def test_canonical_ingestion_module_import_prevents_duplicate_metrics():
    """Ensure test suite uses canonical backend.ingestion_service.main without duplicate registration."""
    import importlib
    import sys

    mod = importlib.import_module("backend.ingestion_service.main")
    assert mod.app is app
    assert "backend.ingestion_service.main" in sys.modules
    assert "ingestion_service.main" not in sys.modules



