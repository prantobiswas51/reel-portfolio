CREATE TABLE IF NOT EXISTS skills (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- "React" and "react" count as the same skill.
CREATE UNIQUE INDEX IF NOT EXISTS skills_name_unique ON skills (lower(name));

CREATE TABLE IF NOT EXISTS videos (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  skill_id    INTEGER NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  filename    TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS videos_skill_id ON videos (skill_id);
