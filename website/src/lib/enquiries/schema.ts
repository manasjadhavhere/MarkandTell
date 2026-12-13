import { isServiceValue } from "@/content/services";

/** Field limits, shared by the browser form and the server endpoint. */
export const LIMITS = {
  name: 120,
  email: 254,
  company: 160,
  phone: 40,
  website: 300,
  budget: 200,
  message: 6000,
} as const;

export type Enquiry = {
  submissionId: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  website: string;
  service: string;
  budget: string;
  message: string;
};

export type EnquiryField = keyof Omit<Enquiry, "submissionId"> | "submissionId";
export type FieldErrors = Partial<Record<EnquiryField, string>>;

export type ValidationResult =
  | { ok: true; value: Enquiry }
  | { ok: false; errors: FieldErrors };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{6,}$/;
const SUBMISSION_ID = /^[A-Za-z0-9_-]{8,64}$/;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

function text(input: Record<string, unknown>, key: string) {
  const value = input[key];
  return typeof value === "string" ? value.trim() : "";
}

function looksLikeUrl(value: string) {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`);
    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function validateEnquiry(input: unknown): ValidationResult {
  const source = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};
  const value: Enquiry = {
    submissionId: text(source, "submissionId"),
    name: text(source, "name"),
    email: text(source, "email"),
    company: text(source, "company"),
    phone: text(source, "phone"),
    website: text(source, "website"),
    service: text(source, "service"),
    budget: text(source, "budget"),
    message: text(source, "message"),
  };
  const errors: FieldErrors = {};

  if (!SUBMISSION_ID.test(value.submissionId)) errors.submissionId = "Missing submission reference.";

  const singleLine = ["name", "email", "company", "phone", "website", "budget"] as const;
  for (const key of singleLine) {
    if (/[\r\n]/.test(value[key]) || CONTROL.test(value[key])) errors[key] = "Please remove line breaks and special characters.";
    else if (value[key].length > LIMITS[key]) errors[key] = `Please keep this under ${LIMITS[key]} characters.`;
  }
  if (CONTROL.test(value.message)) errors.message = "Please remove unsupported characters.";

  if (!value.name) errors.name ??= "Please enter your name.";
  if (!value.email) errors.email ??= "Please enter your work email.";
  else if (!EMAIL.test(value.email)) errors.email ??= "Please enter a valid email address.";
  if (!value.company) errors.company ??= "Please enter your company or brand.";
  if (!value.message) errors.message ??= "Please tell us about your project.";
  else if (value.message.length < 10) errors.message ??= "Please add a little more detail.";
  else if (value.message.length > LIMITS.message) errors.message ??= `Please keep this under ${LIMITS.message} characters.`;

  if (value.phone && !PHONE.test(value.phone)) errors.phone ??= "Please enter a valid phone number.";
  if (value.website && !looksLikeUrl(value.website)) errors.website ??= "Please enter a valid link.";
  if (value.service && !isServiceValue(value.service)) errors.service = "Please choose one of the listed options.";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
