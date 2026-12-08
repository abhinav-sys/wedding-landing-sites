import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/marketing/PolicyPageShell";
import {
  addressLine,
  brandName,
  supportEmail,
  whatsAppDigits,
} from "@/lib/business";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description: `Reach ${brandName} on WhatsApp or email. We usually reply within 24 hours.`,
};

export default function ContactPage() {
  const wa = whatsAppDigits();
  const email = supportEmail();
  const waHref = whatsappLink(wa, `Hi ${brandName}! I have a question.`);

  return (
    <PolicyPageShell title="CONTACT">
      <p>
        Prefer a quick reply? Message us on WhatsApp — that is the fastest way to
        reach {brandName}.
      </p>
      <p>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-kt-maroon hover:text-kt-crimson"
        >
          Chat on WhatsApp
        </a>
      </p>
      {email ? (
        <p>
          Email:{" "}
          <a href={`mailto:${email}`} className="text-gold hover:text-gold-bright">
            {email}
          </a>
        </p>
      ) : (
        <p>
          Email support is optional and may not be configured yet. Use WhatsApp
          for the most reliable response.
        </p>
      )}
      <p>{addressLine}</p>
      <p>We aim to reply within 24 hours on working days (India time).</p>
    </PolicyPageShell>
  );
}
