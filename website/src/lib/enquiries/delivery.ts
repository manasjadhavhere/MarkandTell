import { serviceOptions } from "@/content/services";
import { hasResendConfig, hasWebhookConfig } from "./config";
import type { Enquiry } from "./schema";

export class DeliveryError extends Error {}

function serviceLabel(value: string) {
  return serviceOptions.find((option) => option.value === value)?.label ?? "Not specified";
}

function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function formatEnquiry(enquiry: Enquiry) {
  return [
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Company / brand: ${enquiry.company}`,
    `Phone: ${enquiry.phone || "—"}`,
    `Website / social: ${enquiry.website || "—"}`,
    `Looking for: ${serviceLabel(enquiry.service)}`,
    `Budget / timeline: ${enquiry.budget || "—"}`,
    "",
    "Project:",
    enquiry.message,
    "",
    `Reference: ${enquiry.submissionId}`,
  ].join("\n");
}

async function deliverViaResend(enquiry: Enquiry): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = (process.env.ENQUIRY_TO ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const from = process.env.ENQUIRY_FROM;
  if (!apiKey || !to.length || !from) throw new DeliveryError("not_configured");

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `enquiry-${enquiry.submissionId}`,
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: enquiry.email,
        subject: `New enquiry — ${oneLine(enquiry.company)}`.slice(0, 200),
        text: formatEnquiry(enquiry),
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
  } catch {
    throw new DeliveryError("network");
  }
  if (!response.ok) throw new DeliveryError(`provider_${response.status}`);
}

async function deliverViaWebhook(enquiry: Enquiry): Promise<void> {
  const url = process.env.ENQUIRY_WEBHOOK_URL;
  const secret = process.env.ENQUIRY_WEBHOOK_SECRET;
  if (!url) throw new DeliveryError("not_configured");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Idempotency-Key": `enquiry-${enquiry.submissionId}`,
  };
  if (secret) headers.Authorization = `Bearer ${secret}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        reference: enquiry.submissionId,
        name: enquiry.name,
        email: enquiry.email,
        company: enquiry.company,
        phone: enquiry.phone || null,
        website: enquiry.website || null,
        service: enquiry.service || null,
        serviceLabel: serviceLabel(enquiry.service),
        budget: enquiry.budget || null,
        message: enquiry.message,
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
  } catch {
    throw new DeliveryError("network");
  }
  if (!response.ok) throw new DeliveryError(`provider_${response.status}`);
}

/**
 * Server-side delivery adapter supporting email (Resend) or a CRM/webhook
 * endpoint configured solely via server environment variables.
 * Never logs or exposes enquiry contents in thrown errors.
 */
export async function deliverEnquiry(enquiry: Enquiry): Promise<void> {
  if (hasResendConfig()) {
    await deliverViaResend(enquiry);
    return;
  }
  if (hasWebhookConfig()) {
    await deliverViaWebhook(enquiry);
    return;
  }
  throw new DeliveryError("not_configured");
}
