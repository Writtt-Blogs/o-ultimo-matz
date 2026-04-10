import { NextResponse } from "next/server";

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/publish — Receive post publication from Writtt App
// This endpoint is called by external tools (Writtt Desktop App)
// to publish/update posts via API key authentication.
// ═══════════════════════════════════════════════════════════════════════════

const API_KEY = process.env.BLOG_API_KEY;
const API_URL = process.env.BLOG_API_URL;
const TENANT_ID = process.env.BLOG_TENANT_ID;

export async function POST(request: Request) {
  try {
    // Verify API key
    const authHeader = request.headers.get("authorization");
    const providedKey = authHeader?.replace("Bearer ", "");

    if (!providedKey || providedKey !== API_KEY) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Forward the publish request to the Control Plane
    const response = await fetch(`${API_URL}/api/external/publish`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "X-Tenant-ID": TENANT_ID || "",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(error, { status: response.status });
    }

    const result = await response.json();

    // Trigger ISR revalidation for the updated post
    if (body.slug) {
      try {
        // Revalidate the specific post page and homepage
        await fetch(`${request.url.replace("/api/publish", "")}api/revalidate?path=/${body.slug}`);
        await fetch(`${request.url.replace("/api/publish", "")}api/revalidate?path=/`);
      } catch {
        // Non-critical — ISR will catch up on next request
      }
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("[Publish API] Error:", error);
    return NextResponse.json(
      { error: "Failed to publish" },
      { status: 500 }
    );
  }
}
