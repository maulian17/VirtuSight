import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/logout
 * Clear session cookie
 */
export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
