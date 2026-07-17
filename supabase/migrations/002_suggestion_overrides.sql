-- User-customized suggestion slots per hour (0, 1, 2)
CREATE TABLE suggestion_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  hour int NOT NULL CHECK (hour >= 0 AND hour <= 23),
  slot_index int NOT NULL CHECK (slot_index >= 0 AND slot_index <= 2),
  meal_id uuid REFERENCES meals ON DELETE SET NULL,
  custom_name text,
  custom_description text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, hour, slot_index),
  CHECK (
    meal_id IS NOT NULL
    OR (custom_name IS NOT NULL AND custom_name <> '')
  )
);

CREATE INDEX suggestion_overrides_user_hour_idx
  ON suggestion_overrides (user_id, hour);

ALTER TABLE suggestion_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own suggestion overrides"
  ON suggestion_overrides FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own suggestion overrides"
  ON suggestion_overrides FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own suggestion overrides"
  ON suggestion_overrides FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own suggestion overrides"
  ON suggestion_overrides FOR DELETE
  USING (auth.uid() = user_id);
