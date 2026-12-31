
CREATE TABLE IF NOT EXISTS ratings (
  appointment_id TEXT PRIMARY KEY REFERENCES appointments(id) ON DELETE CASCADE,
  stars          INT  NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment        TEXT NOT NULL DEFAULT '',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);