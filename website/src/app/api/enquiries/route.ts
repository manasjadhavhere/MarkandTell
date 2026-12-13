import { NextResponse } from "next/server";
import { isDeliveryEnabled } from "@/lib/enquiries/config";
import { DeliveryError, deliverEnquiry } from "@/lib/enquiries/delivery";
import {
  claimSubmission,
  clientKey,
  completeSubmission,
  isSameOrigin,
  rateLimit,
  releaseSubmission,
} from "@/lib/enquiries/guard";
import { validateEnquiry } from "@/lib/enquiries/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 32 * 1024;
const noStore = { "Cache-Control": "no-store" };

function fail(status: number, code: string, extra: Record<string, unknown> = {}, headers: HeadersInit = {}) {
  return NextResponse.json({ ok: false, code, ...extra }, { status, headers: { ...noStore, ...headers } });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return fail(403, "forbidden");
  if (!isDeliveryEnabled()) return fail(503, "unavailable");

  const limit = rateLimit(clientKey(request.headers));
  if (!limit.allowed) {
    return fail(429, "rate_limited", {}, { "Retry-After": String(limit.retryAfter) });
  }

  if (!request.headers.get("content-type")?.includes("application/json")) return fail(415, "unsupported");
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "too_large");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid_json");
  }

  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (typeof body === "object" && body !== null && (body as Record<string, unknown>).fax) {
    return NextResponse.json({ ok: true }, { headers: noStore });
  }

  const result = validateEnquiry(body);
  if (!result.ok) return fail(400, "invalid", { errors: result.errors });

  const { value } = result;
  const state = claimSubmission(value.submissionId);
  if (state === "done") return NextResponse.json({ ok: true, duplicate: true }, { headers: noStore });
  if (state === "sending") return fail(409, "in_progress");

  try {
    await deliverEnquiry(value);
  } catch (error) {
    releaseSubmission(value.submissionId);
    // Log the failure category only — never the enquiry contents.
    console.error("[enquiries] delivery failed:", error instanceof DeliveryError ? error.message : "unknown");
    return fail(502, "delivery_failed");
  }

  completeSubmission(value.submissionId);
  return NextResponse.json({ ok: true }, { headers: noStore });
}
