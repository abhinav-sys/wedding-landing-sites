import { templatePricePaise } from "@/lib/template-catalog-store";
import { randomInt } from "crypto";
import { nanoid } from "nanoid";
import { buildCommission, matureCommissionList, approvedUnlockedPaise } from "@/lib/ledger";
import {
  checkoutAmountPaise,
  commissionPaise,
  describePhase,
  isPlausibleCode,
  isSelfReferral,
  mergeSettings,
  normalizeReferralCode,
  phaseForNextSale,
  pickReferralCode,
  type ReferralSettings,
} from "@/lib/referral";
import {
  type AnalyticsEvent,
  type BlessingRecord,
  type CommissionRecord,
  type GuestPhotoRecord,
  type GuestRecord,
  type PaymentLedgerRecord,
  type PayoutRecord,
  type RsvpRecord,
  type UserRecord,
  type WeddingRecord,
  analyticsEventSchema,
  blessingSchema,
  commissionSchema,
  guestPhotoSchema,
  guestRecordSchema,
  paymentLedgerSchema,
  payoutSchema,
  referralClickSchema,
  rsvpSchema,
  slugifyCouple,
  userSchema,
  weddingDataSchema,
  weddingRecordSchema,
} from "@/lib/schema";
import { DEMO_COUPLE } from "@/lib/demo-data";
import { isReservedSlug } from "@/lib/reserved-slugs";
import { getServiceClient } from "@/lib/supabase/admin";
import type {
  AnalyticsSummary,
  GuestInput,
  MarkPaidOpts,
  PaidResult,
  ReferralDashboard,
  RevenueStats,
  WeddingPatch,
} from "@/lib/store-local";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "abhinav.csrl2020@gmail.com").toLowerCase();

function client() {
  const supabase = getServiceClient();
  if (!supabase) throw new Error("Supabase service role is not configured");
  return supabase;
}

function now() {
  return new Date().toISOString();
}

function generateReferralCode() {
  let out = "";
  for (let i = 0; i < 6; i += 1) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

function fail(error: { message: string } | null, fallback: string) {
  if (error) throw new Error(error.message || fallback);
}

function toUser(row: Record<string, unknown>): UserRecord {
  return userSchema.parse({
    id: row.id,
    email: row.email,
    name: row.name || "",
    phone: row.phone || "",
    role: row.role,
    referralCode: row.referral_code || "",
    referredByUserId: row.referred_by_user_id || "",
    attributedAt: row.attributed_at || "",
    upiId: row.upi_id || "",
    lastLoginAt: row.last_login_at || "",
    loginCount: typeof row.login_count === "number" ? row.login_count : 0,
    followupStatus: row.followup_status || "new",
    followupNote: row.followup_note || "",
    nextFollowupAt: row.next_followup_at || "",
    createdAt: row.created_at,
  });
}

function userToRow(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    referral_code: user.referralCode,
    referred_by_user_id: user.referredByUserId,
    attributed_at: user.attributedAt || null,
    upi_id: user.upiId,
    last_login_at: user.lastLoginAt || null,
    login_count: user.loginCount ?? 0,
    followup_status: user.followupStatus || "new",
    followup_note: user.followupNote || "",
    next_followup_at: user.nextFollowupAt || null,
    created_at: user.createdAt,
  };
}

