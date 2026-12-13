"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState, type RefObject } from "react";
import { NOT_SURE_VALUE, isServiceValue, serviceOptions } from "@/content/services";
import { legalNav } from "@/content/site";
import { LIMITS, validateEnquiry, type FieldErrors } from "@/lib/enquiries/schema";
import styles from "./EnquiryForm.module.css";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; message: string }
  | { kind: "success" }
  | { kind: "saved" };

type Props = {
  /** Compact variant: only the four required fields (used on the homepage). */
  compact?: boolean;
  /**
   * When false the form is in design-review mode: nothing is sent and the
   * action saves a project brief to the visitor's device instead.
   */
  deliveryEnabled: boolean;
};

const FIELD_ORDER = ["company", "name", "email", "phone", "website", "service", "message", "budget"] as const;

function newSubmissionId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function briefText(values: Record<string, string>) {
  const service = serviceOptions.find((option) => option.value === values.service)?.label;
  return [
    "MarkandTell — Project brief",
    "",
    "Brand",
    values.company,
    "",
    "Name",
    values.name,
    "",
    "Email",
    values.email,
    ...(values.phone ? ["", "Phone", values.phone] : []),
    ...(values.website ? ["", "Website / social", values.website] : []),
    ...(service ? ["", "Looking for", service] : []),
    ...(values.budget ? ["", "Budget / timeline", values.budget] : []),
    "",
    "Project objective",
    values.message,
  ].join("\r\n");
}

/**
 * Syncs `?service=<slug>` into the service select on direct entry, client-side
 * link transitions, and browser back/forward navigation while allowing the
 * surrounding page to remain statically pre-rendered.
 */
function ServiceParamSync({ serviceRef }: { serviceRef: RefObject<HTMLSelectElement | null> }) {
  const searchParams = useSearchParams();
  const requested = searchParams.get("service");

  useEffect(() => {
    if (!serviceRef.current) return;
    if (requested && isServiceValue(requested)) {
      serviceRef.current.value = requested;
    }
  }, [requested, serviceRef]);

  return null;
}

