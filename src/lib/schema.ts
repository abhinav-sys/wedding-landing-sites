import { z } from "zod";

export const TEMPLATE_IDS = [
  "royal-temple",
  "peacock-garden",
  "rajasthani-palace",
  "kerala-temple",
  "minimal-floral",
  "anand-karaj",
  "lotus-pond",
  "mughal-marble",
  "sindoor-maroon",
  "deepotsav-ghat",
  "banyan-vows",
  "monsoon-courtyard",
  "saffron-caravan",
  "sheesh-mahal",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const dressPaletteItemSchema = z.object({
  name: z.string().min(1),
  hex: z.string().min(1),
});

export const eventSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  date: z.string().min(1),
  time: z.string().optional().default(""),
  endTime: z.string().optional(),
  venue: z.string().optional().default(""),
  mapLink: z.string().optional().default(""),
  dressCode: z.string().optional().default(""),
  description: z.string().optional().default(""),
  hindiName: z.string().optional(),
  featured: z.boolean().optional(),
  accent: z
    .enum(["haldi", "mehendi", "sangeet", "pheras", "reception"])
    .optional(),
  dressPalette: z.array(dressPaletteItemSchema).optional(),
  dressAvoid: z.string().optional(),
});

export const storyMilestoneSchema = z.object({
  id: z.string(),
  year: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  photoUrl: z.string().optional(),
});

export const familySideSchema = z.object({
  parents: z.string().min(1),
  grandparents: z.string().optional().default(""),
  siblings: z.array(z.string()).optional().default([]),
  relatives: z.array(z.string()).optional().default([]),
  note: z.string().optional().default(""),
  photoUrl: z.string().optional(),
});

export const travelItemSchema = z.object({
  id: z.string(),
  icon: z.enum(["airport", "train", "car", "hotel", "parking", "other"]),
  title: z.string().min(1),
  text: z.string().min(1),
});

export const thingsToKnowItemSchema = z.object({
  id: z.string(),
  icon: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
});

export const livestreamSchema = z.object({
  url: z.string().min(1),
  label: z.string().optional().default(""),
  startsAt: z.string().optional().default(""),
});

export const privacySchema = z.object({
  noindex: z.boolean().default(true),
  passcodeHash: z.string().optional(),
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
  shagunEnabled: z.boolean().optional().default(false),
  shagunUpiId: z.string().optional().default(""),
  shagunPayeeName: z.string().optional().default(""),
  shagunNote: z
    .string()
    .optional()
    .default("Your presence is the real gift. Shagun, if you wish, can travel by UPI."),
  photoWallEnabled: z.boolean().optional().default(true),
  celebrationsPhotoUrl: z.string().optional().default(""),
  storyEnabled: z.boolean().optional().default(true),
  eventsEnabled: z.boolean().optional().default(true),
  countdownEnabled: z.boolean().optional().default(true),
  brideNameHi: z.string().optional().default(""),
  groomNameHi: z.string().optional().default(""),
  monogram: z.string().optional().default(""),
  story: z
    .object({
      milestones: z.array(storyMilestoneSchema).default([]),
    })
    .optional()
    .default({ milestones: [] }),
  family: z
    .object({
      groom: familySideSchema.optional(),
      bride: familySideSchema.optional(),
    })
    .optional()
    .default({}),
  travel: z.array(travelItemSchema).optional().default([]),
  thingsToKnow: z.array(thingsToKnowItemSchema).optional().default([]),
  hashtag: z.string().optional().default(""),
  instagramUrl: z.string().optional().default(""),
  rsvpDeadline: z.string().optional().default(""),
  maxGuestsDefault: z.number().int().min(1).max(50).optional().default(10),
  livestream: livestreamSchema.nullable().optional().default(null),
  defaultLanguage: z.enum(["en", "hi"]).optional().default("en"),
  privacy: privacySchema.optional().default({ noindex: true }),
  ogImageUrl: z.string().optional().default(""),
  cardImageUrl: z.string().optional().default(""),
});

export type WeddingData = z.infer<typeof weddingDataSchema>;
export type WeddingEvent = z.infer<typeof eventSchema>;
export type FaqItem = z.infer<typeof faqSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type StoryMilestone = z.infer<typeof storyMilestoneSchema>;
export type FamilySide = z.infer<typeof familySideSchema>;
export type TravelItem = z.infer<typeof travelItemSchema>;
export type ThingsToKnowItem = z.infer<typeof thingsToKnowItemSchema>;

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
  referralCode: z.string().optional().default(""),
  amountPaise: z.number().int().nonnegative().optional().default(0),
  discountPaise: z.number().int().nonnegative().optional().default(0),
  paidAt: z.string().optional().default(""),
  refunded: z.boolean().optional().default(false),
  previousSlugs: z.array(z.string()).optional().default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type WeddingRecord = z.infer<typeof weddingRecordSchema>;

export const MEAL_CHOICES = ["veg", "non_veg", "jain"] as const;
export type MealChoice = (typeof MEAL_CHOICES)[number];

export const rsvpFunctionSchema = z.object({
  eventId: z.string().min(1),
  eventName: z.string().min(1),
  attending: z.boolean(),
  guests: z.number().int().min(1).max(50),
  mealChoice: z.enum(MEAL_CHOICES),
});

