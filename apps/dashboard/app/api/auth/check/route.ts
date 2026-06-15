import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/auth/check
 * Returns authentication status
 */
export async function GET() {
  const authed = await getSession();
  return NextResponse.json({ authenticated: authed });
}
