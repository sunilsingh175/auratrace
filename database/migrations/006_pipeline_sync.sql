-- ==============================================================================
-- AuraTrace Database Migration: 006_pipeline_sync.sql
-- Synchronizes projects, incidents, historical_fixes, and repair_audit schemas
-- with L1/L2/L3 workers and Zero-Registration SDK Onboarding.
-- ==============================================================================

-- 1. Projects table extensions (Zero-Registration SDK + GitHub + Repair Modes)
ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS installation_id VARCHAR(128),
    ADD COLUMN IF NOT EXISTS repair_mode VARCHAR(32) DEFAULT 'autonomous',
    ADD COLUMN IF NOT EXISTS slug VARCHAR(255),
    ADD COLUMN IF NOT EXISTS api_key_prefix VARCHAR(32),
    ADD COLUMN IF NOT EXISTS api_key_last_used TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS auto_repair_enabled BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS auto_merge_enabled BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS github_repo VARCHAR(255),
    ADD COLUMN IF NOT EXISTS github_base_branch VARCHAR(100) DEFAULT 'main',
    ADD COLUMN IF NOT EXISTS github_token_encrypted TEXT,
    ADD COLUMN IF NOT EXISTS deploy_provider VARCHAR(50) DEFAULT 'webhook',
    ADD COLUMN IF NOT EXISTS deploy_webhook TEXT,
    ADD COLUMN IF NOT EXISTS deploy_webhook_secret TEXT,
    ADD COLUMN IF NOT EXISTS deploy_config JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS min_fix_confidence DOUBLE PRECISION DEFAULT 0.75,
    ADD COLUMN IF NOT EXISTS max_files_per_fix INTEGER DEFAULT 5,
    ADD COLUMN IF NOT EXISTS max_merges_per_day INTEGER DEFAULT 10,
    ADD COLUMN IF NOT EXISTS baseline_error_rate DOUBLE PRECISION DEFAULT 0.01,
    ADD COLUMN IF NOT EXISTS slack_webhook_url TEXT,
    ADD COLUMN IF NOT EXISTS discord_webhook_url TEXT,
    ADD COLUMN IF NOT EXISTS notify_webhook_url TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS projects_installation_id_uidx
    ON projects (installation_id)
    WHERE installation_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS projects_api_key_prefix_idx ON projects (api_key_prefix);
CREATE INDEX IF NOT EXISTS projects_slug_idx ON projects (slug);

-- 2. Incidents table extensions & status constraint relaxation
ALTER TABLE incidents DROP CONSTRAINT IF EXISTS incidents_status_check;

DO $$
BEGIN
    ALTER TABLE incidents ALTER COLUMN service_id DROP NOT NULL;
EXCEPTION
    WHEN others THEN NULL;
END $$;

ALTER TABLE incidents
    ADD COLUMN IF NOT EXISTS error_message TEXT,
    ADD COLUMN IF NOT EXISTS error_signature VARCHAR(255),
    ADD COLUMN IF NOT EXISTS runtime JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS environment VARCHAR(50) DEFAULT 'production',
    ADD COLUMN IF NOT EXISTS service_name VARCHAR(255) DEFAULT 'unknown',
    ADD COLUMN IF NOT EXISTS first_seen TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS event_count INTEGER DEFAULT 1,
    ADD COLUMN IF NOT EXISTS embedding vector(384),
    ADD COLUMN IF NOT EXISTS suggested_fix TEXT,
    ADD COLUMN IF NOT EXISTS diagnosis JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS fix_explanation TEXT,
    ADD COLUMN IF NOT EXISTS fix_confidence DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS pr_url TEXT,
    ADD COLUMN IF NOT EXISTS pr_number INTEGER,
    ADD COLUMN IF NOT EXISTS test_result JSONB,
    ADD COLUMN IF NOT EXISTS ci_status VARCHAR(50),
    ADD COLUMN IF NOT EXISTS ci_result JSONB,
    ADD COLUMN IF NOT EXISTS merge_sha VARCHAR(64),
    ADD COLUMN IF NOT EXISTS deploy_status VARCHAR(50),
    ADD COLUMN IF NOT EXISTS post_deploy_measurements JSONB,
    ADD COLUMN IF NOT EXISTS reverted BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_incidents_error_sig
    ON incidents (project_id, error_signature, last_seen DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_reverted
    ON incidents (reverted) WHERE reverted = true;

-- 3. Historical fixes extensions for vector store queries
ALTER TABLE historical_fixes
    ADD COLUMN IF NOT EXISTS incident_id UUID,
    ADD COLUMN IF NOT EXISTS error_signature VARCHAR(255),
    ADD COLUMN IF NOT EXISTS fix_diff TEXT,
    ADD COLUMN IF NOT EXISTS fix_explanation TEXT,
    ADD COLUMN IF NOT EXISTS was_applied BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS did_fix_work BOOLEAN DEFAULT TRUE;

-- 4. Raw telemetry events store
CREATE TABLE IF NOT EXISTS telemetry_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    event_type VARCHAR(64) NOT NULL DEFAULT 'error',
    runtime JSONB DEFAULT '{}'::jsonb,
    payload JSONB DEFAULT '{}'::jsonb,
    received_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_telemetry_events_project_time
    ON telemetry_events (project_id, received_at DESC);

-- 5. Repair audit & daily merge view
CREATE TABLE IF NOT EXISTS repair_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    incident_id UUID,
    action VARCHAR(50) NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_repair_audit_project_action
    ON repair_audit (project_id, action, created_at DESC);

CREATE OR REPLACE VIEW merges_today AS
SELECT
    project_id,
    DATE(created_at) AS day,
    COUNT(*) AS merge_count
FROM repair_audit
WHERE action = 'auto_merged'
  AND created_at > NOW() - INTERVAL '7 days'
GROUP BY project_id, DATE(created_at);
