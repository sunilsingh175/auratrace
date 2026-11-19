"""AuraTrace Redis Stream anomaly worker."""
import asyncio
import json
import logging
import os
import uuid
from datetime import datetime, timezone

import redis.asyncio as aioredis

try:
    from backend.shared.config import get_settings
    from backend.shared.database import get_db_pool
    from backend.shared.sanitizer import error_signature
    from backend.ml_anomaly_service.model import (
        AnomalyDetector,
        severity_from_score,
    )
    from backend.ml_anomaly_service.feature_extractor import (
        extract_window_features,
    )
except (ImportError, ModuleNotFoundError):
    from shared.config import get_settings
    from shared.database import get_db_pool
    from shared.sanitizer import error_signature
    from ml_anomaly_service.model import AnomalyDetector, severity_from_score
    from ml_anomaly_service.feature_extractor import extract_window_features

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] ml-worker: %(message)s",
)
log = logging.getLogger("ml-worker")

settings = get_settings()
detector = AnomalyDetector()


def parse_uuid(value):
    """Return a UUID only when the supplied value is valid."""
    if not value:
        return None
    try:
        return uuid.UUID(str(value))
    except (ValueError, TypeError, AttributeError):
        return None


def decode_payload(value):
    if isinstance(value, dict):
        return value
    if isinstance(value, bytes):
        value = value.decode("utf-8", errors="replace")
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
            return parsed if isinstance(parsed, dict) else {"message": value}
        except (json.JSONDecodeError, TypeError):
            return {"message": value}
    return {}


