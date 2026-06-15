import { NextRequest, NextResponse } from "next/server";
import { authenticate, createSessionToken, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/login
 * Authenticate with password and set session cookie
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.password !== "string") {
    return NextResponse.json({ detail: "Password required" }, { status: 400 });
  }

  const ok = await authenticate(body.password);
  if (!ok) {
    return NextResponse.json({ detail: "Invalid password" }, { status: 401 });
  }

  const token = await createSessionToken();
  await setSessionCookie(token);

  return NextResponse.json({ success: true });
}
