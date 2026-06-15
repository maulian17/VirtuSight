import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq, desc, gte } from "drizzle-orm";
import { requireSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/servers/[id]/metrics?range=1h|24h|7d|30d
 * Returns metric data points for a server within a time range
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
  } catch {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const range = request.nextUrl.searchParams.get("range") || "1h";

  const rangeSeconds: Record<string, number> = {
    "1h": 3600,
    "24h": 86400,
    "7d": 7 * 86400,
    "30d": 30 * 86400,
  };
  const seconds = rangeSeconds[range] || 3600;
  const since = new Date(Date.now() - seconds * 1000);

  const server = (await db.select().from(schema.servers).where(eq(schema.servers.id, id)).limit(1))[0];
  if (!server) {
    return NextResponse.json({ detail: "Server not found" }, { status: 404 });
  }

  const points = await db
    .select()
    .from(schema.metrics)
    .where(eq(schema.metrics.serverId, id))
    .orderBy(desc(schema.metrics.timestamp))
    .limit(2000);

  const filtered = points.filter((p) => p.timestamp && p.timestamp >= since);

  return NextResponse.json({
    server: {
      id: server.id,
      name: server.name,
      hostname: server.hostname,
      os: server.os,
      kernel: server.kernel,
      cpuCores: server.cpuCores,
      totalMemory: server.totalMemory,
      totalDisk: server.totalDisk,
      lastSeen: server.lastSeen,
    },
    range,
    points: filtered.reverse().map((p) => ({
      t: p.timestamp?.toISOString(),
      cpu: p.cpuPercent,
      ram: p.ramTotal ? (p.ramUsed || 0) / p.ramTotal : 0,
      disk: p.diskTotal ? (p.diskUsed || 0) / p.diskTotal : 0,
      netRx: p.netRxBytes,
      netTx: p.netTxBytes,
      load1: p.load1,
    })),
  });
}