export function EnquiryForm({ compact = false, deliveryEnabled }: Props) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const serviceRef = useRef<HTMLSelectElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const submissionId = useRef<string | null>(null);
  const locked = useRef(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (status.kind === "success" || status.kind === "saved") successRef.current?.focus();
  }, [status.kind]);

  const sending = status.kind === "sending";
  const id = (field: string) => `${uid}-${field}`;

  function focusField(name: string) {
    const element = formRef.current?.elements.namedItem(name);
    if (element instanceof HTMLElement) element.focus();
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const values: Record<string, string> = {};
    for (const key of FIELD_ORDER) values[key] = String(data.get(key) ?? "");
    submissionId.current ??= newSubmissionId();

    const result = validateEnquiry({ ...values, submissionId: submissionId.current });
    if (!result.ok) {
      setErrors(result.errors);
      setStatus({ kind: "idle" });
      const first = FIELD_ORDER.find((key) => result.errors[key]);
      if (first) focusField(first);
      return;
    }
    setErrors({});

    if (!deliveryEnabled) {
      // Design-review mode: keep everything on the visitor's device.
      const url = URL.createObjectURL(
        new Blob([briefText(result.value)], { type: "text/plain;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "MarkandTell-project-brief.txt";
      form.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 12_000);
      setStatus({ kind: "saved" });
      return;
    }

    locked.current = true;
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.value, fax: String(data.get("fax") ?? "") }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; code?: string; errors?: FieldErrors }
        | null;

      if (response.ok && payload?.ok) {
        submissionId.current = null;
        setStatus({ kind: "success" });
        return;
      }
      if (response.status === 400 && payload?.errors) {
        setErrors(payload.errors);
        setStatus({ kind: "error", message: "Please check the highlighted fields and try again." });
        const first = FIELD_ORDER.find((key) => payload.errors?.[key]);
        if (first) focusField(first);
        return;
      }
      const messages: Record<string, string> = {
        rate_limited: "You’ve sent a few enquiries in a short time. Please wait a few minutes and try again.",
        in_progress: "Your enquiry is already being sent. Please wait a moment.",
        unavailable: "Enquiries can’t be sent right now. Please try again later.",
      };
      setStatus({
        kind: "error",
        message:
          messages[payload?.code ?? ""] ??
          "We couldn’t send your enquiry. Your details are still here — please try again.",
      });
    } catch {
      setStatus({
        kind: "error",
        message: "We couldn’t reach the server. Your details are still here — please try again.",
      });
    } finally {
      locked.current = false;
    }
  }

  if (status.kind === "success" || status.kind === "saved") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className={styles.success}>
        <p className={styles.successTitle}>
          {status.kind === "success" ? "Thank you." : "Your brief is ready."}
        </p>
        <p>
          {status.kind === "success"
            ? "Thanks for reaching out. Your enquiry has been received. We’ll be in touch using the contact details you shared."
            : "Your brief is ready in your browser downloads."}
        </p>
        <button type="button" className="btn btn--ghost" onClick={() => setStatus({ kind: "idle" })}>
          {status.kind === "success" ? "Send another enquiry" : "Start another brief"}
        </button>
      </div>
    );
  }

  const field = (name: (typeof FIELD_ORDER)[number]) => ({
    id: id(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
  });
  const error = (name: (typeof FIELD_ORDER)[number]) =>
    errors[name] ? (
      <span id={`${id(name)}-error`} className={styles.error}>
        {errors[name]}
      </span>
    ) : null;

  const privacy = legalNav.find((item) => item.href === "/privacy");

  return (
    <form
      ref={formRef}
      className={styles.form}
      onSubmit={onSubmit}
      onChange={() => {
        // Rotate the idempotency key when values change; unchanged retries keep the same key.
        if (!locked.current) submissionId.current = null;
      }}
      noValidate
      aria-describedby={`${uid}-status`}
    >
      {!compact && (
        <Suspense fallback={null}>
          <ServiceParamSync serviceRef={serviceRef} />
        </Suspense>
      )}
      {!compact && (
        <div className={styles.intro}>
          <h2>Tell us what you’re building.</h2>
          <p>A few details are enough to start the conversation.</p>
        </div>
      )}

      {!deliveryEnabled && (
        <p className={styles.review} role="note">
          Design-review mode: enquiries aren’t sent yet. Your answers are saved to your device as a
          project brief you can share with the studio.
        </p>
      )}

      <div className={compact ? styles.stack : styles.grid}>
        <label htmlFor={id("company")}>
          <span>
            Company / Brand <b aria-hidden="true">*</b>
          </span>
          <input
            {...field("company")}
            required
            aria-required="true"
            maxLength={LIMITS.company}
            autoComplete="organization"
            placeholder="Company or brand name"
          />
          {error("company")}
        </label>

        <label htmlFor={id("name")}>
          <span>
            Your name <b aria-hidden="true">*</b>
          </span>
          <input
            {...field("name")}
            required
            aria-required="true"
            maxLength={LIMITS.name}
            autoComplete="name"
            placeholder="Full name"
          />
          {error("name")}
        </label>

        <label htmlFor={id("email")}>
          <span>
            Work email <b aria-hidden="true">*</b>
          </span>
          <input
            {...field("email")}
            type="email"
            required
            aria-required="true"
            maxLength={LIMITS.email}
            autoComplete="email"
            placeholder="Email address"
          />
          {error("email")}
        </label>

        {!compact && (
          <>
            <label htmlFor={id("phone")}>
              <span>Phone number</span>
              <input
                {...field("phone")}
                type="tel"
                maxLength={LIMITS.phone}
                autoComplete="tel"
                placeholder="Optional"
              />
              {error("phone")}
            </label>

            <label htmlFor={id("website")}>
              <span>Website / Social media</span>
              <input
                {...field("website")}
                maxLength={LIMITS.website}
                autoComplete="url"
                inputMode="url"
                placeholder="Optional link"
              />
              {error("website")}
            </label>

            <label htmlFor={id("service")}>
              <span>What are you looking for?</span>
              <select {...field("service")} ref={serviceRef} defaultValue="">
                <option value="">Select an option</option>
                {serviceOptions
                  .filter((option) => option.value !== NOT_SURE_VALUE)
                  .map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                <option value={NOT_SURE_VALUE}>Not sure yet</option>
              </select>
              {error("service")}
            </label>
          </>
        )}

        <label htmlFor={id("message")} className={styles.wide}>
          <span>
            {compact ? "What would you like to achieve?" : "Tell us about your project"}{" "}
            <b aria-hidden="true">*</b>
          </span>
          <textarea
            {...field("message")}
            required
            aria-required="true"
            rows={compact ? 3 : 6}
            maxLength={LIMITS.message}
            placeholder="What are you trying to achieve? What would you like us to help with?"
          />
          {error("message")}
        </label>

        {!compact && (
          <label htmlFor={id("budget")} className={styles.wide}>
            <span>Indicative budget / timeline</span>
            <input
              {...field("budget")}
              maxLength={LIMITS.budget}
              placeholder="Optional — share what you have in mind"
            />
            {error("budget")}
          </label>
        )}

        {/* Honeypot: hidden from people and assistive technology. */}
        <div className={styles.trap} aria-hidden="true">
          <label>
            Leave this field empty
            <input name="fax" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
      </div>

      <div className={styles.submit}>
        <button className="btn btn--solid" type="submit" disabled={sending}>
          {sending
            ? "Sending…"
            : deliveryEnabled
              ? "Let’s make a mark"
              : "Download project brief"}{" "}
          <span className="btn-dot" aria-hidden="true" />
        </button>
        <p className={styles.privacy}>
          By submitting this form, you agree that MarkandTell may use the information provided to
          respond to your enquiry.
          {privacy && (
            <>
              {" "}
              See our <Link href={privacy.href}>{privacy.label}</Link> for details.
            </>
          )}
        </p>
      </div>

      <div id={`${uid}-status`} role="status" aria-live="polite" className={styles.status}>
        {sending && "Sending your enquiry…"}
        {status.kind === "error" && (
          <span className={styles.failure} role="alert">
            {status.message}
          </span>
        )}
        {status.kind === "idle" && Object.keys(errors).length > 0 && "Please check the highlighted fields."}
      </div>

      <noscript>
        <p className={styles.review}>Please enable JavaScript to send an enquiry.</p>
      </noscript>
    </form>
  );
}
