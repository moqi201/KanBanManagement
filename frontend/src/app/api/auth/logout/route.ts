import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/mock-session";
import { isMockEnabled, proxyToBackend } from "@/lib/proxy";

export async function POST(request: Request) {
  if (!isMockEnabled()) {
    return proxyToBackend(request, "/api/auth/logout");
  }

  await clearSessionCookie();
  return NextResponse.json({
    success: true,
    message: "Logout berhasil.",
    data: null,
  });
}
