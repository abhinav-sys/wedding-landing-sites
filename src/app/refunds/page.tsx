import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPageShell } from "@/components/marketing/PolicyPageShell";
import { brandName } from "@/lib/business";

export const metadata: Metadata = {
  title: "Refunds & Cancellation",
  description: `Refund and cancellation policy for ${brandName} wedding invitation websites.`,
};

export default function RefundsPage() {
  return (
    <PolicyPageShell title="REFUNDS">
      <p>
        This page explains how refunds and cancellations work for {brandName}{" "}
        paid wedding invitation websites.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Eligibility.</strong> You
        may request a full refund within 7 days of payment if the invitation has
        not been published or otherwise delivered as a live shareable site. Once
        the invitation is published or delivered, the fee is generally
        non-refundable, except where Indian consumer law requires otherwise.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">How to request.</strong>{" "}
        Contact us through the{" "}
        <Link href="/contact" className="text-gold hover:text-gold-bright">
          Contact
        </Link>{" "}
        page (WhatsApp preferred) with the email used on your account and the
        wedding or payment reference. We may ask for a short confirmation so we
        can match the order.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">How refunds are paid.</strong>{" "}
        Payment is currently collected by manual UPI. Approved refunds are
        returned to the original payment method (typically the same UPI
        account). Bank timelines vary; please allow 5–7 working days after we
        process the refund for the amount to appear.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Referrals.</strong> If a
        referred sale is refunded, any referral commission tied to that sale is
        reversed and will not be payable.
      </p>
      <p>
        Drafts you never paid for can simply be abandoned — there is nothing to
        cancel. For questions about a specific order, reach out on Contact and we
        will help.
      </p>
    </PolicyPageShell>
  );
}
