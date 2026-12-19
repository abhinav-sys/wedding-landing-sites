import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPageShell } from "@/components/marketing/PolicyPageShell";
import { brandName, legalEntity } from "@/lib/business";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for ${brandName} wedding invitation websites.`,
};

export default function TermsPage() {
  return (
    <PolicyPageShell title="Terms of Service">
      <p>
        These terms govern your use of {brandName}, operated by {legalEntity}. By
        creating an account or paying for a site, you agree to them.
      </p>
      <h2>Service</h2>
      <p>
        {brandName} provides tools to create and publish an animated Indian wedding invitation
        website (templates, events, gallery, RSVP, guest photos, and related
        features). Drafts may be free; publishing a live paid invitation requires
        payment.
      </p>
      <h2>Fees</h2>
      <p>
        The fee depends on the design chosen, starting at ₹299 (GST included) per wedding website; the amount shown at checkout applies — keeping your site
        live for 1 year — unless a different price is shown at checkout. Build and edit are free;
        you pay only to publish. Checkout is currently manual UPI; there is no monthly subscription
        for the standard plan.
      </p>
      <h2>Your account</h2>
      <p>
        You are responsible for the accuracy of information you submit, for keeping
        login access secure, and for activity under your account. Do not share
        credentials that would let others change or delete your wedding site.
      </p>
      <h2>Acceptable content</h2>
      <p>
        You may only upload content you have the right to use. Do not publish
        illegal, abusive, misleading, or infringing material. We may remove
        content or suspend a site that violates these rules or applicable law.
      </p>
      <h2>Intellectual property</h2>
      <p>
        {brandName} templates, branding, and software remain ours. Your wedding
        photos, text, and guest content remain yours. You grant us a limited
        licence to host and display that content so the service can work.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        To the fullest extent permitted by Indian law, {brandName} is provided
        “as is”. We are not liable for indirect or consequential losses (including
        missed guest communication) arising from use of the service. Our total
        liability for a paid order is limited to the amount you paid for that
        order.
      </p>
      <h2>Law and jurisdiction</h2>
      <p>
        These terms are governed by the laws of India. Courts in India shall have
        exclusive jurisdiction, subject to mandatory consumer protections that
        apply to you.
      </p>
      <p>
        Refunds and cancellations are described on the{" "}
        <Link href="/refunds">Refunds</Link>{" "}
        page. Privacy practices are on the{" "}
        <Link href="/privacy">Privacy</Link>{" "}
        page.
      </p>
    </PolicyPageShell>
  );
}