function toWedding(row: Record<string, unknown>): WeddingRecord {
  return weddingRecordSchema.parse({
    id: row.id,
    userId: row.user_id,
    slug: row.slug,
    templateId: row.template_id,
    data: row.data,
    paymentStatus: row.payment_status,
    published: row.published,
    plan: row.plan,
    utr: row.utr || "",
    razorpayOrderId: row.razorpay_order_id || "",
    razorpayPaymentId: row.razorpay_payment_id || "",
    referralCode: row.referral_code || "",
    amountPaise: row.amount_paise || 0,
    discountPaise: row.discount_paise || 0,
    paidAt: row.paid_at || "",
    refunded: Boolean(row.refunded),
    previousSlugs: Array.isArray(row.previous_slugs) ? row.previous_slugs : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

function weddingToRow(wedding: WeddingRecord) {
  return {
    id: wedding.id,
    user_id: wedding.userId,
    slug: wedding.slug,
    template_id: wedding.templateId,
    data: wedding.data,
    payment_status: wedding.paymentStatus,
    published: wedding.published,
    plan: wedding.plan,
    utr: wedding.utr,
    razorpay_order_id: wedding.razorpayOrderId,
    razorpay_payment_id: wedding.razorpayPaymentId,
    referral_code: wedding.referralCode,
    amount_paise: wedding.amountPaise,
    discount_paise: wedding.discountPaise,
    paid_at: wedding.paidAt || null,
    refunded: wedding.refunded,
    previous_slugs: wedding.previousSlugs || [],
    created_at: wedding.createdAt,
    updated_at: wedding.updatedAt,
  };
}

function toGuest(row: Record<string, unknown>): GuestRecord {
  return guestRecordSchema.parse({
    id: row.id,
    weddingId: row.wedding_id,
    name: row.name,
    phone: row.phone || "",
    group: row.guest_group || "",
    maxGuests: row.max_guests ?? 10,
    language: row.language || undefined,
    token: row.token,
    openedAt: row.opened_at || "",
    firstRsvpId: row.first_rsvp_id || "",
    createdAt: row.created_at,
  });
}

function guestToRow(guest: GuestRecord) {
  return {
    id: guest.id,
    wedding_id: guest.weddingId,
    name: guest.name,
    phone: guest.phone || "",
    guest_group: guest.group || "",
    max_guests: guest.maxGuests,
    language: guest.language || null,
    token: guest.token,
    opened_at: guest.openedAt || null,
    first_rsvp_id: guest.firstRsvpId || "",
    created_at: guest.createdAt,
  };
}

function toAnalytics(row: Record<string, unknown>): AnalyticsEvent {
  return analyticsEventSchema.parse({
    id: row.id,
    weddingId: row.wedding_id,
    type: row.event_type,
    guestId: row.guest_id || "",
    sessionId: row.session_id,
    device: row.device,
    ref: row.ref || "",
    createdAt: row.created_at,
  });
}

function analyticsToRow(event: AnalyticsEvent) {
  return {
    id: event.id,
    wedding_id: event.weddingId,
    event_type: event.type,
    guest_id: event.guestId || "",
    session_id: event.sessionId,
    device: event.device,
    ref: event.ref || "",
    created_at: event.createdAt,
  };
}

function normalizePhone(phone?: string) {
  return (phone || "").replace(/\D+/g, "");
}

function guestKey(name: string, phone?: string) {
  const digits = normalizePhone(phone);
  if (digits) return `p:${digits}`;
  return `n:${name.trim().toLowerCase()}`;
}

function toCommission(row: Record<string, unknown>): CommissionRecord {
  return commissionSchema.parse({
    id: row.id,
    referrerUserId: row.referrer_user_id,
    referredUserId: row.referred_user_id,
    weddingId: row.wedding_id,
    paymentId: row.payment_id || "",
    amountPaise: row.amount_paise,
    phase: row.phase,
    status: row.status,
    createdAt: row.created_at,
    approvedAt: row.approved_at || "",
    paidAt: row.paid_at || "",
    payoutId: row.payout_id || "",
    reversalReason: row.reversal_reason || "",
  });
}

function commissionToRow(row: CommissionRecord) {
  return {
    id: row.id,
    referrer_user_id: row.referrerUserId,
    referred_user_id: row.referredUserId,
    wedding_id: row.weddingId,
    payment_id: row.paymentId,
    amount_paise: row.amountPaise,
    phase: row.phase,
    status: row.status,
    created_at: row.createdAt,
    approved_at: row.approvedAt || null,
    paid_at: row.paidAt || null,
    payout_id: row.payoutId,
    reversal_reason: row.reversalReason,
  };
}

function toPayout(row: Record<string, unknown>): PayoutRecord {
  return payoutSchema.parse({
    id: row.id,
    userId: row.user_id,
    upiId: row.upi_id,
    amountPaise: row.amount_paise,
    status: row.status,
    adminNote: row.admin_note || "",
    createdAt: row.created_at,
    processedAt: row.processed_at || "",
  });
}

function toRsvp(row: Record<string, unknown>): RsvpRecord {
  return rsvpSchema.parse({
    id: String(row.id),
    weddingId: String(row.wedding_id),
    name: String(row.name),
    guests: Number(row.guests),
    phone: String(row.phone || ""),
    message: String(row.message || ""),
    attending: Boolean(row.attending),
    mealChoice: row.meal_choice || "veg",
    functions: Array.isArray(row.functions) ? row.functions : [],
    editTokenHash: String(row.edit_token_hash || ""),
    createdAt: String(row.created_at),
  });
}

async function loadSettings(): Promise<ReferralSettings> {
  const { data, error } = await client()
    .from("app_settings")
    .select("value")
    .eq("key", "referral")
    .maybeSingle();
  fail(error, "Could not load settings");
  return mergeSettings((data?.value || null) as Partial<ReferralSettings> | null);
}

async function writeSettings(settings: ReferralSettings) {
  const { error } = await client()
    .from("app_settings")
    .upsert({ key: "referral", value: settings, updated_at: now() });
  fail(error, "Could not save settings");
}

async function loadUser(id: string) {
  const { data, error } = await client().from("users").select("*").eq("id", id).maybeSingle();
  fail(error, "Could not load user");
  return data ? toUser(data as Record<string, unknown>) : null;
}

async function loadWedding(id: string) {
  const { data, error } = await client().from("weddings").select("*").eq("id", id).maybeSingle();
  fail(error, "Could not load wedding");
  return data ? toWedding(data as Record<string, unknown>) : null;
}

async function commissionsFor(referrerId: string, weddingId: string) {
  const supabase = client();
  const [byReferrer, byWedding] = await Promise.all([
    supabase.from("commissions").select("*").eq("referrer_user_id", referrerId),
    supabase.from("commissions").select("*").eq("wedding_id", weddingId),
  ]);
  fail(byReferrer.error, "Could not load commissions");
  fail(byWedding.error, "Could not load commissions");
  const map = new Map<string, CommissionRecord>();
  for (const row of [...(byReferrer.data || []), ...(byWedding.data || [])]) {
    const commission = toCommission(row as Record<string, unknown>);
    map.set(commission.id, commission);
  }
  return [...map.values()];
}

async function ensureCommission(wedding: WeddingRecord) {
  if (wedding.paymentStatus !== "paid" || wedding.refunded || !wedding.referralCode) return;
  const payer = await loadUser(wedding.userId);
  if (!payer) return;
  const { data: referrerRow, error } = await client()
    .from("users")
    .select("*")
    .eq("referral_code", wedding.referralCode)
    .maybeSingle();
  fail(error, "Could not load referrer");
  const referrer = referrerRow ? toUser(referrerRow as Record<string, unknown>) : null;
  const settings = await loadSettings();
  const existing = await commissionsFor(referrer?.id || "none", wedding.id);
  const commission = buildCommission({
    id: `com_${nanoid(10)}`,
    now: now(),
    settings,
    wedding,
    payer,
    referrer,
    commissions: existing,
  });
  if (!commission) return;
  const { error: insertError } = await client()
    .from("commissions")
    .insert(commissionToRow(commission));
  if (insertError && insertError.code !== "23505") fail(insertError, "Could not save commission");
}

export async function listUsers() {
  const { data, error } = await client().from("users").select("*").order("created_at");
  fail(error, "Could not list users");
  return (data || []).map((row) => toUser(row as Record<string, unknown>));
}

export async function getUserByEmail(email: string) {
  const { data, error } = await client()
    .from("users")
    .select("*")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  fail(error, "Could not load user");
  return data ? toUser(data as Record<string, unknown>) : undefined;
}

export async function getUserById(id: string) {
  return (await loadUser(id)) || undefined;
}

export async function getUserByReferralCode(code: string) {
  const normalized = normalizeReferralCode(code);
  const { data, error } = await client()
    .from("users")
    .select("*")
    .eq("referral_code", normalized)
    .maybeSingle();
  fail(error, "Could not load referrer");
  return data ? toUser(data as Record<string, unknown>) : undefined;
}

export async function upsertUser(email: string, name = "") {
  const stamp = now();
  const existing = await getUserByEmail(email);
  if (existing) {
    if (name && !existing.name) {
      existing.name = name;
    }
    existing.lastLoginAt = stamp;
    existing.loginCount = (existing.loginCount ?? 0) + 1;
    const { error } = await client()
      .from("users")
      .update({
        name: existing.name,
        last_login_at: stamp,
        login_count: existing.loginCount,
      })
      .eq("id", existing.id);
    fail(error, "Could not update user");
    return existing;
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const user = userSchema.parse({
      id: `user_${nanoid(10)}`,
      email: email.toLowerCase(),
      name,
      role: email.toLowerCase() === ADMIN_EMAIL ? "admin" : "customer",
      referralCode: generateReferralCode(),
      lastLoginAt: stamp,
      loginCount: 1,
      followupStatus: "new",
      createdAt: stamp,
    });
    const { error } = await client().from("users").insert(userToRow(user));
    if (!error) return user;
    if (error.code !== "23505") fail(error, "Could not create user");
  }
  throw new Error("Could not allocate a referral code");
}

export async function updateUser(
  id: string,
  patch: Partial<
    Pick<
      UserRecord,
      "name" | "phone" | "upiId" | "followupStatus" | "followupNote" | "nextFollowupAt"
    >
  >,
) {
  const user = await loadUser(id);
  if (!user) return null;
  if (typeof patch.name === "string") user.name = patch.name;
  if (typeof patch.phone === "string") user.phone = patch.phone.trim();
  if (typeof patch.upiId === "string") user.upiId = patch.upiId.trim();
  if (patch.followupStatus) user.followupStatus = patch.followupStatus;
  if (typeof patch.followupNote === "string") user.followupNote = patch.followupNote;
  if (typeof patch.nextFollowupAt === "string") user.nextFollowupAt = patch.nextFollowupAt;
  const { error } = await client()
    .from("users")
    .update({
      name: user.name,
      phone: user.phone,
      upi_id: user.upiId,
      followup_status: user.followupStatus,
      followup_note: user.followupNote,
      next_followup_at: user.nextFollowupAt || null,
    })
    .eq("id", id);
  fail(error, "Could not update user");
  return user;
}

export async function createMagicLink(email: string) {
  const token = nanoid(32);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
  const { error } = await client().from("magic_links").insert({
    token,
    email: email.toLowerCase(),
    expires_at: expiresAt,
  });
  fail(error, "Could not create magic link");
  return { token, expiresAt };
}

export async function consumeMagicLink(token: string) {
  const { data, error } = await client()
    .from("magic_links")
    .select("*")
    .eq("token", token)
    .maybeSingle();
  fail(error, "Could not read magic link");
  if (!data) return null;
  if (new Date(String(data.expires_at)).getTime() < Date.now()) return null;
  await client().from("magic_links").delete().eq("token", token);
  return upsertUser(String(data.email));
}

export async function listWeddings() {
  const { data, error } = await client().from("weddings").select("*").order("updated_at", {
    ascending: false,
  });
  fail(error, "Could not list weddings");
  return (data || []).map((row) => toWedding(row as Record<string, unknown>));
}

export async function listWeddingsForUser(userId: string) {
  const { data, error } = await client().from("weddings").select("*").eq("user_id", userId);
  fail(error, "Could not list weddings");
  return (data || []).map((row) => toWedding(row as Record<string, unknown>));
}

export async function getWeddingById(id: string) {
  return loadWedding(id);
}

export async function getWeddingBySlug(slug: string) {
  const { data, error } = await client().from("weddings").select("*").eq("slug", slug).maybeSingle();
  fail(error, "Could not load wedding");
  return data ? toWedding(data as Record<string, unknown>) : null;
}

export async function getWeddingByPreviousSlug(slug: string) {
  const needle = slug.trim().toLowerCase();
  if (!needle) return null;
  const { data, error } = await client()
    .from("weddings")
    .select("*")
    .contains("previous_slugs", [needle])
    .limit(1)
    .maybeSingle();
  fail(error, "Failed to load wedding by previous slug");
  return data ? toWedding(data as Record<string, unknown>) : null;
}

export async function isSlugAvailable(slug: string, exceptWeddingId?: string) {
  const cleaned = slug.trim().toLowerCase();
  if (!cleaned || cleaned.length < 2 || isReservedSlug(cleaned)) return false;
  const { data, error } = await client().from("weddings").select("id, slug, previous_slugs");
  fail(error, "Failed to check slug");
  return !(data || []).some((row) => {
    if (exceptWeddingId && row.id === exceptWeddingId) return false;
    if (row.slug === cleaned) return true;
    const prev = Array.isArray(row.previous_slugs) ? row.previous_slugs : [];
    return prev.some((value: string) => String(value).toLowerCase() === cleaned);
  });
}

export async function changeSlug(id: string, newSlug: string) {
  const cleaned = newSlug.trim().toLowerCase();
  if (!cleaned || cleaned.length < 2 || isReservedSlug(cleaned)) {
    throw new Error("Slug is reserved or invalid");
  }
  const current = await getWeddingById(id);
  if (!current) return null;
  if (current.slug === cleaned) return current;
  if (!(await isSlugAvailable(cleaned, id))) throw new Error("Slug already taken");
  const previousSlugs = Array.from(
    new Set([...(current.previousSlugs || []), current.slug].filter(Boolean)),
  );
  const next = weddingRecordSchema.parse({
    ...current,
    slug: cleaned,
    previousSlugs,
    updatedAt: now(),
  });
  const { error } = await client().from("weddings").upsert(weddingToRow(next));
  fail(error, "Failed to change slug");
  return next;
}

export async function listGuests(weddingId: string) {
  const { data, error } = await client()
    .from("guests")
    .select("*")
    .eq("wedding_id", weddingId)
    .order("created_at", { ascending: false });
  fail(error, "Failed to list guests");
  return (data || []).map((row) => toGuest(row as Record<string, unknown>));
}

export async function createGuests(weddingId: string, inputs: GuestInput[]) {
  const existing = await listGuests(weddingId);
  const seen = new Set(existing.map((guest) => guestKey(guest.name, guest.phone)));
  const created: GuestRecord[] = [];
  for (const input of inputs) {
    const name = input.name.trim();
    if (!name) continue;
    const key = guestKey(name, input.phone);
    if (seen.has(key)) continue;
    seen.add(key);
    const guest = guestRecordSchema.parse({
      id: `guest_${nanoid(10)}`,
      weddingId,
      name,
      phone: input.phone || "",
      group: input.group || "",
      maxGuests: input.maxGuests ?? 10,
      language: input.language,
      token: nanoid(24),
      createdAt: now(),
    });
    const { error } = await client().from("guests").insert(guestToRow(guest));
    fail(error, "Failed to create guest");
    created.push(guest);
  }
  return created;
}

export async function updateGuest(
  id: string,
  patch: Partial<
    Pick<GuestRecord, "name" | "phone" | "group" | "maxGuests" | "language" | "firstRsvpId">
  >,
) {
  const { data, error } = await client().from("guests").select("*").eq("id", id).maybeSingle();
  fail(error, "Failed to load guest");
  if (!data) return null;
  const current = toGuest(data as Record<string, unknown>);
  const next = guestRecordSchema.parse({
    ...current,
    ...patch,
    name: patch.name?.trim() || current.name,
  });
  const { error: writeError } = await client().from("guests").upsert(guestToRow(next));
  fail(writeError, "Failed to update guest");
  return next;
}

export async function deleteGuest(id: string) {
  const { error, count } = await client()
    .from("guests")
    .delete({ count: "exact" })
    .eq("id", id);
  fail(error, "Failed to delete guest");
  return (count || 0) > 0;
}

export async function getGuestByToken(slugOrWeddingId: string, token: string) {
  const { data: direct, error: directErr } = await client()
    .from("guests")
    .select("*")
    .eq("wedding_id", slugOrWeddingId)
    .eq("token", token)
    .maybeSingle();
  fail(directErr, "Failed to load guest");
  if (direct) return toGuest(direct as Record<string, unknown>);

  // Fallback when caller passed a wedding slug instead of wedding_id.
  const bySlug = await getWeddingBySlug(slugOrWeddingId);
  if (!bySlug) return null;
  const { data, error } = await client()
    .from("guests")
    .select("*")
    .eq("wedding_id", bySlug.id)
    .eq("token", token)
    .maybeSingle();
  fail(error, "Failed to load guest");
  return data ? toGuest(data as Record<string, unknown>) : null;
}

export async function markGuestOpened(id: string) {
  const { data, error } = await client().from("guests").select("*").eq("id", id).maybeSingle();
  fail(error, "Failed to load guest");
  if (!data) return null;
  const current = toGuest(data as Record<string, unknown>);
  if (current.openedAt) return current;
  const next = guestRecordSchema.parse({ ...current, openedAt: now() });
  const { error: writeError } = await client().from("guests").upsert(guestToRow(next));
  fail(writeError, "Failed to mark guest opened");
  return next;
}

export async function recordAnalytics(event: {
  weddingId: string;
  type: AnalyticsEvent["type"];
  sessionId: string;
  device: AnalyticsEvent["device"];
  guestId?: string;
  ref?: string;
  id?: string;
  createdAt?: string;
}) {
  try {
    const row = analyticsEventSchema.parse({
      id: event.id || `ae_${nanoid(10)}`,
      weddingId: event.weddingId,
      type: event.type,
      guestId: event.guestId || "",
      sessionId: event.sessionId,
      device: event.device,
      ref: event.ref || "",
      createdAt: event.createdAt || now(),
    });
    const { error } = await client().from("analytics_events").insert(analyticsToRow(row));
    if (error) return null;
    return row;
  } catch {
    return null;
  }
}

export async function analyticsSummary(
  weddingId: string,
  sinceIso: string,
): Promise<AnalyticsSummary> {
  const since = sinceIso || "1970-01-01T00:00:00.000Z";
  const { data, error } = await client()
    .from("analytics_events")
    .select("*")
    .eq("wedding_id", weddingId)
    .gte("created_at", since);
  fail(error, "Failed to load analytics");
  const rows = (data || []).map((row) => toAnalytics(row as Record<string, unknown>));
  const sessions = new Set(rows.map((event) => event.sessionId));
  const byDayMap = new Map<string, { views: number; opens: number; rsvps: number }>();
  const byDevice = { m: 0, d: 0, t: 0 };
  for (const event of rows) {
    byDevice[event.device] += 1;
    const day = event.createdAt.slice(0, 10);
    const bucket = byDayMap.get(day) || { views: 0, opens: 0, rsvps: 0 };
    if (event.type === "view") bucket.views += 1;
    if (event.type === "open") bucket.opens += 1;
    if (event.type === "rsvp") bucket.rsvps += 1;
    byDayMap.set(day, bucket);
  }
  const { data: guests, error: guestError } = await client()
    .from("guests")
    .select("opened_at")
    .eq("wedding_id", weddingId);
  fail(guestError, "Failed to load guests for analytics");
  return {
    views: rows.filter((event) => event.type === "view").length,
    uniqueVisitors: sessions.size,
    opens: rows.filter((event) => event.type === "open").length,
    rsvps: rows.filter((event) => event.type === "rsvp").length,
    byDay: Array.from(byDayMap.entries())
      .map(([day, counts]) => ({ day, ...counts }))
      .sort((a, b) => a.day.localeCompare(b.day)),
    byDevice,
    byGuestOpened: (guests || []).filter((guest) => Boolean(guest.opened_at)).length,
  };
}

export async function createWedding(input: {
  userId: string;
  templateId: WeddingRecord["templateId"];
  data?: Partial<WeddingRecord["data"]>;
  slug?: string;
}) {
  const data = weddingDataSchema.parse({ ...DEMO_COUPLE, ...input.data });
  let slug =
    input.slug || slugifyCouple(data.groomName, data.brideName) || `wedding-${nanoid(6)}`;
  const base = slug;
  let i = 1;
  while (await getWeddingBySlug(slug)) slug = `${base}-${i++}`;
  const wedding = weddingRecordSchema.parse({
    id: `wedding_${nanoid(10)}`,
    userId: input.userId,
    slug,
    templateId: input.templateId,
    data,
    paymentStatus: "unpaid",
    published: false,
    plan: "standard",
    createdAt: now(),
    updatedAt: now(),
  });
  const { error } = await client().from("weddings").insert(weddingToRow(wedding));
  fail(error, "Could not create wedding");
  return wedding;
}

export async function updateWedding(id: string, patch: WeddingPatch) {
  const current = await loadWedding(id);
  if (!current) return null;
  if (patch.slug && patch.slug !== current.slug) {
    const taken = await getWeddingBySlug(patch.slug);
    if (taken && taken.id !== id) throw new Error("Slug already taken");
  }
  const next = weddingRecordSchema.parse({
    ...current,
    slug: patch.slug ?? current.slug,
    templateId: patch.templateId ?? current.templateId,
    data: patch.data ? weddingDataSchema.parse({ ...current.data, ...patch.data }) : current.data,
    paymentStatus: patch.paymentStatus ?? current.paymentStatus,
    published: patch.published ?? current.published,
    plan: patch.plan ?? current.plan,
    utr: patch.utr ?? current.utr,
    razorpayOrderId: patch.razorpayOrderId ?? current.razorpayOrderId,
    razorpayPaymentId: patch.razorpayPaymentId ?? current.razorpayPaymentId,
    referralCode: patch.referralCode ?? current.referralCode,
    amountPaise: patch.amountPaise ?? current.amountPaise,
    discountPaise: patch.discountPaise ?? current.discountPaise,
    paidAt: patch.paidAt ?? current.paidAt,
    refunded: patch.refunded ?? current.refunded,
    updatedAt: now(),
  });
  const { error } = await client().from("weddings").update(weddingToRow(next)).eq("id", id);
  fail(error, "Could not update wedding");
  return next;
}

export async function markPaid(id: string, opts: MarkPaidOpts): Promise<PaidResult | null> {
  const current = await loadWedding(id);
  if (!current) return null;
  const paymentId = (opts.paymentId || "").trim();
  if (paymentId) {
    const { data: existing } = await client()
      .from("payments")
      .select("id")
      .eq("payment_id", paymentId)
      .maybeSingle();
    if (existing) {
      if (!current.refunded) await ensureCommission(current);
      return { wedding: current, fresh: false };
    }
  }
  if (current.paymentStatus === "paid" && !current.refunded) {
    await ensureCommission(current);
    return { wedding: current, fresh: false };
  }
  const settings = await loadSettings();
  const stamp = now();
  const amountPaise = opts.amountPaise || current.amountPaise || (await templatePricePaise(current.templateId)) || settings.sitePricePaise;
  const storedPaymentId = paymentId || `${opts.method}_${nanoid(10)}`;
  const updated = weddingRecordSchema.parse({
    ...current,
    paymentStatus: "paid",
    published: true,
    refunded: false,
    paidAt: stamp,
    amountPaise,
    utr: opts.utr ?? current.utr,
    razorpayOrderId: opts.orderId || current.razorpayOrderId,
    razorpayPaymentId: storedPaymentId,
    updatedAt: stamp,
  });
  const { data: written, error } = await client()
    .from("weddings")
    .update(weddingToRow(updated))
    .eq("id", id)
    .or("payment_status.neq.paid,refunded.eq.true")
    .select("*")
    .maybeSingle();
  fail(error, "Could not mark wedding paid");
  if (!written) {
    await ensureCommission(current);
    return { wedding: current, fresh: false };
  }
  const row = toWedding(written as Record<string, unknown>);
  const { error: payError } = await client().from("payments").insert({
    id: `pay_${nanoid(10)}`,
    wedding_id: id,
    provider: opts.method,
    payment_id: storedPaymentId,
    order_id: opts.orderId || "",
    amount_paise: amountPaise,
    status: "captured",
    created_at: stamp,
  });
  if (payError && payError.code !== "23505") fail(payError, "Could not record payment");
  await ensureCommission(row);
  return { wedding: row, fresh: true };
}

export async function submitUtr(id: string, utr: string) {
  const clean = utr.trim();
  if (clean.length < 6 || clean.length > 40) {
    throw new Error("Enter the UTR from your UPI app (6–40 characters).");
  }
  return updateWedding(id, { paymentStatus: "upi_pending", utr: clean });
}

export async function refundWedding(id: string, reason = "refund") {
  const current = await loadWedding(id);
  if (!current) return null;
  const updated = await updateWedding(id, { refunded: true, published: false });
  await client()
    .from("payments")
    .update({ status: "refunded" })
    .eq("wedding_id", id)
    .eq("status", "captured");
  await client()
    .from("commissions")
    .update({ status: "reversed", reversal_reason: reason })
    .eq("wedding_id", id)
    .neq("status", "reversed");
  return updated;
}

export async function listRsvps(weddingId: string) {
  const { data, error } = await client()
    .from("rsvps")
    .select("*")
    .eq("wedding_id", weddingId)
    .order("created_at");
  fail(error, "Could not list RSVPs");
  return (data || []).map((row) => toRsvp(row as Record<string, unknown>));
}

export async function getGuestById(id: string) {
  const { data, error } = await client().from("guests").select("*").eq("id", id).maybeSingle();
  fail(error, "Could not load guest");
  return data ? toGuest(data as Record<string, unknown>) : null;
}

export async function findRsvpByEditTokenHash(weddingId: string, tokenHash: string) {
  if (!tokenHash) return null;
  const { data, error } = await client()
    .from("rsvps")
    .select("*")
    .eq("wedding_id", weddingId)
    .eq("edit_token_hash", tokenHash)
    .maybeSingle();
  fail(error, "Could not load RSVP");
  return data ? toRsvp(data as Record<string, unknown>) : null;
}

export async function updateRsvp(
  id: string,
  input: {
    name: string;
    guests: number;
    phone?: string;
    message?: string;
    attending?: boolean;
    mealChoice?: RsvpRecord["mealChoice"];
    functions?: RsvpRecord["functions"];
    editTokenHash?: string;
  },
) {
  const { data, error } = await client()
    .from("rsvps")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  fail(error, "Could not load RSVP");
  if (!data) return null;
  const prev = toRsvp(data as Record<string, unknown>);
  const next = rsvpSchema.parse({
    ...prev,
    name: input.name.trim(),
    guests: input.guests,
    phone: input.phone || "",
    message: input.message || "",
    attending: input.attending ?? true,
    mealChoice: input.mealChoice ?? "veg",
    functions: input.functions ?? [],
    editTokenHash: input.editTokenHash ?? prev.editTokenHash,
  });
  const { error: upErr } = await client()
    .from("rsvps")
    .update({
      name: next.name,
      guests: next.guests,
      phone: next.phone,
      message: next.message,
      attending: next.attending,
      meal_choice: next.mealChoice,
      functions: next.functions,
      edit_token_hash: next.editTokenHash,
    })
    .eq("id", id);
  fail(upErr, "Could not update RSVP");
  return next;
}

export async function createRsvp(input: {
  weddingId: string;
  name: string;
  guests: number;
  phone?: string;
  message?: string;
  attending?: boolean;
  mealChoice?: RsvpRecord["mealChoice"];
  functions?: RsvpRecord["functions"];
  editTokenHash?: string;
  guestId?: string;
}) {
  const rsvp = rsvpSchema.parse({
    id: `rsvp_${nanoid(10)}`,
    weddingId: input.weddingId,
    name: input.name.trim(),
    guests: input.guests,
    phone: input.phone || "",
    message: input.message || "",
    attending: input.attending ?? true,
    mealChoice: input.mealChoice ?? "veg",
    functions: input.functions ?? [],
    editTokenHash: input.editTokenHash || "",
    createdAt: now(),
  });
  const { error } = await client().from("rsvps").insert({
    id: rsvp.id,
    wedding_id: rsvp.weddingId,
    name: rsvp.name,
    guests: rsvp.guests,
    phone: rsvp.phone,
    message: rsvp.message,
    attending: rsvp.attending,
    meal_choice: rsvp.mealChoice,
    functions: rsvp.functions,
    edit_token_hash: rsvp.editTokenHash,
    created_at: rsvp.createdAt,
  });
  fail(error, "Could not save RSVP");
  if (input.guestId) {
    const { data: guestRow } = await client()
      .from("guests")
      .select("first_rsvp_id")
      .eq("id", input.guestId)
      .maybeSingle();
    if (guestRow && !guestRow.first_rsvp_id) {
      await client().from("guests").update({ first_rsvp_id: rsvp.id }).eq("id", input.guestId);
    }
  }
  return rsvp;
}

export async function recordReferralClick(code: string, pathName = "/") {
  const normalized = normalizeReferralCode(code);
  if (!isPlausibleCode(normalized)) return null;
  const referrer = await getUserByReferralCode(normalized);
  if (!referrer) return null;
  const click = referralClickSchema.parse({
    id: `clk_${nanoid(10)}`,
    code: normalized,
    path: pathName.slice(0, 180),
    createdAt: now(),
  });
  const { error } = await client().from("referral_clicks").insert({
    id: click.id,
    code: click.code,
    path: click.path,
    created_at: click.createdAt,
  });
  fail(error, "Could not record click");
  return click;
}

export async function attributeReferral(userId: string, rawCode: string | null | undefined) {
  const user = await loadUser(userId);
  if (!user) return { ok: false as const, reason: "missing_user" };
  if (user.referredByUserId) return { ok: false as const, reason: "already_attributed" };
  const code = normalizeReferralCode(rawCode);
  if (!isPlausibleCode(code)) return { ok: false as const, reason: "invalid_code" };
  const referrer = await getUserByReferralCode(code);
  if (!referrer) return { ok: false as const, reason: "unknown_code" };
  if (
    isSelfReferral({
      payerUserId: user.id,
      payerEmail: user.email,
      referrerUserId: referrer.id,
      referrerEmail: referrer.email,
    })
  ) {
    return { ok: false as const, reason: "self" };
  }
  const { error } = await client()
    .from("users")
    .update({ referred_by_user_id: referrer.id, attributed_at: now() })
    .eq("id", user.id)
    .eq("referred_by_user_id", "");
  fail(error, "Could not attribute referral");
  return { ok: true as const };
}

export async function assignWeddingReferral(input: {
  weddingId: string;
  payerUserId: string;
  explicitCode?: string | null;
  cookieCode?: string | null;
}) {
  const wedding = await loadWedding(input.weddingId);
  const payer = await loadUser(input.payerUserId);
  if (!wedding || !payer) return null;
  const saved = payer.referredByUserId ? await loadUser(payer.referredByUserId) : null;
  const codes = [input.explicitCode, saved?.referralCode, input.cookieCode]
    .map((value) => normalizeReferralCode(value))
    .filter(isPlausibleCode);
  const { data: rows, error } = codes.length
    ? await client().from("users").select("*").in("referral_code", codes)
    : { data: [], error: null };
  fail(error, "Could not resolve referral code");
  const referrers = (rows || []).map((row) => toUser(row as Record<string, unknown>));
  const picked = pickReferralCode({
    explicitCode: input.explicitCode,
    savedCode: saved?.referralCode,
    cookieCode: input.cookieCode,
    payerUserId: payer.id,
    payerEmail: payer.email,
    findReferrer: (code) => referrers.find((row) => row.referralCode === code) || null,
  });
  const loaded = await loadSettings();
  // Price is per template (templates table); fall back to the global site price.
  const basePaise = (await templatePricePaise(wedding.templateId)) ?? loaded.sitePricePaise;
  const settings = { ...loaded, sitePricePaise: basePaise };
  const amountPaise = checkoutAmountPaise(settings, Boolean(picked));
  const discountPaise = settings.sitePricePaise - amountPaise;
  const next = await updateWedding(wedding.id, {
    referralCode: picked?.code || "",
    amountPaise,
    discountPaise,
  });
  return {
    code: next?.referralCode || "",
    amountPaise,
    discountPaise,
    referrerId: picked?.referrerId || "",
  };
}

export async function getReferralSettings() {
  return loadSettings();
}

export async function saveReferralSettings(patch: Partial<ReferralSettings>) {
  const settings = mergeSettings({ ...(await loadSettings()), ...patch });
  await writeSettings(settings);
  return settings;
}

export async function matureCommissions() {
  const settings = await loadSettings();
  const { data, error } = await client()
    .from("commissions")
    .select("*")
    .in("status", ["pending", "approved"]);
  fail(error, "Could not load commissions");
  const commissions = (data || []).map((row) => toCommission(row as Record<string, unknown>));
  const weddingIds = [...new Set(commissions.map((row) => row.weddingId))];
  const { data: weddingRows, error: weddingError } = weddingIds.length
    ? await client().from("weddings").select("id,refunded").in("id", weddingIds)
    : { data: [], error: null };
  fail(weddingError, "Could not load weddings");
  const weddings = (weddingRows || []).map((row) => ({
    id: String(row.id),
    refunded: Boolean(row.refunded),
  }));
  const matured = matureCommissionList({
    commissions,
    weddings,
    settings,
    nowIso: now(),
    nowMs: Date.now(),
  });
  if (matured.changed) {
    for (const row of matured.commissions) {
      const before = commissions.find((item) => item.id === row.id);
      if (!before || before.status === row.status) continue;
      await client()
        .from("commissions")
        .update({
          status: row.status,
          approved_at: row.approvedAt || null,
          reversal_reason: row.reversalReason,
        })
        .eq("id", row.id);
    }
  }
  return matured.commissions;
}

export async function referralDashboard(userId: string): Promise<ReferralDashboard | null> {
  await matureCommissions();
  const user = await loadUser(userId);
  if (!user) return null;
  const settings = await loadSettings();
  const supabase = client();
  const [commissionsRes, clicksRes, signupsRes, payoutsRes] = await Promise.all([
    supabase.from("commissions").select("*").eq("referrer_user_id", userId),
    supabase.from("referral_clicks").select("id", { count: "exact", head: true }).eq("code", user.referralCode),
    supabase.from("users").select("id", { count: "exact", head: true }).eq("referred_by_user_id", userId),
    supabase.from("payouts").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);
  fail(commissionsRes.error, "Could not load ledger");
  const mine = (commissionsRes.data || []).map((row) => toCommission(row as Record<string, unknown>));
  const active = mine.filter((row) => row.status !== "reversed");
  const sum = (status: CommissionRecord["status"]) =>
    mine.filter((row) => row.status === status).reduce((total, row) => total + row.amountPaise, 0);
  const nextPhase = phaseForNextSale(active.length, settings);
  return {
    code: user.referralCode,
    clicks: clicksRes.count || 0,
    signups: signupsRes.count || 0,
    paidSales: active.length,
    pendingPaise: sum("pending"),
    approvedPaise: sum("approved"),
    paidOutPaise: sum("paid"),
    nextPhase,
    nextAmountPaise: commissionPaise(nextPhase, settings),
    phaseDescription: describePhase(settings),
    upiId: user.upiId,
    ledger: mine.slice().reverse(),
    payouts: (payoutsRes.data || []).map((row) => toPayout(row as Record<string, unknown>)),
    settings,
  };
}

export async function requestPayout(userId: string, upiId: string) {
  const upi = upiId.trim();
  if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
    throw new Error("Enter a UPI ID like name@okbank");
  }
  await matureCommissions();
  const user = await loadUser(userId);
  if (!user) throw new Error("User not found");
  const { data: openRows, error: openError } = await client()
    .from("payouts")
    .select("id,status")
    .eq("user_id", userId)
    .in("status", ["requested", "approved"]);
  fail(openError, "Could not check payouts");
  if (openRows && openRows.length) throw new Error("You already have a payout waiting for Abhinav.");
  const { data: commissionRows, error } = await client()
    .from("commissions")
    .select("*")
    .eq("referrer_user_id", userId);
  fail(error, "Could not load earnings");
  const commissions = (commissionRows || []).map((row) => toCommission(row as Record<string, unknown>));
  const amount = approvedUnlockedPaise(commissions, userId);
  if (amount <= 0) {
    throw new Error("Nothing to withdraw yet. Earnings unlock 7 days after each sale.");
  }
  const payout = {
    id: `po_${nanoid(10)}`,
    user_id: userId,
    upi_id: upi,
    amount_paise: amount,
    status: "requested",
    admin_note: "",
    created_at: now(),
    processed_at: null,
  };
  const { error: insertError } = await client().from("payouts").insert(payout);
  fail(insertError, "Could not request payout");
  const ids = commissions
    .filter((row) => row.status === "approved" && !row.payoutId)
    .map((row) => row.id);
  if (ids.length) {
    await client().from("commissions").update({ payout_id: payout.id }).in("id", ids);
  }
  await client().from("users").update({ upi_id: upi }).eq("id", userId);
  return toPayout(payout);
}

export async function listPayouts() {
  await matureCommissions();
  const { data, error } = await client()
    .from("payouts")
    .select("*")
    .order("created_at", { ascending: false });
  fail(error, "Could not list payouts");
  return (data || []).map((row) => toPayout(row as Record<string, unknown>));
}

export async function setPayoutStatus(
  id: string,
  status: "approved" | "paid" | "rejected",
  adminNote = "",
) {
  const { data, error } = await client().from("payouts").select("*").eq("id", id).maybeSingle();
  fail(error, "Could not load payout");
  if (!data) return null;
  const payout = toPayout(data as Record<string, unknown>);
  const processedAt = now();
  if (status === "rejected") {
    await client()
      .from("commissions")
      .update({ payout_id: "" })
      .eq("payout_id", id)
      .eq("status", "approved");
  } else if (status === "paid") {
    await client()
      .from("commissions")
      .update({ status: "paid", paid_at: processedAt })
      .eq("payout_id", id)
      .neq("status", "reversed");
  }
  const { error: updateError } = await client()
    .from("payouts")
    .update({
      status,
      admin_note: adminNote || payout.adminNote,
      processed_at: processedAt,
    })
    .eq("id", id);
  fail(updateError, "Could not update payout");
  return { ...payout, status, adminNote: adminNote || payout.adminNote, processedAt };
}

export async function adminRevenue(): Promise<RevenueStats> {
  await matureCommissions();
  const [users, weddings, commissions] = await Promise.all([
    listUsers(),
    listWeddings(),
    client().from("commissions").select("status,amount_paise"),
  ]);
  fail(commissions.error, "Could not load commissions");
  const settings = await loadSettings();
  const paidWeddings = weddings.filter((wedding) => wedding.paymentStatus === "paid" && !wedding.refunded);
  const rows = commissions.data || [];
  const sumStatus = (status: string) =>
    rows
      .filter((row) => row.status === status)
      .reduce((total, row) => total + Number(row.amount_paise || 0), 0);
  return {
    users: users.length,
    weddings: weddings.length,
    paid: paidWeddings.length,
    upiPending: weddings.filter((wedding) => wedding.paymentStatus === "upi_pending").length,
    published: weddings.filter((wedding) => wedding.published).length,
    refunded: weddings.filter((wedding) => wedding.refunded).length,
    grossPaise: paidWeddings.reduce(
      (total, wedding) => total + (wedding.amountPaise || settings.sitePricePaise),
      0,
    ),
    pendingCommissionPaise: sumStatus("pending"),
    approvedCommissionPaise: sumStatus("approved"),
    paidCommissionPaise: sumStatus("paid"),
    reversedCommissionPaise: sumStatus("reversed"),
  };
}

export async function listCommissions() {
  await matureCommissions();
  const { data, error } = await client()
    .from("commissions")
    .select("*")
    .order("created_at", { ascending: false });
  fail(error, "Could not list commissions");
  return (data || []).map((row) => toCommission(row as Record<string, unknown>));
}

export async function listPayments(): Promise<PaymentLedgerRecord[]> {
  const { data, error } = await client()
    .from("payments")
    .select("*")
    .order("created_at", { ascending: false });
  fail(error, "Could not list payments");
  return (data || []).map((row) =>
    paymentLedgerSchema.parse({
      id: row.id,
      weddingId: row.wedding_id,
      provider: row.provider,
      paymentId: row.payment_id,
      orderId: row.order_id || "",
      amountPaise: row.amount_paise || 0,
      status: row.status,
      createdAt: row.created_at,
    }),
  );
}

function toBlessing(row: Record<string, unknown>): BlessingRecord {
  return blessingSchema.parse({
    id: row.id,
    weddingId: row.wedding_id,
    name: row.name,
    message: row.message,
    sentShagun: Boolean(row.sent_shagun),
    amountNote: row.amount_note || "",
    hidden: Boolean(row.hidden),
    createdAt: row.created_at,
  });
}

function toGuestPhoto(row: Record<string, unknown>): GuestPhotoRecord {
  return guestPhotoSchema.parse({
    id: row.id,
    weddingId: row.wedding_id,
    url: row.url,
    guestName: row.guest_name,
    caption: row.caption || "",
    width: row.width || 1200,
    height: row.height || 900,
    status: row.status,
    createdAt: row.created_at,
  });
}

export async function listBlessings(weddingId: string, publicOnly = false) {
  let query = client().from("blessings").select("*").eq("wedding_id", weddingId);
  if (publicOnly) query = query.eq("hidden", false);
  const { data, error } = await query.order("created_at", { ascending: false });
  fail(error, "Could not list blessings");
  return (data || []).map((row) => toBlessing(row as Record<string, unknown>));
}

export async function createBlessing(input: {
  weddingId: string;
  name: string;
  message: string;
  sentShagun?: boolean;
  amountNote?: string;
}) {
  const blessing = blessingSchema.parse({
    id: `bless_${nanoid(10)}`,
    weddingId: input.weddingId,
    name: input.name.trim(),
    message: input.message.trim(),
    sentShagun: Boolean(input.sentShagun),
    amountNote: (input.amountNote || "").trim().slice(0, 40),
    hidden: false,
    createdAt: now(),
  });
  const { error } = await client().from("blessings").insert({
    id: blessing.id,
    wedding_id: blessing.weddingId,
    name: blessing.name,
    message: blessing.message,
    sent_shagun: blessing.sentShagun,
    amount_note: blessing.amountNote,
    hidden: blessing.hidden,
    created_at: blessing.createdAt,
  });
  fail(error, "Could not save blessing");
  return blessing;
}

export async function setBlessingHidden(id: string, hidden: boolean) {
  const { data, error } = await client()
    .from("blessings")
    .update({ hidden })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  fail(error, "Could not update blessing");
  return data ? toBlessing(data as Record<string, unknown>) : null;
}

export async function listGuestPhotos(weddingId: string, publicOnly = false) {
  let query = client().from("guest_photos").select("*").eq("wedding_id", weddingId);
  if (publicOnly) query = query.eq("status", "approved");
  const { data, error } = await query.order("created_at", { ascending: false });
  fail(error, "Could not list guest photos");
  return (data || []).map((row) => toGuestPhoto(row as Record<string, unknown>));
}

export async function createGuestPhoto(input: {
  weddingId: string;
  url: string;
  guestName: string;
  caption?: string;
  width?: number;
  height?: number;
}) {
  const photo = guestPhotoSchema.parse({
    id: `gphoto_${nanoid(10)}`,
    weddingId: input.weddingId,
    url: input.url,
    guestName: input.guestName.trim(),
    caption: (input.caption || "").trim().slice(0, 140),
    width: input.width || 1200,
    height: input.height || 900,
    status: "pending",
    createdAt: now(),
  });
  const { error } = await client().from("guest_photos").insert({
    id: photo.id,
    wedding_id: photo.weddingId,
    url: photo.url,
    guest_name: photo.guestName,
    caption: photo.caption,
    width: photo.width,
    height: photo.height,
    status: photo.status,
    created_at: photo.createdAt,
  });
  fail(error, "Could not save guest photo");
  return photo;
}

export async function setGuestPhotoStatus(id: string, status: GuestPhotoRecord["status"]) {
  const { data, error } = await client()
    .from("guest_photos")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  fail(error, "Could not update guest photo");
  return data ? toGuestPhoto(data as Record<string, unknown>) : null;
}

export async function resetSeed() {
  throw new Error("resetSeed is only available on the local JSON store");
}
