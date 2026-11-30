CREATE TABLE `research_notebook_bundles` (
	`sha256` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`programme_id` text NOT NULL,
	`edition` text NOT NULL,
	`source_support_sha256` text NOT NULL,
	`head_checkpoint_sha256` text NOT NULL,
	`object_key` text NOT NULL,
	`byte_length` integer NOT NULL,
	`created_at` text NOT NULL,
	`public_consent` integer NOT NULL,
	`usage_public_consent` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `research_notebook_checkpoints` (
	`sha256` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`programme_id` text NOT NULL,
	`edition` text NOT NULL,
	`source_support_sha256` text NOT NULL,
	`parent_sha256` text,
	`branch_id` text NOT NULL,
	`bundle_sha256` text NOT NULL,
	`created_at` text NOT NULL,
	`checkpoint_json` text NOT NULL,
	`summary` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `research_checkpoint_project` ON `research_notebook_checkpoints` (`project_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `research_checkpoint_parent` ON `research_notebook_checkpoints` (`parent_sha256`);--> statement-breakpoint
CREATE TABLE `research_notebook_heads` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`programme_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`head_sha256` text,
	`revision` integer NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `research_notebook_receipts` (
	`id` text PRIMARY KEY NOT NULL,
	`principal_id` text NOT NULL,
	`project_id` text NOT NULL,
	`programme_id` text NOT NULL,
	`idempotency_key` text NOT NULL,
	`request_hash` text NOT NULL,
	`checkpoint_sha256` text NOT NULL,
	`bundle_sha256` text NOT NULL,
	`branch_id` text NOT NULL,
	`parent_sha256` text,
	`head_revision` integer NOT NULL,
	`forked` integer NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `research_receipt_request` ON `research_notebook_receipts` (`principal_id`,`project_id`,`idempotency_key`);--> statement-breakpoint
CREATE INDEX `research_receipt_rate` ON `research_notebook_receipts` (`principal_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `research_notebook_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`project_id` text NOT NULL,
	`label` text NOT NULL,
	`created_at` text NOT NULL,
	`expires_at` text NOT NULL,
	`revoked_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `research_token_hash` ON `research_notebook_tokens` (`token_hash`);--> statement-breakpoint
CREATE INDEX `research_token_owner` ON `research_notebook_tokens` (`owner_id`);