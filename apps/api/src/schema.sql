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

-- A video is either an uploaded file or a YouTube video, never both.
ALTER TABLE videos ADD COLUMN IF NOT EXISTS youtube_id TEXT;
ALTER TABLE videos ALTER COLUMN filename DROP NOT NULL;
ALTER TABLE videos DROP CONSTRAINT IF EXISTS videos_one_source;
ALTER TABLE videos ADD CONSTRAINT videos_one_source CHECK (num_nonnulls(filename, youtube_id) = 1);
