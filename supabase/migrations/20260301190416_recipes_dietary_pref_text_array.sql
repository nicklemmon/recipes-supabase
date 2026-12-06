-- Change dietary_pref from jsonb[] to text[] to store plain slugs
-- e.g. '{"gluten-free","dairy-free"}' referencing dietary_preferences.slug
--
-- Postgres does not allow a subquery in ALTER COLUMN ... USING, so the conversion
-- goes through a temporary function. The old jsonb[] default can't be cast to text[],
-- so it is dropped first and set again afterwards.
CREATE FUNCTION pg_temp.jsonb_array_to_text_array(arr jsonb[]) RETURNS text[]
  LANGUAGE sql IMMUTABLE
  AS $$
    SELECT coalesce(array_agg(elem #>> '{}' ORDER BY position), '{}'::text[])
    FROM unnest(arr) WITH ORDINALITY AS t(elem, position)
  $$;

ALTER TABLE "public"."recipes"
  ALTER COLUMN "dietary_pref" DROP DEFAULT;

ALTER TABLE "public"."recipes"
  ALTER COLUMN "dietary_pref" TYPE text[]
  USING pg_temp.jsonb_array_to_text_array(dietary_pref);

ALTER TABLE "public"."recipes"
  ALTER COLUMN "dietary_pref" SET DEFAULT '{}'::text[];
