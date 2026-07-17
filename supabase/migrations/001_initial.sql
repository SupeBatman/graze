-- Graze initial schema

-- profiles (1:1 with auth.users)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  dietary_restrictions text[] NOT NULL DEFAULT '{}',
  notifications_enabled boolean NOT NULL DEFAULT true,
  onboarding_complete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- master meal catalog
CREATE TABLE meals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hour int NOT NULL CHECK (hour >= 0 AND hour <= 23),
  period text NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}'
);

CREATE INDEX meals_hour_idx ON meals (hour);

-- individual daily meal plan
CREATE TABLE meal_plan_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  plan_date date NOT NULL DEFAULT CURRENT_DATE,
  time_label text NOT NULL,
  period text NOT NULL,
  meal_name text NOT NULL,
  meal_id uuid REFERENCES meals ON DELETE SET NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, plan_date, time_label)
);

CREATE INDEX meal_plan_items_user_date_idx ON meal_plan_items (user_id, plan_date);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Hour slots view (one period per hour)
CREATE VIEW hour_slots AS
SELECT DISTINCT ON (hour) hour, period
FROM meals
ORDER BY hour, name;

-- Filtered meal suggestions with fallback when no matches
CREATE OR REPLACE FUNCTION get_suggestions(p_hour int, p_restrictions text[])
RETURNS SETOF meals
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF cardinality(p_restrictions) = 0 OR EXISTS (
    SELECT 1 FROM meals
    WHERE hour = p_hour AND tags @> p_restrictions
  ) THEN
    RETURN QUERY
    SELECT * FROM meals
    WHERE hour = p_hour
      AND (cardinality(p_restrictions) = 0 OR tags @> p_restrictions)
    ORDER BY name;
  ELSE
    RETURN QUERY
    SELECT * FROM meals
    WHERE hour = p_hour
    ORDER BY name;
  END IF;
END;
$$;

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plan_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Authenticated users can read meals"
  ON meals FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can view own plan items"
  ON meal_plan_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own plan items"
  ON meal_plan_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own plan items"
  ON meal_plan_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own plan items"
  ON meal_plan_items FOR DELETE
  USING (auth.uid() = user_id);

GRANT SELECT ON hour_slots TO authenticated;
GRANT EXECUTE ON FUNCTION get_suggestions(int, text[]) TO authenticated;