export type RsvpFunction = z.infer<typeof rsvpFunctionSchema>;

export const rsvpSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  name: z.string().min(1),
  guests: z.number().int().min(1).max(50),
  phone: z.string().optional().default(""),
  message: z.string().optional().default(""),
  attending: z.boolean().default(true),
  mealChoice: z.enum(MEAL_CHOICES).default("veg"),
  functions: z.array(rsvpFunctionSchema).default([]),
  editTokenHash: z.string().optional().default(""),
  createdAt: z.string(),
});

export type RsvpRecord = z.infer<typeof rsvpSchema>;

export const guestRecordSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  name: z.string().min(1),
  phone: z.string().optional().default(""),
  group: z.string().optional().default(""),
  maxGuests: z.number().int().min(1).max(50).default(10),
  language: z.enum(["en", "hi"]).optional(),
  token: z.string().length(24),
  openedAt: z.string().optional().default(""),
  firstRsvpId: z.string().optional().default(""),
  createdAt: z.string(),
});

export type GuestRecord = z.infer<typeof guestRecordSchema>;

export const analyticsEventSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  type: z.enum([
    "view",
    "open",
    "rsvp",
    "share",
    "music_on",
    "calendar",
    "map",
    "gallery",
    "shagun",
  ]),
  guestId: z.string().optional().default(""),
  sessionId: z.string().min(1),
  device: z.enum(["m", "d", "t"]),
  ref: z.string().optional().default(""),
  createdAt: z.string(),
});

export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;

export const blessingSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  name: z.string().min(1).max(80),
  message: z.string().min(1).max(500),
  sentShagun: z.boolean().optional().default(false),
  amountNote: z.string().max(40).optional().default(""),
  hidden: z.boolean().optional().default(false),
  createdAt: z.string(),
});

export type BlessingRecord = z.infer<typeof blessingSchema>;

export const GUEST_PHOTO_STATUS = ["pending", "approved", "rejected"] as const;
export type GuestPhotoStatus = (typeof GUEST_PHOTO_STATUS)[number];

export const guestPhotoSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  url: z.string().min(1),
  guestName: z.string().min(1).max(80),
  caption: z.string().max(140).optional().default(""),
  width: z.number().int().positive().optional().default(1200),
  height: z.number().int().positive().optional().default(900),
  status: z.enum(GUEST_PHOTO_STATUS),
  createdAt: z.string(),
});

export type GuestPhotoRecord = z.infer<typeof guestPhotoSchema>;

export const FOLLOWUP_STATUSES = [
  "new",
  "contacted",
  "interested",
  "paid",
  "not_interested",
] as const;
export type FollowupStatus = (typeof FOLLOWUP_STATUSES)[number];

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  role: z.enum(["customer", "admin"]).default("customer"),
  referralCode: z.string().optional().default(""),
  referredByUserId: z.string().optional().default(""),
  attributedAt: z.string().optional().default(""),
  upiId: z.string().optional().default(""),
  lastLoginAt: z.string().optional().default(""),
  loginCount: z.number().int().nonnegative().optional().default(0),
  followupStatus: z.enum(FOLLOWUP_STATUSES).optional().default("new"),
  followupNote: z.string().optional().default(""),
  nextFollowupAt: z.string().optional().default(""),
  createdAt: z.string(),
});

export const commissionSchema = z.object({
  id: z.string(),
  referrerUserId: z.string(),
  referredUserId: z.string(),
  weddingId: z.string(),
  paymentId: z.string().optional().default(""),
  amountPaise: z.number().int(),
  phase: z.union([z.literal(1), z.literal(2)]),
  status: z.enum(["pending", "approved", "paid", "reversed"]),
  createdAt: z.string(),
  approvedAt: z.string().optional().default(""),
  paidAt: z.string().optional().default(""),
  payoutId: z.string().optional().default(""),
  reversalReason: z.string().optional().default(""),
});

export type CommissionRecord = z.infer<typeof commissionSchema>;

export const payoutSchema = z.object({
  id: z.string(),
  userId: z.string(),
  upiId: z.string(),
  amountPaise: z.number().int(),
  status: z.enum(["requested", "approved", "paid", "rejected"]),
  adminNote: z.string().optional().default(""),
  createdAt: z.string(),
  processedAt: z.string().optional().default(""),
});

export type PayoutRecord = z.infer<typeof payoutSchema>;

export const paymentLedgerSchema = z.object({
  id: z.string(),
  weddingId: z.string(),
  provider: z.enum(["razorpay", "upi", "manual", "test"]),
  paymentId: z.string(),
  orderId: z.string().optional().default(""),
  amountPaise: z.number().int().optional().default(0),
  status: z.enum(["captured", "refunded", "duplicate"]),
  createdAt: z.string(),
});

export type PaymentLedgerRecord = z.infer<typeof paymentLedgerSchema>;

export const referralClickSchema = z.object({
  id: z.string(),
  code: z.string(),
  path: z.string().optional().default(""),
  createdAt: z.string(),
});

export type ReferralClick = z.infer<typeof referralClickSchema>;

export type UserRecord = z.infer<typeof userSchema>;

export function slugifyCouple(groom: string, bride: string) {
  return `${groom}-${bride}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}
