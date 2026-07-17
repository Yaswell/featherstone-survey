CREATE TABLE IF NOT EXISTS survey_responses (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  respondent_name TEXT,
  respondent_email TEXT,
  relationship TEXT NOT NULL,
  overall_rating SMALLINT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  quality_rating SMALLINT NOT NULL CHECK (quality_rating BETWEEN 1 AND 5),
  communication_rating SMALLINT NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
  speed_rating SMALLINT NOT NULL CHECK (speed_rating BETWEEN 1 AND 5),
  nps SMALLINT NOT NULL CHECK (nps BETWEEN 0 AND 10),
  best_part TEXT NOT NULL,
  improve TEXT,
  next_service TEXT,
  testimonial_consent BOOLEAN NOT NULL DEFAULT FALSE
);
