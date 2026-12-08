import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/marketing/PolicyPageShell";
import {
  brandName,
  legalEntity,
  priceInr,
  proprietorName,
  referralPhase1Inr,
  referralPhase1SaleLimit,
  referralPhase2Inr,
} from "@/lib/business";

export const metadata: Metadata = {
  title: "About",
  description: `${brandName} — premium animated Indian wedding invitation websites by ${proprietorName}.`,
};

export default function AboutPage() {
  return (
    <PolicyPageShell title="ABOUT">
      <p>
        {brandName} builds premium animated Indian wedding invitation websites.
        Couples get a beautiful, shareable invitation site with events, gallery,
        maps, RSVP, and guest photos — without a monthly subscription.
      </p>
      <p>
        The standard plan is a one-time fee of ₹{priceInr}. You draft for free,
        pay once when you are ready to publish, and keep the site for your
        wedding.
      </p>
      <p>
        {brandName} is run by {legalEntity}. There is no separate company entity
        behind the brand today — {proprietorName} is the person you deal with for
        support, payments, and refunds.
      </p>
      <p>
        We also run a simple referral programme. Share your link; when a referred
        couple pays for a site, you earn ₹{referralPhase1Inr} for each of your
        first {referralPhase1SaleLimit} paid referrals, then ₹{referralPhase2Inr}{" "}
        for each paid referral after that. Approved earnings can be withdrawn to
        your UPI ID from the referral desk in the dashboard.
      </p>
    </PolicyPageShell>
  );
}
