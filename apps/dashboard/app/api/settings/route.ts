import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { authenticate, changePassword, requireSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireSession();
  } catch {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const servers = await db
    .select({
      id: schema.servers.id,
      name: schema.servers.name,
      hostname: schema.servers.hostname,
      ingestToken: schema.servers.ingestToken,
      lastSeen: schema.servers.lastSeen,
      createdAt: schema.servers.createdAt,
      os: schema.servers.os,
      kernel: schema.servers.kernel,
      cpuCores: schema.servers.cpuCores,
      totalMemory: schema.servers.totalMemory,
      totalDisk: schema.servers.totalDisk,
      tags: schema.servers.tags,
    })
    .from(schema.servers);

  return NextResponse.json({ servers });
}

export async function PATCH(request: NextRequest) {
  try {
    await requireSession();
  } catch {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.currentPassword !== "string" || typeof body.newPassword !== "string") {
    return NextResponse.json({ detail: "Current and new password required" }, { status: 400 });
  }
  if (body.newPassword.length < 8) {
    return NextResponse.json({ detail: "New password must be at least 8 characters" }, { status: 400 });
  }
  if (!(await authenticate(body.currentPassword))) {
    return NextResponse.json({ detail: "Current password is invalid" }, { status: 401 });
  }

  await changePassword(body.newPassword);
  return NextResponse.json({ success: true });
}
