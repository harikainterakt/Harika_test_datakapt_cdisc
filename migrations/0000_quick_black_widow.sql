CREATE TABLE "cdash_forms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"form_name" text NOT NULL,
	"form_oid" text,
	"domain" text,
	"version" text,
	"status" text DEFAULT 'draft',
	"form_definition" jsonb,
	"generated_fields" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "file_uploads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"file_name" text NOT NULL,
	"file_size" integer,
	"mime_type" text,
	"file_path" text,
	"upload_status" text DEFAULT 'pending',
	"processing_status" text DEFAULT 'pending',
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"name" text NOT NULL,
	"description" text,
	"phase" text,
	"therapeutic_area" text,
	"status" text DEFAULT 'draft',
	"progress" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "protocol_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"file_name" text NOT NULL,
	"file_size" integer,
	"mime_type" text,
	"file_path" text,
	"upload_status" text DEFAULT 'pending',
	"analysis_status" text DEFAULT 'pending',
	"analysis_results" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sdtm_domains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"domain_code" text NOT NULL,
	"domain_name" text NOT NULL,
	"class" text,
	"structure" text,
	"keys" jsonb,
	"variables" jsonb,
	"mapping_rules" jsonb,
	"status" text DEFAULT 'pending',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "send_animals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"usubjid" text NOT NULL,
	"species" text NOT NULL,
	"strain" text,
	"sex" text NOT NULL,
	"age" integer,
	"age_unit" text DEFAULT 'DAYS',
	"body_weight" numeric,
	"weight_unit" text DEFAULT 'g',
	"treatment_group" text NOT NULL,
	"dose_level" text,
	"dose_unit" text,
	"route" text,
	"study_day" integer,
	"animal_status" text DEFAULT 'alive',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "send_animals_usubjid_unique" UNIQUE("usubjid")
);
--> statement-breakpoint
CREATE TABLE "send_domains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"domain_code" text NOT NULL,
	"domain_name" text NOT NULL,
	"species" text NOT NULL,
	"strain" text,
	"study_phase" text NOT NULL,
	"data_status" text DEFAULT 'draft' NOT NULL,
	"record_count" integer DEFAULT 0,
	"last_validated" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "send_findings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"animal_id" uuid,
	"usubjid" text NOT NULL,
	"domain" text NOT NULL,
	"organ" text NOT NULL,
	"tissue" text,
	"finding" text NOT NULL,
	"severity" text,
	"distribution" text,
	"inhand_term" text,
	"morphology" text,
	"treatment_related" boolean DEFAULT false,
	"background_lesion" boolean DEFAULT false,
	"study_day" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "send_lab_data" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"animal_id" uuid,
	"usubjid" text NOT NULL,
	"test_name" text NOT NULL,
	"test_code" text,
	"category" text NOT NULL,
	"specimen" text NOT NULL,
	"result" text,
	"unit" text,
	"reference_range" text,
	"abnormal_flag" text,
	"study_day" integer,
	"time_point" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "send_validation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"domain" text NOT NULL,
	"rule_id" text NOT NULL,
	"rule_description" text NOT NULL,
	"severity" text NOT NULL,
	"record_id" text,
	"message" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" uuid,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"first_name" text,
	"last_name" text,
	"password" text NOT NULL,
	"role" text DEFAULT 'user',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "validation_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"domain_id" uuid,
	"run_id" uuid,
	"rule_id" text,
	"severity" text,
	"message" text,
	"location" jsonb,
	"fix_available" boolean DEFAULT false,
	"fix_applied" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "cdash_forms" ADD CONSTRAINT "cdash_forms_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "file_uploads" ADD CONSTRAINT "file_uploads_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "protocol_documents" ADD CONSTRAINT "protocol_documents_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sdtm_domains" ADD CONSTRAINT "sdtm_domains_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_animals" ADD CONSTRAINT "send_animals_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_domains" ADD CONSTRAINT "send_domains_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_findings" ADD CONSTRAINT "send_findings_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_findings" ADD CONSTRAINT "send_findings_animal_id_send_animals_id_fk" FOREIGN KEY ("animal_id") REFERENCES "public"."send_animals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_lab_data" ADD CONSTRAINT "send_lab_data_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_lab_data" ADD CONSTRAINT "send_lab_data_animal_id_send_animals_id_fk" FOREIGN KEY ("animal_id") REFERENCES "public"."send_animals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "send_validation" ADD CONSTRAINT "send_validation_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "validation_results" ADD CONSTRAINT "validation_results_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "validation_results" ADD CONSTRAINT "validation_results_domain_id_sdtm_domains_id_fk" FOREIGN KEY ("domain_id") REFERENCES "public"."sdtm_domains"("id") ON DELETE no action ON UPDATE no action;