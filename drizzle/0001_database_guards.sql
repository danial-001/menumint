-- ADR 002: published menu versions are immutable. Only the café purge path may delete them.
CREATE FUNCTION menu_versions_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RAISE EXCEPTION 'published menu versions are immutable' USING ERRCODE = 'P0001', HINT = 'Publish a new version instead';
  END IF;
  IF current_setting('menumint.purge', true) IS DISTINCT FROM 'on' THEN
    RAISE EXCEPTION 'published menu versions cannot be deleted' USING ERRCODE = 'P0001';
  END IF;
  RETURN OLD;
END $$;
--> statement-breakpoint
CREATE TRIGGER menu_versions_immutable BEFORE UPDATE OR DELETE ON menu_versions
  FOR EACH ROW EXECUTE FUNCTION menu_versions_immutable();
--> statement-breakpoint
CREATE TRIGGER menu_versions_no_truncate BEFORE TRUNCATE ON menu_versions
  FOR EACH STATEMENT EXECUTE FUNCTION menu_versions_immutable();
--> statement-breakpoint
-- Tenancy and graph integrity for recipe lines: same café, preps only, and no cycles (ADR 001).
CREATE FUNCTION recipe_lines_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  owner uuid;
BEGIN
  SELECT cafe_id INTO owner FROM recipes WHERE id = NEW.recipe_id;
  IF NEW.ingredient_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM ingredients WHERE id = NEW.ingredient_id AND cafe_id = owner) THEN
    RAISE EXCEPTION 'ingredient belongs to another café' USING ERRCODE = '23514';
  END IF;
  IF NEW.prep_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM recipes WHERE id = NEW.prep_id AND cafe_id = owner AND kind = 'prep') THEN
      RAISE EXCEPTION 'line must reference a prep of the same café' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (
      WITH RECURSIVE reach(id, depth) AS (
        SELECT NEW.prep_id, 0
        UNION
        SELECT l.prep_id, r.depth + 1 FROM reach r JOIN recipe_lines l ON l.recipe_id = r.id
        WHERE l.prep_id IS NOT NULL AND r.depth < 32
      ) SELECT 1 FROM reach WHERE id = NEW.recipe_id) THEN
      RAISE EXCEPTION 'prep cycle' USING ERRCODE = '23514', HINT = 'recipe_cycle';
    END IF;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER recipe_lines_guard BEFORE INSERT OR UPDATE ON recipe_lines
  FOR EACH ROW EXECUTE FUNCTION recipe_lines_guard();
--> statement-breakpoint
-- A prep used by other recipes cannot become a dish.
CREATE FUNCTION recipes_kind_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.kind = 'dish' AND OLD.kind = 'prep' AND EXISTS (SELECT 1 FROM recipe_lines WHERE prep_id = NEW.id) THEN
    RAISE EXCEPTION 'prep is used by other recipes' USING ERRCODE = '23514';
  END IF;
  IF NEW.kind = 'prep' AND OLD.kind = 'dish' AND EXISTS (SELECT 1 FROM menu_items WHERE recipe_id = NEW.id) THEN
    RAISE EXCEPTION 'dish is on a menu' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER recipes_kind_guard BEFORE UPDATE OF kind ON recipes
  FOR EACH ROW EXECUTE FUNCTION recipes_kind_guard();
--> statement-breakpoint
-- Menu items must be dishes of the menu's own café.
CREATE FUNCTION menu_items_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM menu_sections s JOIN menus m ON m.id = s.menu_id JOIN recipes r ON r.cafe_id = m.cafe_id
    WHERE s.id = NEW.section_id AND r.id = NEW.recipe_id AND r.kind = 'dish') THEN
    RAISE EXCEPTION 'menu item must be a dish of the same café' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER menu_items_guard BEFORE INSERT OR UPDATE ON menu_items
  FOR EACH ROW EXECUTE FUNCTION menu_items_guard();
--> statement-breakpoint
-- The live pointer must point at one of the menu's own versions.
CREATE FUNCTION menus_live_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.live_version_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM menu_versions WHERE id = NEW.live_version_id AND menu_id = NEW.id) THEN
    RAISE EXCEPTION 'live version belongs to another menu' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER menus_live_guard BEFORE INSERT OR UPDATE OF live_version_id ON menus
  FOR EACH ROW EXECUTE FUNCTION menus_live_guard();
