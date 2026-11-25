import { NextResponse } from "next/server";

export function isMockEnabled(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === "true";
}

export async function proxyToBackend(request: Request, path: string): Promise<NextResponse> {
  const backendBase =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001";

  const url = new URL(request.url);
  const targetUrl = `${backendBase.replace(/\/$/, "")}${path}${url.search}`;

  const headers = new Headers(request.headers);
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));

  const options: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  const method = request.method.toUpperCase();
  if (!["GET", "HEAD"].includes(method)) {
    try {
      options.body = await request.clone().arrayBuffer();
    } catch {
      // no body
    }
  }

  try {
    const response = await fetch(targetUrl, options);

    const resHeaders = new Headers();
    response.headers.forEach((value, key) => {
      resHeaders.append(key, value);
    });

    return new NextResponse(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: resHeaders,
    });
  } catch (error) {
    console.error(`[Proxy Error to ${targetUrl}]:`, error);
    return NextResponse.json(
      {
        success: false,
        message: "Tidak dapat terhubung ke Backend server. Pastikan backend sedang berjalan.",
        errors: [error instanceof Error ? error.message : "Connection failed"],
      },
      { status: 502 }
    );
  }
}
