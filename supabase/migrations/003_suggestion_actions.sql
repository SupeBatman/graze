-- Per-meal dismissals and AI-generated "more" list entries
CREATE TABLE suggestion_dismissals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  hour int NOT NULL CHECK (hour >= 0 AND hour <= 23),
  meal_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, hour, meal_id)
);

CREATE TABLE suggestion_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  hour int NOT NULL CHECK (hour >= 0 AND hour <= 23),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX suggestion_dismissals_user_hour_idx
  ON suggestion_dismissals (user_id, hour);

CREATE INDEX suggestion_generations_user_hour_idx
  ON suggestion_generations (user_id, hour);

ALTER TABLE suggestion_dismissals ENABLE ROW LEVEL SECURITY;
ALTER TABLE suggestion_generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own suggestion dismissals"
  ON suggestion_dismissals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own suggestion dismissals"
  ON suggestion_dismissals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own suggestion dismissals"
  ON suggestion_dismissals FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own suggestion generations"
  ON suggestion_generations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own suggestion generations"
  ON suggestion_generations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own suggestion generations"
  ON suggestion_generations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own suggestion generations"
  ON suggestion_generations FOR DELETE
  USING (auth.uid() = user_id);
