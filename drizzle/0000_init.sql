CREATE TYPE "public"."allergen" AS ENUM('celery', 'gluten', 'crustaceans', 'eggs', 'fish', 'lupin', 'milk', 'molluscs', 'mustard', 'tree-nuts', 'peanuts', 'sesame', 'soya', 'sulphites');--> statement-breakpoint
CREATE TYPE "public"."base_unit" AS ENUM('g', 'ml', 'pc');--> statement-breakpoint
CREATE TYPE "public"."currency" AS ENUM('USD', 'GBP', 'EUR', 'PKR');--> statement-breakpoint
CREATE TYPE "public"."recipe_kind" AS ENUM('dish', 'prep');--> statement-breakpoint
CREATE TYPE "public"."unit" AS ENUM('g', 'kg', 'ml', 'l', 'pc');--> statement-breakpoint
CREATE TABLE "cafes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"name" text NOT NULL,
	"currency" "currency" DEFAULT 'USD' NOT NULL,
	"healthy_from" numeric(5, 2) DEFAULT '65' NOT NULL,
	"thin_from" numeric(5, 2) DEFAULT '50' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cafes_thresholds" CHECK ("cafes"."thin_from" >= 0 AND "cafes"."thin_from" < "cafes"."healthy_from" AND "cafes"."healthy_from" <= 100)
);
--> statement-breakpoint
CREATE TABLE "ingredients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cafe_id" uuid NOT NULL,
	"name" text NOT NULL,
	"category" text DEFAULT 'Other' NOT NULL,
	"base_unit" "base_unit" NOT NULL,
	"pack_size" numeric(14, 4) NOT NULL,
	"pack_unit" "unit" NOT NULL,
	"pack_price" numeric(12, 4) NOT NULL,
	"density" numeric(10, 4),
	"allergens" "allergen"[] DEFAULT '{}'::allergen[] NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ingredients_pack_size_positive" CHECK ("ingredients"."pack_size" > 0),
	CONSTRAINT "ingredients_pack_price_nonnegative" CHECK ("ingredients"."pack_price" >= 0),
	CONSTRAINT "ingredients_density_positive" CHECK ("ingredients"."density" IS NULL OR "ingredients"."density" > 0)
);
--> statement-breakpoint
CREATE TABLE "login_attempts" (
	"key" text PRIMARY KEY NOT NULL,
	"failures" integer DEFAULT 0 NOT NULL,
	"window_start" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"section_id" uuid NOT NULL,
	"recipe_id" uuid NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"menu_id" uuid NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"menu_id" uuid NOT NULL,
	"version_no" integer NOT NULL,
	"snapshot" jsonb NOT NULL,
	"sha256" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_by" uuid NOT NULL,
	CONSTRAINT "menu_versions_sha256_format" CHECK ("menu_versions"."sha256" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
CREATE TABLE "menus" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cafe_id" uuid NOT NULL,
	"title" text NOT NULL,
	"subtitle" text DEFAULT '' NOT NULL,
	"slug" text NOT NULL,
	"live_version_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "menus_slug_format" CHECK ("menus"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length("menus"."slug") BETWEEN 3 AND 60)
);
--> statement-breakpoint
CREATE TABLE "price_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cafe_id" uuid NOT NULL,
	"ingredient_id" uuid NOT NULL,
	"old_price" numeric(12, 4) NOT NULL,
	"new_price" numeric(12, 4) NOT NULL,
	"old_pack_size" numeric(14, 4) NOT NULL,
	"new_pack_size" numeric(14, 4) NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recipe_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipe_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"ingredient_id" uuid,
	"prep_id" uuid,
	"quantity" numeric(14, 4) NOT NULL,
	"unit" "unit" NOT NULL,
	CONSTRAINT "recipe_lines_one_source" CHECK (num_nonnulls("recipe_lines"."ingredient_id", "recipe_lines"."prep_id") = 1),
	CONSTRAINT "recipe_lines_not_self" CHECK ("recipe_lines"."prep_id" IS NULL OR "recipe_lines"."prep_id" <> "recipe_lines"."recipe_id"),
	CONSTRAINT "recipe_lines_quantity_positive" CHECK ("recipe_lines"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "recipes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cafe_id" uuid NOT NULL,
	"name" text NOT NULL,
	"kind" "recipe_kind" NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"sell_price" numeric(10, 2),
	"yield_quantity" numeric(14, 4),
	"yield_unit" "unit",
	"may_contain" "allergen"[] DEFAULT '{}'::allergen[] NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recipes_kind_fields" CHECK (("recipes"."kind" = 'dish' AND "recipes"."sell_price" IS NOT NULL AND "recipes"."sell_price" > 0)
    OR ("recipes"."kind" = 'prep' AND "recipes"."yield_quantity" > 0 AND "recipes"."yield_unit" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cafes" ADD CONSTRAINT "cafes_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_cafe_id_cafes_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_items" ADD CONSTRAINT "menu_items_section_id_menu_sections_id_fk" FOREIGN KEY ("section_id") REFERENCES "public"."menu_sections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_items" ADD CONSTRAINT "menu_items_recipe_id_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_sections" ADD CONSTRAINT "menu_sections_menu_id_menus_id_fk" FOREIGN KEY ("menu_id") REFERENCES "public"."menus"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_versions" ADD CONSTRAINT "menu_versions_menu_id_menus_id_fk" FOREIGN KEY ("menu_id") REFERENCES "public"."menus"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menus" ADD CONSTRAINT "menus_cafe_id_cafes_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menus" ADD CONSTRAINT "menus_live_version_id_menu_versions_id_fk" FOREIGN KEY ("live_version_id") REFERENCES "public"."menu_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_cafe_id_cafes_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_lines" ADD CONSTRAINT "recipe_lines_recipe_id_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_lines" ADD CONSTRAINT "recipe_lines_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_lines" ADD CONSTRAINT "recipe_lines_prep_id_recipes_id_fk" FOREIGN KEY ("prep_id") REFERENCES "public"."recipes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_cafe_id_cafes_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cafes_owner_key" ON "cafes" USING btree ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ingredients_cafe_name_key" ON "ingredients" USING btree ("cafe_id",lower("name"));--> statement-breakpoint
CREATE INDEX "menu_items_section_idx" ON "menu_items" USING btree ("section_id","position");--> statement-breakpoint
CREATE INDEX "menu_items_recipe_idx" ON "menu_items" USING btree ("recipe_id");--> statement-breakpoint
CREATE INDEX "menu_sections_menu_idx" ON "menu_sections" USING btree ("menu_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "menu_versions_menu_version_key" ON "menu_versions" USING btree ("menu_id","version_no");--> statement-breakpoint
CREATE UNIQUE INDEX "menus_slug_key" ON "menus" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "price_changes_cafe_idx" ON "price_changes" USING btree ("cafe_id","changed_at");--> statement-breakpoint
CREATE INDEX "recipe_lines_recipe_idx" ON "recipe_lines" USING btree ("recipe_id","position");--> statement-breakpoint
CREATE INDEX "recipe_lines_ingredient_idx" ON "recipe_lines" USING btree ("ingredient_id");--> statement-breakpoint
CREATE INDEX "recipe_lines_prep_idx" ON "recipe_lines" USING btree ("prep_id");--> statement-breakpoint
CREATE UNIQUE INDEX "recipes_cafe_name_key" ON "recipes" USING btree ("cafe_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_key" ON "users" USING btree (lower("email"));