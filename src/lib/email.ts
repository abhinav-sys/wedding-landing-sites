import {
  formatFunctionsList,
  formatPerFunctionGuests,
  formatPerFunctionMeals,
  mealChoiceLabels,
} from "@/lib/rsvp";
import type { RsvpRecord, WeddingRecord } from "@/lib/schema";
import { getUserById } from "@/lib/store";

type Mail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

const rsvpNotifyBuckets: { count: number; reset: number } = { count: 0, reset: 0 };

function rsvpNotifyAllowed(): boolean {
  const now = Date.now();
  if (rsvpNotifyBuckets.reset < now) {
    rsvpNotifyBuckets.count = 0;
    rsvpNotifyBuckets.reset = now + 10 * 60 * 1000;
  }
  if (rsvpNotifyBuckets.count >= 5) return false;
  rsvpNotifyBuckets.count += 1;
  return true;
}

export async function sendEmail(mail: Mail): Promise<{ sent: boolean; reason?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Kalash <onboarding@resend.dev>";
  if (!key) return { sent: false, reason: "RESEND_API_KEY is not set" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error("Resend error", res.status, detail.slice(0, 300));
    return { sent: false, reason: "email provider rejected the message" };
  }
  return { sent: true };
}

export async function sendMagicLinkEmail(to: string, magicUrl: string) {
  return sendEmail({
    to,
    subject: "Your Kalash sign-in link",
    text: `Sign in to Kalash: ${magicUrl}\nThis link expires in 30 minutes.`,
    html: `<p>Sign in to Kalash to edit your wedding invitation.</p><p><a href="${magicUrl}">Open Kalash</a></p><p>This link expires in 30 minutes. If you did not ask for it, you can ignore this email.</p>`,
  });
}

/** Notify the couple about a new or updated RSVP (no-op when email is not configured). */
export async function sendRsvpNotification(wedding: WeddingRecord, rsvp: RsvpRecord) {
  if (!rsvpNotifyAllowed()) {
    return { sent: false, reason: "notification rate limit (max 5 per 10 min)" };
  }
  const owner = await getUserById(wedding.userId);
  const to = owner?.email;
  if (!to) {
    return { sent: false, reason: "owner email not found" };
  }

  const couple = `${wedding.data.groomName} & ${wedding.data.brideName}`;
  const attendingLine = rsvp.attending ? "Yes — attending" : "Declined";
  const fnList = formatFunctionsList(rsvp) || "—";
  const guestCounts = formatPerFunctionGuests(rsvp) || String(rsvp.guests);
  const meals = formatPerFunctionMeals(rsvp) || mealChoiceLabels[rsvp.mealChoice];
  const note = rsvp.message?.trim() ? rsvp.message.trim().slice(0, 500) : "—";

  const subject = `RSVP from ${rsvp.name} — ${couple}`;
  const text = [
    `Name: ${rsvp.name}`,
    `Attending: ${attendingLine}`,
    `Functions: ${fnList}`,
    `Guests: ${guestCounts}`,
    `Meals: ${meals}`,
    `Message: ${note}`,
    `Phone: ${rsvp.phone || "—"}`,
  ].join("\n");

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info("[kalash] RSVP notification (email not configured):", subject);
    return { sent: false, reason: "RESEND_API_KEY is not set" };
  }

  return sendEmail({
    to,
    subject,
    text,
    html: `<p><strong>${rsvp.name}</strong> replied to your invite.</p>
<ul>
<li>Attending: ${attendingLine}</li>
<li>Functions: ${fnList}</li>
<li>Guests: ${guestCounts}</li>
<li>Meals: ${meals}</li>
<li>Message: ${note}</li>
<li>Phone: ${rsvp.phone || "—"}</li>
</ul>`,
  });
}

export async function sendReceiptEmail(input: {
  to: string;
  couple: string;
  slug: string;
  amountPaise: number;
  paymentId: string;
  appUrl: string;
}) {
  const rupees = Math.round(input.amountPaise / 100);
  const link = `${input.appUrl.replace(/\/$/, "")}/w/${input.slug}`;
  return sendEmail({
    to: input.to,
    subject: `Kalash receipt — ₹${rupees} for ${input.couple}`,
    text: `Payment received for ${input.couple}. Amount ₹${rupees}. Reference ${input.paymentId}. Your invitation: ${link}`,
    html: `<p>Thank you. Your Kalash wedding website is live.</p><p><strong>${input.couple}</strong><br/>Amount: ₹${rupees}<br/>Reference: ${input.paymentId}</p><p><a href="${link}">${link}</a></p>`,
  });
}
