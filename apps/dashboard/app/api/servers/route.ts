import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { desc, eq, sql } from "drizzle-orm";
import { requireSession } from "@/lib/auth";
import { generateToken } from "@/lib/utils";
import { serverRegisterSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * GET /api/servers
 * List all monitored servers
 */
export async function GET() {
  try {
    await requireSession();
  } catch {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  // Get the most recent metric for each server
  const servers = await db
    .select({
      id: schema.servers.id,
      name: schema.servers.name,
      hostname: schema.servers.hostname,
      os: schema.servers.os,
      kernel: schema.servers.kernel,
      cpuCores: schema.servers.cpuCores,
      totalMemory: schema.servers.totalMemory,
      totalDisk: schema.servers.totalDisk,
      tags: schema.servers.tags,
      lastSeen: schema.servers.lastSeen,
      createdAt: schema.servers.createdAt,
    })
    .from(schema.servers)
    .orderBy(desc(schema.servers.createdAt));

  // Fetch latest metric for each (in one query)
  const serverIds = servers.map((s) => s.id);
  const latestMetrics = serverIds.length
    ? await db
        .select()
        .from(schema.metrics)
        .where(
          sql`${schema.metrics.id} IN (SELECT MAX(id) FROM ${schema.metrics} WHERE ${schema.metrics.serverId} IN (${sql.join(serverIds.map((id) => sql`${id}`), sql`, `)}) GROUP BY ${schema.metrics.serverId})`
        )
    : [];

  const metricByServer = new Map(latestMetrics.map((m) => [m.serverId, m]));

  const now = Date.now();
  const result = servers.map((s) => {
    const m = metricByServer.get(s.id);
    const lastSeenMs = s.lastSeen ? s.lastSeen.getTime() : 0;
    const ageMs = lastSeenMs ? now - lastSeenMs : Infinity;
    const status = ageMs < 60_000 ? "online" : ageMs < 300_000 ? "idle" : "offline";
    return {
      ...s,
      status,
      latest: m
        ? {
            cpu: m.cpuPercent,
            ram: m.ramTotal ? Math.round(((m.ramUsed || 0) / m.ramTotal) * 1000) / 10 : 0,
            disk: m.diskTotal ? Math.round(((m.diskUsed || 0) / m.diskTotal) * 1000) / 10 : 0,
            timestamp: m.timestamp,
          }
        : null,
    };
  });

  return NextResponse.json({ servers: result });
}

/**
 * POST /api/servers
 * Register a new server (returns its ingest token)
 */
export async function POST(request: NextRequest) {
  try {
    await requireSession();
  } catch {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = serverRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: "Invalid input", errors: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await db.select().from(schema.servers).where(eq(schema.servers.name, parsed.data.name)).limit(1);
  if (existing.length) {
    return NextResponse.json({ detail: "Server name already exists" }, { status: 409 });
  }

  const newServer = {
    id: `srv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    name: parsed.data.name,
    hostname: parsed.data.hostname || parsed.data.name,
    tags: parsed.data.tags || [],
    ingestToken: generateToken(),
    lastSeen: null as Date | null,
  };

  await db.insert(schema.servers).values(newServer);

  return NextResponse.json({
    success: true,
    server: {
      id: newServer.id,
      name: newServer.name,
      ingestToken: newServer.ingestToken,
    },
    agent_command: `INGEST_TOKEN=${newServer.ingestToken} DASHBOARD_URL=${process.env.NEXT_PUBLIC_BASE_URL || "https://monitor.maulian.my.id"} npm install -g @virtusight/agent && virtusight-agent`,
  });
}
