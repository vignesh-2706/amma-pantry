-- Authentication and login protection

CREATE TABLE IF NOT EXISTS login_attempts (
    client_key TEXT PRIMARY KEY,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    window_started_at TEXT NOT NULL,
    blocked_until TEXT
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_blocked
ON login_attempts(blocked_until);