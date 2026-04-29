CREATE TYPE "public"."license_kind" AS ENUM('mit', 'apache-2', 'bsd', 'agpl', 'gpl', 'mpl', 'elastic', 'ssl', 'bsl', 'proprietary-saas', 'open-source-other', 'mixed');--> statement-breakpoint
CREATE TYPE "public"."preset_group" AS ENUM('web', 'ai', 'ml', 'apis', 'your-own');--> statement-breakpoint
CREATE TYPE "public"."unit_type" AS ENUM('users', 'monthly_active_users', 'requests', 'queries', 'tokens_input', 'tokens_output', 'tokens_combined', 'gb_storage', 'gb_bandwidth', 'gb_db', 'messages', 'documents', 'events', 'minutes_compute', 'seats', 'flat');--> statement-breakpoint
CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"slot_order" integer DEFAULT 0 NOT NULL,
	"modes" text[] DEFAULT ARRAY[]::text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "compatibility" (
	"tech_a_id" text NOT NULL,
	"tech_b_id" text NOT NULL,
	"score" real NOT NULL,
	"note" text,
	CONSTRAINT "compatibility_tech_a_id_tech_b_id_pk" PRIMARY KEY("tech_a_id","tech_b_id")
);
--> statement-breakpoint
CREATE TABLE "optimizations" (
	"id" text PRIMARY KEY NOT NULL,
	"scenario_slug" text NOT NULL,
	"technology_id" text,
	"recommend_add_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"recommend_remove_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"note" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "presets" (
	"id" text PRIMARY KEY NOT NULL,
	"parent_id" "preset_group" NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"blurb" text NOT NULL,
	"rationale" text,
	"mode" text NOT NULL,
	"tech_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	CONSTRAINT "presets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "pricing_tiers" (
	"id" text PRIMARY KEY NOT NULL,
	"technology_id" text NOT NULL,
	"name" text NOT NULL,
	"monthly_base_cents" integer DEFAULT 0 NOT NULL,
	"included_units" real DEFAULT 0 NOT NULL,
	"free_unit_ceiling" real,
	"unit_type" "unit_type" NOT NULL,
	"overage_per_unit_cents" real DEFAULT 0 NOT NULL,
	"min_scale" real DEFAULT 0 NOT NULL,
	"max_scale" real,
	"notes" text,
	"source" text,
	"source_checked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rationales" (
	"technology_id" text NOT NULL,
	"slot_label" text DEFAULT 'default' NOT NULL,
	"why_md" text NOT NULL,
	CONSTRAINT "rationales_technology_id_slot_label_pk" PRIMARY KEY("technology_id","slot_label")
);
--> statement-breakpoint
CREATE TABLE "tech_properties" (
	"technology_id" text NOT NULL,
	"key" text NOT NULL,
	"value" jsonb NOT NULL,
	CONSTRAINT "tech_properties_technology_id_key_pk" PRIMARY KEY("technology_id","key")
);
--> statement-breakpoint
CREATE TABLE "technologies" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"summary" text NOT NULL,
	"category_id" text NOT NULL,
	"icon_hex" text NOT NULL,
	"icon_path" text NOT NULL,
	"license" "license_kind",
	"popularity_0_100" integer,
	"complexity_0_100" integer,
	"learning_curve_days" integer,
	"languages" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"maintainer" text,
	"homepage" text,
	"modes" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"rationale" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "compatibility" ADD CONSTRAINT "compatibility_tech_a_id_technologies_id_fk" FOREIGN KEY ("tech_a_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compatibility" ADD CONSTRAINT "compatibility_tech_b_id_technologies_id_fk" FOREIGN KEY ("tech_b_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "optimizations" ADD CONSTRAINT "optimizations_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pricing_tiers" ADD CONSTRAINT "pricing_tiers_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rationales" ADD CONSTRAINT "rationales_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tech_properties" ADD CONSTRAINT "tech_properties_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "compatibility_a_idx" ON "compatibility" USING btree ("tech_a_id");--> statement-breakpoint
CREATE INDEX "compatibility_b_idx" ON "compatibility" USING btree ("tech_b_id");--> statement-breakpoint
CREATE INDEX "optimizations_scenario_idx" ON "optimizations" USING btree ("scenario_slug");--> statement-breakpoint
CREATE INDEX "optimizations_tech_idx" ON "optimizations" USING btree ("technology_id");--> statement-breakpoint
CREATE INDEX "pricing_tiers_tech_idx" ON "pricing_tiers" USING btree ("technology_id");--> statement-breakpoint
CREATE INDEX "technologies_category_idx" ON "technologies" USING btree ("category_id");