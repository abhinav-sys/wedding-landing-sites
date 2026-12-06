import { z } from "zod";

export const TEMPLATE_IDS = [
  "royal-temple",
  "peacock-garden",
  "rajasthani-palace",
  "kerala-temple",
  "minimal-floral",
  "anand-karaj",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const eventSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  date: z.string().min(1),
  time: z.string().optional().default(""),
  venue: z.string().optional().default(""),
  mapLink: z.string().optional().default(""),
  dressCode: z.string().optional().default(""),
  description: z.string().optional().default(""),
});

export const faqSchema = z.object({
  id: z.string(),
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const galleryItemSchema = z.object({
  id: z.string(),
  url: z.string().min(1),
  caption: z.string().optional().default(""),
});

export const weddingDataSchema = z.object({
  brideName: z.string().min(1),
  groomName: z.string().min(1),
  brideParents: z.string().optional().default(""),
  groomParents: z.string().optional().default(""),
  invitationLine: z
    .string()
    .optional()
    .default(
      "Cordially request the honor of your presence at the wedding celebration of",
    ),
  weddingDate: z.string().min(1),
  weddingTime: z.string().optional().default(""),
  venueName: z.string().optional().default(""),
  venueAddress: z.string().optional().default(""),
  mapEmbedUrl: z.string().optional().default(""),
  mapLink: z.string().optional().default(""),
  coupleBio: z.string().optional().default(""),
  loveStory: z.string().optional().default(""),
  heroPhotoUrl: z.string().optional().default(""),
  gallery: z.array(galleryItemSchema).default([]),
  events: z.array(eventSchema).default([]),
  faqs: z.array(faqSchema).default([]),
  whatsappNumber: z.string().optional().default(""),
  rsvpEnabled: z.boolean().default(true),
  rsvpMessage: z
    .string()
    .optional()
    .default("Please confirm your presence"),
  musicUrl: z.string().optional().default(""),
  musicTitle: z.string().optional().default("Wedding melody"),
  language: z.enum(["en", "hi", "both"]).default("both"),
  tagline: z
    .string()
    .optional()
    .default(
      "celebrate our love, share our joy, eat till you can’t move and help us make this day a beautiful, laughter-filled blur we’ll never forget!",
    ),
  lookingForwardText: z
    .string()
    .optional()
    .default("Looking forward to see you"),
  thingsToKnowIntro: z.string().optional().default("Things to know"),
});

export type WeddingData = z.infer<typeof weddingDataSchema>;
export type WeddingEvent = z.infer<typeof eventSchema>;
export type FaqItem = z.infer<typeof faqSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;

export const PAYMENT_STATUS = [
  "draft",
  "unpaid",
  "upi_pending",
  "paid",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUS)[number];

export const weddingRecordSchema = z.object({
  id: z.string(),
  userId: z.string(),
  slug: z.string().min(2),
  templateId: z.enum(TEMPLATE_IDS),
  data: weddingDataSchema,
  paymentStatus: z.enum(PAYMENT_STATUS).default("unpaid"),
  published: z.boolean().default(false),
  plan: z.enum(["standard", "premium"]).default("standard"),
  utr: z.string().optional().default(""),
  razorpayOrderId: z.string().optional().default(""),
  razorpayPaymentId: z.string().optional().default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type WeddingRecord = z.infer<typeof weddingRecordSchema>;

export const rsvpSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  name: z.string().min(1),
  guests: z.number().int().min(1).max(50),
  phone: z.string().optional().default(""),
  message: z.string().optional().default(""),
  attending: z.boolean().default(true),
  createdAt: z.string(),
});

export type RsvpRecord = z.infer<typeof rsvpSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional().default(""),
  role: z.enum(["customer", "admin"]).default("customer"),
  createdAt: z.string(),
});

export type UserRecord = z.infer<typeof userSchema>;

export function slugifyCouple(groom: string, bride: string) {
  return `${groom}-${bride}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}
