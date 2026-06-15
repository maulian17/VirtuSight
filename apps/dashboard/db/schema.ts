import { sqliteTable, text, integer, real, index } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

/**
 * Servers being monitored
 */
export const servers = sqliteTable("servers", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  hostname: text("hostname"),
  ipAddress: text("ip_address"),
  region: text("region"),
  os: text("os"),
  kernel: text("kernel"),
  cpuCores: integer("cpu_cores"),
  totalMemory: integer("total_memory"),
  totalDisk: integer("total_disk"),
  tags: text("tags", { mode: "json" }).$type<string[]>(),
  ingestToken: text("ingest_token").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  lastSeen: integer("last_seen", { mode: "timestamp" }),
});

/**
 * Metric data points
 * Time-series — kept hot for fast recent queries
 */
export const metrics = sqliteTable(
  "metrics",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    serverId: text("server_id")
      .notNull()
      .references(() => servers.id, { onDelete: "cascade" }),
    timestamp: integer("timestamp", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    cpuPercent: real("cpu_percent"),
    load1: real("load1"),
    load5: real("load5"),
    load15: real("load15"),
    ramUsed: integer("ram_used"),
    ramTotal: integer("ram_total"),
    diskUsed: integer("disk_used"),
    diskTotal: integer("disk_total"),
    netRxBytes: integer("net_rx_bytes"),
    netTxBytes: integer("net_tx_bytes"),
    uptimeSeconds: integer("uptime_seconds"),
  },
  (table) => ({
    serverTimeIdx: index("metrics_server_time_idx").on(table.serverId, table.timestamp),
  })
);

/**
 * Service health checks
 */
export const healthChecks = sqliteTable("health_checks", {
  id: text("id").primaryKey(),
  serverId: text("server_id")
    .notNull()
    .references(() => servers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type", { enum: ["http", "tcp", "ping"] }).notNull(),
  target: text("target").notNull(),
  intervalSeconds: integer("interval_seconds").notNull().default(30),
  timeoutSeconds: integer("timeout_seconds").notNull().default(10),
  lastStatus: text("last_status", { enum: ["up", "down", "unknown"] })
    .notNull()
    .default("unknown"),
  lastChecked: integer("last_checked", { mode: "timestamp" }),
  lastResponseMs: integer("last_response_ms"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/**
 * Health check results (time-series)
 */
export const healthCheckResults = sqliteTable(
  "health_check_results",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    healthCheckId: text("health_check_id")
      .notNull()
      .references(() => healthChecks.id, { onDelete: "cascade" }),
    timestamp: integer("timestamp", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    status: text("status", { enum: ["up", "down"] }).notNull(),
    responseMs: integer("response_ms"),
    error: text("error"),
  },
  (table) => ({
    checkTimeIdx: index("hcr_check_time_idx").on(table.healthCheckId, table.timestamp),
  })
);

/**
 * Alert rules
 */
export const alertRules = sqliteTable("alert_rules", {
  id: text("id").primaryKey(),
  serverId: text("server_id").references(() => servers.id, { onDelete: "cascade" }),
  metric: text("metric", {
    enum: ["cpu", "ram", "disk", "load", "service_down"],
  }).notNull(),
  condition: text("condition", { enum: [">", "<", "=="] }).notNull(),
  threshold: real("threshold").notNull(),
  durationSeconds: integer("duration_seconds").notNull().default(120),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/**
 * Alert events
 */
export const alertEvents = sqliteTable(
  "alert_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    ruleId: text("rule_id")
      .notNull()
      .references(() => alertRules.id, { onDelete: "cascade" }),
    serverId: text("server_id")
      .notNull()
      .references(() => servers.id, { onDelete: "cascade" }),
    triggeredAt: integer("triggered_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    resolvedAt: integer("resolved_at", { mode: "timestamp" }),
    value: real("value"),
    message: text("message").notNull(),
    severity: text("severity", { enum: ["warning", "critical"] })
      .notNull()
      .default("warning"),
    acknowledged: integer("acknowledged", { mode: "boolean" })
      .notNull()
      .default(false),
  },
  (table) => ({
    serverTimeIdx: index("ae_server_time_idx").on(table.serverId, table.triggeredAt),
  })
);

/**
 * Settings (singleton)
 */
export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(), // always 1
  passwordHash: text("password_hash").notNull(),
  jwtSecret: text("jwt_secret").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type Server = typeof servers.$inferSelect;
export type NewServer = typeof servers.$inferInsert;
export type Metric = typeof metrics.$inferSelect;
export type NewMetric = typeof metrics.$inferInsert;
export type HealthCheck = typeof healthChecks.$inferSelect;
export type AlertRule = typeof alertRules.$inferSelect;
export type AlertEvent = typeof alertEvents.$inferSelect;
export type Settings = typeof settings.$inferSelect;