async def ensure_telemetry_events_table(pool):
    """Create the raw-event table for deployments that lack it."""
    async with pool.acquire() as conn:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS telemetry_events (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
                event_type VARCHAR(64) NOT NULL DEFAULT 'error',
                runtime JSONB DEFAULT '{}'::jsonb,
                payload JSONB DEFAULT '{}'::jsonb,
                received_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_telemetry_events_project_time
            ON telemetry_events(project_id, received_at DESC)
        """)


async def resolve_service(conn, project_id, service_name, environment, runtime):
    """Resolve or register a service within its project."""
    if project_id is not None:
        project_exists = await conn.fetchval(
            "SELECT EXISTS(SELECT 1 FROM projects WHERE id = $1)",
            project_id,
        )
        if not project_exists:
            log.warning("Unknown project %s; refusing service registration", project_id)
            return None

        row = await conn.fetchrow("""
            SELECT id FROM services
            WHERE project_id = $1
              AND (service_id = $2 OR name = $2 OR id::text = $2)
            ORDER BY created_at
            LIMIT 1
        """, project_id, service_name)
    else:
        row = await conn.fetchrow("""
            SELECT id FROM services
            WHERE project_id IS NULL
              AND (service_id = $1 OR name = $1 OR id::text = $1)
            ORDER BY created_at
            LIMIT 1
        """, service_name)

    if row:
        service_db_id = row["id"]
        await conn.execute("""
            UPDATE services
            SET last_seen_at = CURRENT_TIMESTAMP
            WHERE id = $1
        """, service_db_id)
        return service_db_id

    service_db_id = uuid.uuid4()
    await conn.execute("""
        INSERT INTO services
            (id, project_id, service_id, name, runtime, environment, status)
        VALUES ($1, $2, $3, $3, $4, $5, 'ACTIVE')
    """, service_db_id, project_id, service_name, runtime, environment)
    return service_db_id


async def handle_event(redis_client, data):
    """Persist, score, and publish one telemetry event."""
    raw = decode_payload(data.get("payload"))
    payload = raw

    project_text = data.get("project_id") or payload.get("project_id")
    project_id = parse_uuid(project_text)
    if project_text and project_id is None:
        log.warning("Invalid project UUID; event will not be assigned to a project")

    event_type = str(
        data.get("event_type") or payload.get("event_type") or "error"
    ).lower()
    service_name = str(
        data.get("service_name")
        or payload.get("service_name")
        or payload.get("service_id")
        or "unknown"
    ).strip()
    if not service_name:
        service_name = "unknown"

    environment = str(
        data.get("environment") or payload.get("environment") or "production"
    )
    runtime_value = payload.get("runtime") or {}
    if not isinstance(runtime_value, dict):
        runtime_value = {"name": str(runtime_value)}
    runtime = str(runtime_value.get("name") or runtime_value.get("runtime") or "unknown")

    error_type = str(payload.get("error_type") or "")
    message = str(
        payload.get("error_message") or payload.get("message") or ""
    )
    stack_trace = str(
        payload.get("stack_trace") or payload.get("raw_stack_trace") or ""
    )
    signature = data.get("signature") or payload.get("signature")
    if not signature:
        signature = error_signature(
            error_type or "UnknownError", message, stack_trace
        )

    try:
        latency = float(payload.get("latency_ms") or 0)
    except (TypeError, ValueError):
        latency = 0.0
    latency = max(0.0, latency)

    try:
        status_code = int(payload["status_code"]) if payload.get("status_code") is not None else None
    except (TypeError, ValueError):
        status_code = None

    is_error = (
        event_type in {"crash", "error", "exception", "fatal", "critical"}
        or bool(error_type)
        or (status_code is not None and status_code >= 500)
    )

    pool = await get_db_pool()
    await ensure_telemetry_events_table(pool)

    # Persist the raw stream record first.
    async with pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO telemetry_events
                (project_id, event_type, runtime, payload, received_at)
            VALUES ($1, $2, $3::jsonb, $4::jsonb, CURRENT_TIMESTAMP)
        """,
            project_id,
            event_type,
            json.dumps(runtime_value),
            json.dumps(payload),
        )

        service_db_id = await resolve_service(
            conn, project_id, service_name, environment, runtime
        )

        # A project ID that does not exist must not be silently reassigned.
        if service_db_id is None:
            return

        telemetry_id = uuid.uuid4()
        level = (
            "CRITICAL" if event_type in {"crash", "fatal", "critical"}
            else "ERROR" if is_error
            else "WARNING" if latency >= 2000
            else "INFO"
        )
        await conn.execute("""
            INSERT INTO telemetry_logs
                (id, project_id, service_id, timestamp, level, message,
                 error_type, stack_trace, latency_ms, status_code, metadata, source)
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, $6, $7,
                    $8, $9, $10::jsonb, $11)
        """,
            telemetry_id,
            project_id,
            service_db_id,
            level,
            message or event_type,
            error_type or None,
            stack_trace or None,
            latency,
            status_code,
            json.dumps(payload),
            "simulation" if event_type == "simulation_crash" else "sdk",
        )

    # Normal telemetry is persisted but does not create incidents.
    if not is_error and latency < 2000:
        return

    window_seconds = int(getattr(settings, "WINDOW_SECONDS", 60) or 60)
    features = await extract_window_features(
        str(project_id or ""), service_name, window_seconds
    )
    features["max_latency"] = max(
        float(features.get("max_latency", 0)), latency
    )
    if latency > 0:
        previous = float(features.get("avg_latency", latency))
        features["avg_latency"] = (previous + latency) / 2.0

    score, is_anomaly = detector.score(features)
    log.info(
        "Scored service=%s score=%.3f anomaly=%s",
        service_name, score, is_anomaly,
    )

    # Explicit crashes, strong model anomalies, and severe latency create incidents.
    should_create = (
        event_type in {"crash", "fatal", "critical", "simulation_crash"}
        or (is_anomaly and score >= 0.75)
        or latency >= 2000
    )
    if not should_create:
        return

    severity = str(severity_from_score(score)).upper()
    if severity not in {"LOW", "MEDIUM", "HIGH", "CRITICAL"}:
        severity = "MEDIUM"

    # Dedupe against active/recent incidents for this project & service using error_signature
    async with pool.acquire() as conn:
        existing = await conn.fetchrow("""
            SELECT id, anomaly_score, is_diagnosed, status
            FROM incidents
            WHERE service_id = $1
              AND project_id IS NOT DISTINCT FROM $2
              AND (
                  error_signature = $3
                  OR (
                      error_signature IS NULL
                      AND error_type IS NOT DISTINCT FROM $4
                      AND stack_trace IS NOT DISTINCT FROM $5
                  )
              )
              AND status NOT IN ('RESOLVED', 'CLOSED', 'ROLLED_BACK')
              AND last_seen > NOW() - INTERVAL '2 hours'
            ORDER BY last_seen DESC, created_at DESC
            LIMIT 1
        """, service_db_id, project_id, signature, error_type or "RuntimeError", stack_trace or None)

        is_new_incident = False
        should_diagnose = False

        if existing:
            incident_id = existing["id"]
            await conn.execute("""
                UPDATE incidents
                SET anomaly_score = GREATEST(anomaly_score, $1),
                    event_count = COALESCE(event_count, 1) + 1,
                    last_seen = CURRENT_TIMESTAMP
                WHERE id = $2
            """, score, incident_id)
            # Only re-enqueue for diagnosis if not yet diagnosed and still OPEN
            should_diagnose = (not existing["is_diagnosed"]) and (existing["status"] == "OPEN")
        else:
            is_new_incident = True
            should_diagnose = True
            incident_id = uuid.uuid4()
            await conn.execute("""
                INSERT INTO incidents
                    (id, project_id, service_id, telemetry_id, anomaly_score,
                     severity, status, source, error_type, stack_trace,
                     root_cause, is_diagnosed, error_signature, error_message,
                     service_name, event_count, first_seen, last_seen, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, 'OPEN', $7, $8, $9, $10,
                        FALSE, $11, $12, $13, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            """,
                incident_id,
                project_id,
                service_db_id,
                telemetry_id,
                score,
                severity,
                "simulation" if event_type == "simulation_crash" else "sdk",
                error_type or "RuntimeError",
                stack_trace or None,
                message or None,
                signature,
                message or None,
                service_name,
            )

    incident_text = str(incident_id)
    event = {
        "type": "ANOMALY_DETECTED",
        "incident_id": incident_text,
        "project_id": str(project_id) if project_id else None,
        "service_name": service_name,
        "error_type": error_type or "RuntimeError",
        "error_message": message,
        "severity": severity,
        "anomaly_score": score,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "is_new": is_new_incident,
    }

    await redis_client.publish(
        getattr(settings, "REDIS_ANOMALY_CHANNEL", "anomaly_events"),
        json.dumps(event),
    )

    if should_diagnose:
        await redis_client.xadd(
            getattr(settings, "DIAGNOSE_STREAM", "diagnose_stream"),
            {
                "incident_id": incident_text,
                "project_id": str(project_id) if project_id else "",
                "error_type": error_type or "RuntimeError",
                "error_message": message,
                "service_name": service_name,
                "stack_trace": stack_trace,
                "severity": severity,
            },
            maxlen=100_000,
            approximate=True,
        )


