CREATE TABLE "band_words_summary" (
	"id" serial PRIMARY KEY NOT NULL,
	"band_id" integer,
	"words_count" integer DEFAULT 1 NOT NULL,
	"distinct_word_count" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bands" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "songs" (
	"id" serial PRIMARY KEY NOT NULL,
	"band_id" integer,
	"name" text NOT NULL,
	"lyrics" text NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "word_frequencies" (
	"id" serial PRIMARY KEY NOT NULL,
	"band_id" integer,
	"word" text NOT NULL,
	"count" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "band_words_summary" ADD CONSTRAINT "band_words_summary_band_id_bands_id_fk" FOREIGN KEY ("band_id") REFERENCES "public"."bands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "songs" ADD CONSTRAINT "songs_band_id_bands_id_fk" FOREIGN KEY ("band_id") REFERENCES "public"."bands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "word_frequencies" ADD CONSTRAINT "word_frequencies_band_id_bands_id_fk" FOREIGN KEY ("band_id") REFERENCES "public"."bands"("id") ON DELETE no action ON UPDATE no action;