/**
 * Enquiry delivery configuration (server-side only).
 *
 * Public submissions stay off until delivery has been connected and tested:
 *   ENQUIRY_SUBMISSIONS=enabled
 *
 * Choose either an email destination (Resend):
 *   RESEND_API_KEY=...
 *   ENQUIRY_TO=a@x.com,b@x.com
 *   ENQUIRY_FROM="MarkandTell <enquiries@your-verified-domain>"
 *
 * Or a CRM / webhook destination:
 *   ENQUIRY_WEBHOOK_URL=https://...
 *   ENQUIRY_WEBHOOK_SECRET=...   (optional Bearer token)
 *
 * Credentials and the destination never reach the browser.
 */
export function hasResendConfig() {
  return Boolean(
    process.env.RESEND_API_KEY && process.env.ENQUIRY_TO && process.env.ENQUIRY_FROM,
  );
}

export function hasWebhookConfig() {
  return Boolean(process.env.ENQUIRY_WEBHOOK_URL);
}

export function isDeliveryEnabled() {
  return (
    process.env.ENQUIRY_SUBMISSIONS === "enabled" &&
    (hasResendConfig() || hasWebhookConfig())
  );
}
