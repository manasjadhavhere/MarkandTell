import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHero } from "@/components/PageHero";
import { contactDetails, site } from "@/content/site";
import { isDeliveryEnabled } from "@/lib/enquiries/config";
import v from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Tell MarkandTell what you’re building. Start a project enquiry with our Mumbai studio.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { email, phone, socials } = contactDetails;

  return (
    <div className="page">
      <PageHero
        eyebrow="Contact"
        title="Ready to be"
        accent="noticed?"
        variant="pulse"
        lede="Whether you’re building something new, reinventing an existing brand or ready for your next chapter, tell us what you have in mind. We’ll explore what makes sense for your business."
      />

      <section className={`section ${v.layout}`} aria-labelledby="enquiry-heading">
        <h2 id="enquiry-heading" className="visually-hidden">
          Project enquiry
        </h2>
        <div className="glow-shell" data-anim="up">
          <div className="glow-inner">
            <EnquiryForm deliveryEnabled={isDeliveryEnabled()} />
          </div>
        </div>
        <aside className="glow-shell" aria-labelledby="connect-title" data-anim="right" data-delay="120">
          <div className={`glow-inner ${v.aside}`}>
            <h2 id="connect-title" className="mono">
              Other ways to connect
            </h2>
            <ul>
              <li>{site.location}</li>
              {email && (
                <li>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
              {phone && (
                <li>
                  <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
                </li>
              )}
              {socials.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <p>{site.tagline}</p>
          </div>
        </aside>
      </section>
    </div>
  );
}
