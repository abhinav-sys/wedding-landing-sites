import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPageShell } from "@/components/marketing/PolicyPageShell";
import { brandName, legalEntity, priceInr } from "@/lib/business";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for ${brandName} wedding invitation websites.`,
};

export default function TermsPage() {
  return (
    <PolicyPageShell title="TERMS">
      <p>
        These terms govern your use of {brandName}, operated by {legalEntity}. By
        creating an account or paying for a site, you agree to them.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Service.</strong> {brandName}{" "}
        provides tools to create and publish an animated Indian wedding invitation
        website (templates, events, gallery, RSVP, guest photos, and related
        features). Drafts may be free; publishing a live paid invitation requires
        payment.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Fees.</strong> The standard
        fee is a one-time charge of ₹{priceInr} per wedding website, unless a
        different price is shown at checkout. Checkout is currently manual UPI;
        there is no monthly subscription for the standard plan. Taxes, if
        applicable, will be shown at payment.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Your account.</strong> You
        are responsible for the accuracy of information you submit, for keeping
        login access secure, and for activity under your account. Do not share
        credentials that would let others change or delete your wedding site.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Acceptable content.</strong>{" "}
        You may only upload content you have the right to use. Do not publish
        illegal, abusive, misleading, or infringing material. We may remove
        content or suspend a site that violates these rules or applicable law.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Intellectual property.</strong>{" "}
        {brandName} templates, branding, and software remain ours. Your wedding
        photos, text, and guest content remain yours. You grant us a limited
        licence to host and display that content so the service can work.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Limitation of liability.</strong>{" "}
        To the fullest extent permitted by Indian law, {brandName} is provided
        “as is”. We are not liable for indirect or consequential losses (including
        missed guest communication) arising from use of the service. Our total
        liability for a paid order is limited to the amount you paid for that
        order.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Law and jurisdiction.</strong>{" "}
        These terms are governed by the laws of India. Courts in India shall have
        exclusive jurisdiction, subject to mandatory consumer protections that
        apply to you.
      </p>
      <p>
        Refunds and cancellations are described on the{" "}
        <Link href="/refunds" className="text-gold hover:text-gold-bright">
          Refunds
        </Link>{" "}
        page. Privacy practices are on the{" "}
        <Link href="/privacy" className="text-gold hover:text-gold-bright">
          Privacy
        </Link>{" "}
        page.
      </p>
    </PolicyPageShell>
  );
}
