import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq, sql, lt } from "drizzle-orm";
import { ingestPayloadSchema } from "@/lib/validation";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * POST /api/ingest
 * Receives metrics from the agent.
 * Auth: Bearer token (INGEST_TOKEN env var) OR per-server token
 */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    return NextResponse.json({ detail: "Missing authorization" }, { status: 401 });
  }

  // Try matching against per-server tokens first, then fallback to INGEST_TOKEN env
  let server = (await db.select().from(schema.servers).where(eq(schema.servers.ingestToken, token)).limit(1))[0];

  if (!server) {
    const envToken = process.env.INGEST_TOKEN;
    if (token === envToken) {
      // No per-server token matched; create a new server on first contact
      const newServerId = generateId("srv");
      const body = await request.json().catch(() => null);
      const payload = ingestPayloadSchema.safeParse(body);
      if (!payload.success) {
        return NextResponse.json(
          { detail: "Invalid payload", errors: payload.error.flatten() },
          { status: 400 }
        );
      }
      const hostname = payload.data.server_name;
      const newServer = {
        id: newServerId,
        name: hostname,
        hostname,
        os: payload.data.os.distro,
        kernel: payload.data.os.kernel,
        cpuCores: payload.data.cpu.cores,
        totalMemory: payload.data.memory.total,
        totalDisk: payload.data.disk.reduce((sum, d) => sum + d.total, 0),
        ingestToken: token,
        lastSeen: new Date(),
        createdAt: new Date(),
      };
      await db.insert(schema.servers).values(newServer);
      await insertMetric(newServerId, payload.data);
      return NextResponse.json({
        success: true,
        message: "Server auto-registered and metrics stored",
        server_id: newServerId,
        name: hostname,
        hint: "Consider renaming this server via the dashboard",
      });
    }
    return NextResponse.json({ detail: "Invalid token" }, { status: 401 });
  }

  // Server found — parse and store metrics
  const body = await request.json();
  const parsed = ingestPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: "Invalid payload", errors: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Update last_seen
  await db
    .update(schema.servers)
    .set({ lastSeen: new Date() })
    .where(eq(schema.servers.id, server.id));

  await insertMetric(server.id, parsed.data);

  return NextResponse.json({
    success: true,
    server_id: server.id,
    name: server.name,
    last_seen: "just now",
  });
}

async function insertMetric(serverId: string, data: any) {
  const primaryDisk = data.disk[0] || { used: 0, total: 0 };
  const totalNetRx = data.network.reduce((sum: number, n: any) => sum + n.rx_bytes, 0);
  const totalNetTx = data.network.reduce((sum: number, n: any) => sum + n.tx_bytes, 0);

  await db.insert(schema.metrics).values({
    serverId,
    cpuPercent: data.cpu.percent,
    load1: data.load.load1,
    ramUsed: data.memory.used,
    ramTotal: data.memory.total,
    diskUsed: primaryDisk.used,
    diskTotal: primaryDisk.total,
    netRxBytes: totalNetRx,
    netTxBytes: totalNetTx,
    uptimeSeconds: data.uptime_seconds || 0,
  });

  // Cleanup: keep only last 30 days of metrics to prevent unbounded growth
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400 * 1000);
  await db.delete(schema.metrics).where(lt(schema.metrics.timestamp, thirtyDaysAgo));
}
