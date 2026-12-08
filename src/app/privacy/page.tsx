import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPageShell } from "@/components/marketing/PolicyPageShell";
import { brandName, legalEntity } from "@/lib/business";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${brandName} collects and uses personal data for wedding invitation sites.`,
};

export default function PrivacyPage() {
  return (
    <PolicyPageShell title="PRIVACY">
      <p>
        This privacy notice explains how {brandName} ({legalEntity}) handles
        personal data when you use our wedding invitation websites and dashboard.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Data we collect.</strong>{" "}
        Depending on how you use the product, we may process: your email and
        account details; wedding details you enter (names, dates, venues, story
        text); guest RSVP responses; guest photos uploaded to a wedding wall;
        and payment identifiers from our payment provider (for example order or
        UPI payment references). Checkout is currently manual UPI. We do not
        store card numbers or UPI PINs — sensitive payment details are handled by
        our payment provider when online checkout is enabled.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Why we use it.</strong> To
        run your account, host and publish invitation sites, process payments and
        refunds, send transactional email (magic links, receipts), operate the
        referral programme, and respond to support requests.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Processors.</strong> We use
        trusted service providers to operate {brandName}: Supabase (database and
        auth, when configured), our payment provider (when online checkout is
        enabled; today we collect payment by manual UPI), and Resend
        (transactional email). They process data on our behalf under their own
        terms and security practices.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Cookies.</strong> We use a
        session cookie to keep you signed in, and a referral cookie (when you
        arrive via a referral link) so commissions can be attributed. These are
        functional cookies needed for the product to work as described.
      </p>
      <p>
        <strong className="font-semibold text-kt-maroon-deep">Retention and deletion.</strong>{" "}
        We keep account and wedding data while your site is active and as needed
        for payments, refunds, and legal records. To request deletion of your
        account or wedding data, contact us via the{" "}
        <Link href="/contact" className="text-gold hover:text-gold-bright">
          Contact
        </Link>{" "}
        page. We will respond within a reasonable time, subject to any records we
        must keep for tax or dispute purposes.
      </p>
      <p>
        Questions about privacy can be sent through the same contact channels.
      </p>
    </PolicyPageShell>
  );
}
