/**
 * In-memory abuse controls for the enquiry endpoint.
 *
 * These live in process memory, so they protect a single server instance. On a
 * multi-instance or serverless deployment, back them with a shared store
 * (e.g. Redis) — the provider-side idempotency key in delivery.ts still
 * prevents duplicate emails across instances.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const DEDUPE_TTL_MS = 24 * 60 * 60 * 1000;

const hits = new Map<string, number[]>();
const submissions = new Map<string, { state: "sending" | "done"; at: number }>();

export function rateLimit(key: string, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return { allowed: false, retryAfter: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return { allowed: true, retryAfter: 0 };
}

export type SubmissionState = "new" | "sending" | "done";

/** Claims a submission ID. Returns its previous state ("new" means claimed now). */
export function claimSubmission(id: string, now = Date.now()): SubmissionState {
  for (const [key, entry] of submissions) {
    if (now - entry.at > DEDUPE_TTL_MS) submissions.delete(key);
  }
  const existing = submissions.get(id);
  if (existing) return existing.state;
  submissions.set(id, { state: "sending", at: now });
  return "new";
}

export function completeSubmission(id: string) {
  submissions.set(id, { state: "done", at: Date.now() });
}

export function releaseSubmission(id: string) {
  submissions.delete(id);
}

export function clientKey(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}

/** Same-origin check; requests without an Origin header (non-browser) pass to rate limiting. */
export function isSameOrigin(headers: Headers) {
  const origin = headers.get("origin");
  if (!origin) return true;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
