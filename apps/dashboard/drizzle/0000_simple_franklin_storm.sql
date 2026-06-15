CREATE TABLE `alert_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`rule_id` text NOT NULL,
	`server_id` text NOT NULL,
	`triggered_at` integer DEFAULT (unixepoch()) NOT NULL,
	`resolved_at` integer,
	`value` real,
	`message` text NOT NULL,
	`severity` text DEFAULT 'warning' NOT NULL,
	`acknowledged` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`rule_id`) REFERENCES `alert_rules`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`server_id`) REFERENCES `servers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ae_server_time_idx` ON `alert_events` (`server_id`,`triggered_at`);--> statement-breakpoint
CREATE TABLE `alert_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`server_id` text,
	`metric` text NOT NULL,
	`condition` text NOT NULL,
	`threshold` real NOT NULL,
	`duration_seconds` integer DEFAULT 120 NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`server_id`) REFERENCES `servers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `health_check_results` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`health_check_id` text NOT NULL,
	`timestamp` integer DEFAULT (unixepoch()) NOT NULL,
	`status` text NOT NULL,
	`response_ms` integer,
	`error` text,
	FOREIGN KEY (`health_check_id`) REFERENCES `health_checks`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `hcr_check_time_idx` ON `health_check_results` (`health_check_id`,`timestamp`);--> statement-breakpoint
CREATE TABLE `health_checks` (
	`id` text PRIMARY KEY NOT NULL,
	`server_id` text NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`target` text NOT NULL,
	`interval_seconds` integer DEFAULT 30 NOT NULL,
	`timeout_seconds` integer DEFAULT 10 NOT NULL,
	`last_status` text DEFAULT 'unknown' NOT NULL,
	`last_checked` integer,
	`last_response_ms` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`server_id`) REFERENCES `servers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `metrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`server_id` text NOT NULL,
	`timestamp` integer DEFAULT (unixepoch()) NOT NULL,
	`cpu_percent` real,
	`load1` real,
	`load5` real,
	`load15` real,
	`ram_used` integer,
	`ram_total` integer,
	`disk_used` integer,
	`disk_total` integer,
	`net_rx_bytes` integer,
	`net_tx_bytes` integer,
	`uptime_seconds` integer,
	FOREIGN KEY (`server_id`) REFERENCES `servers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `metrics_server_time_idx` ON `metrics` (`server_id`,`timestamp`);--> statement-breakpoint
CREATE TABLE `servers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`hostname` text,
	`ip_address` text,
	`region` text,
	`os` text,
	`kernel` text,
	`cpu_cores` integer,
	`total_memory` integer,
	`total_disk` integer,
	`tags` text,
	`ingest_token` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`last_seen` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `servers_name_unique` ON `servers` (`name`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`password_hash` text NOT NULL,
	`jwt_secret` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
