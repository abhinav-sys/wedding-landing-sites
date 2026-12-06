type Mail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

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