async def ensure_consumer_group(redis_client):
    stream = getattr(settings, "REDIS_STREAM_KEY", "telemetry_stream")
    group = getattr(settings, "STREAM_GROUP_ML", "ml-workers")
    try:
        await redis_client.xgroup_create(stream, group, id="0", mkstream=True)
        log.info("Created consumer group %s on %s", group, stream)
    except Exception as exc:
        if "BUSYGROUP" not in str(exc):
            raise


async def main():
    stream = getattr(settings, "REDIS_STREAM_KEY", "telemetry_stream")
    group = getattr(settings, "STREAM_GROUP_ML", "ml-workers")
    consumer = f"ml-{os.getenv('HOSTNAME', 'worker')}-{uuid.uuid4().hex[:8]}"

    redis_client = aioredis.from_url(
        settings.REDIS_URL,
        decode_responses=True,
        socket_timeout=30,
        socket_connect_timeout=10,
        health_check_interval=15,
    )

    try:
        pool = await get_db_pool()
        await ensure_telemetry_events_table(pool)
        await ensure_consumer_group(redis_client)
        log.info("ML worker consuming %s as %s", stream, consumer)

        while True:
            batches = await redis_client.xreadgroup(
                group,
                consumer,
                {stream: ">"},
                count=20,
                block=2000,
            )
            for _, entries in batches:
                for message_id, fields in entries:
                    try:
                        await handle_event(redis_client, fields)
                    except Exception:
                        log.exception("Failed stream message %s; leaving pending", message_id)
                        continue
                    await redis_client.xack(stream, group, message_id)
    finally:
        await redis_client.aclose()


if __name__ == "__main__":
    asyncio.run(main())