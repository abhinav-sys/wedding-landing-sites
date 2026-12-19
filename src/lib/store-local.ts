import { templatePricePaise } from "@/lib/template-catalog-store";
import { randomInt } from "crypto";
import { promises as fs } from "fs";
import path from "path";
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
  type PaymentStatus,
  type PayoutRecord,
  type ReferralClick,
  type RsvpRecord,
  type TemplateId,
  type UserRecord,
  type WeddingData,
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

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function dataDir() {
  return process.env.KALASH_DATA_DIR
    ? path.resolve(process.env.KALASH_DATA_DIR)
    : path.join(process.cwd(), ".data");
}

function dbFile() {
  return path.join(dataDir(), "db.json");
}

type DbShape = {
  users: UserRecord[];
  weddings: WeddingRecord[];
  rsvps: RsvpRecord[];
  blessings: BlessingRecord[];
  guestPhotos: GuestPhotoRecord[];
  guests: GuestRecord[];
  analyticsEvents: AnalyticsEvent[];
  magicLinks: { token: string; email: string; expiresAt: string }[];
  clicks: ReferralClick[];
  commissions: CommissionRecord[];
  payouts: PayoutRecord[];
  payments: PaymentLedgerRecord[];
  settings: ReferralSettings;
};

export type AnalyticsSummary = {
  views: number;
  uniqueVisitors: number;
  opens: number;
  rsvps: number;
  byDay: { day: string; views: number; opens: number; rsvps: number }[];
  byDevice: { m: number; d: number; t: number };
  byGuestOpened: number;
};

export type GuestInput = {
  name: string;
  phone?: string;
  group?: string;
  maxGuests?: number;
  language?: "en" | "hi";
};

export type MarkPaidOpts = {
  method: "razorpay" | "upi" | "manual" | "test";
  paymentId?: string;
  orderId?: string;
  utr?: string;
  amountPaise?: number;
};

export type PaidResult = { wedding: WeddingRecord; fresh: boolean };

export type WeddingPatch = Partial<
  Pick<
    WeddingRecord,
    | "templateId"
    | "data"
    | "slug"
    | "paymentStatus"
    | "published"
    | "plan"
    | "utr"
    | "razorpayOrderId"
    | "razorpayPaymentId"
    | "referralCode"
    | "amountPaise"
    | "discountPaise"
    | "paidAt"
    | "refunded"
  >
>;

export type ReferralDashboard = {
  code: string;
  clicks: number;
  signups: number;
  paidSales: number;
  pendingPaise: number;
  approvedPaise: number;
  paidOutPaise: number;
  nextPhase: 1 | 2;
  nextAmountPaise: number;
  phaseDescription: string;
  upiId: string;
  ledger: CommissionRecord[];
  payouts: PayoutRecord[];
  settings: ReferralSettings;
};

export type RevenueStats = {
  users: number;
  weddings: number;
  paid: number;
  upiPending: number;
  published: number;
  refunded: number;
  grossPaise: number;
  pendingCommissionPaise: number;
  approvedCommissionPaise: number;
  paidCommissionPaise: number;
  reversedCommissionPaise: number;
};

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "abhinav.csrl2020@gmail.com"
).toLowerCase();

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function now() {
  return new Date().toISOString();
}

export function generateReferralCode() {
  let out = "";
  for (let i = 0; i < 6; i += 1) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

function freshCode(used: Set<string>) {
  let code = generateReferralCode();
  while (used.has(code)) code = generateReferralCode();
  used.add(code);
  return code;
}

function hydrate(raw: Partial<DbShape>): { db: DbShape; dirty: boolean } {
  let dirty = false;
  if (
    !raw.clicks ||
    !raw.commissions ||
    !raw.payouts ||
    !raw.payments ||
    !raw.settings ||
    !raw.blessings ||
    !raw.guestPhotos ||
    !raw.guests ||
    !raw.analyticsEvents
  ) {
    dirty = true;
  }
  const db: DbShape = {
    users: (raw.users || []).map((user) => userSchema.parse(user)),
    weddings: (raw.weddings || []).map((wedding) => weddingRecordSchema.parse(wedding)),
    rsvps: raw.rsvps || [],
    blessings: (raw.blessings || []).map((row) => blessingSchema.parse(row)),
    guestPhotos: (raw.guestPhotos || []).map((row) => guestPhotoSchema.parse(row)),
    guests: (raw.guests || []).map((row) => guestRecordSchema.parse(row)),
    analyticsEvents: (raw.analyticsEvents || []).map((row) => analyticsEventSchema.parse(row)),
    magicLinks: raw.magicLinks || [],
    clicks: (raw.clicks || []).map((click) => referralClickSchema.parse(click)),
    commissions: (raw.commissions || []).map((row) => commissionSchema.parse(row)),
    payouts: (raw.payouts || []).map((row) => payoutSchema.parse(row)),
    payments: (raw.payments || []).map((row) => paymentLedgerSchema.parse(row)),
    settings: mergeSettings(raw.settings),
  };
  const used = new Set<string>();
  db.users = db.users.map((user) => {
    if (user.referralCode && !used.has(user.referralCode)) {
      used.add(user.referralCode);
      return user;
    }
    dirty = true;
    return { ...user, referralCode: freshCode(used) };
  });
  return { db, dirty };
}

async function readDb(): Promise<DbShape> {
  await fs.mkdir(dataDir(), { recursive: true });
  try {
    const raw = JSON.parse(await fs.readFile(dbFile(), "utf8")) as Partial<DbShape>;
    const { db, dirty } = hydrate(raw);
    if (dirty) await saveDb(db);
    return db;
  } catch {
    const seed = createSeed();
    await saveDb(seed);
    return seed;
  }
}

async function saveDb(db: DbShape) {
  await fs.mkdir(dataDir(), { recursive: true });
  const file = dbFile();
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, file);
}

function createSeed(): DbShape {
  const adminId = "user_admin_abhinav";
  const demoUserId = "user_demo_customer";
  const templates: TemplateId[] = ["royal-temple"];
  const weddings: WeddingRecord[] = templates.map((templateId) =>
    weddingRecordSchema.parse({
      id: `wedding_demo_${templateId}`,
      userId: demoUserId,
      slug: `demo-${templateId}`,
      templateId,
      data: weddingDataSchema.parse(DEMO_COUPLE),
      paymentStatus: "paid",
      published: true,
      plan: "standard",
      createdAt: now(),
      updatedAt: now(),
      paidAt: now(),
      amountPaise: 149900,
    }),
  );
  return {
    users: [
      userSchema.parse({
        id: adminId,
        email: ADMIN_EMAIL,
        name: "Abhinav",
        role: "admin",
        referralCode: "KALASH1",
        createdAt: now(),
      }),
      userSchema.parse({
        id: demoUserId,
        email: "demo@kalash.site",
        name: "Demo Couple",
        role: "customer",
        referralCode: "DEMO01",
        createdAt: now(),
      }),
    ],
    weddings,
    rsvps: [],
    blessings: [],
    guestPhotos: [],
    guests: [],
    analyticsEvents: [],
    magicLinks: [],
    clicks: [],
    commissions: [],
    payouts: [],
    payments: [],
    settings: mergeSettings(null),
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

function award(db: DbShape, wedding: WeddingRecord) {
  if (wedding.paymentStatus !== "paid" || wedding.refunded) return;
  const payer = db.users.find((user) => user.id === wedding.userId);
  if (!payer) return;
  const referrer = wedding.referralCode
    ? db.users.find((user) => user.referralCode === wedding.referralCode) || null
    : null;
  const commission = buildCommission({
    id: `com_${nanoid(10)}`,
    now: now(),
    settings: db.settings,
    wedding,
    payer,
    referrer,
    commissions: db.commissions,
  });
  if (commission) db.commissions.push(commission);
}

function mature(db: DbShape) {
  const result = matureCommissionList({
    commissions: db.commissions,
    weddings: db.weddings,
    settings: db.settings,
    nowIso: now(),
    nowMs: Date.now(),
  });
  db.commissions = result.commissions;
  return result.changed;
}

export async function listUsers() {
  return withLock(async () => (await readDb()).users);
}

export async function getUserByEmail(email: string) {
  return withLock(async () => {
    const db = await readDb();
    return db.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  });
}

export async function getUserById(id: string) {
  return withLock(async () => (await readDb()).users.find((user) => user.id === id));
}

export async function getUserByReferralCode(code: string) {
  const normalized = normalizeReferralCode(code);
  return withLock(async () =>
    (await readDb()).users.find((user) => user.referralCode === normalized),
  );
}

export async function upsertUser(email: string, name = "") {
  return withLock(async () => {
    const db = await readDb();
    const stamp = now();
    const existing = db.users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
    if (existing) {
      if (name && !existing.name) {
        existing.name = name;
      }
      existing.lastLoginAt = stamp;
      existing.loginCount = (existing.loginCount ?? 0) + 1;
      await saveDb(db);
      return existing;
    }
    const used = new Set(db.users.map((user) => user.referralCode));
    const user = userSchema.parse({
      id: `user_${nanoid(10)}`,
      email: email.toLowerCase(),
      name,
      role: email.toLowerCase() === ADMIN_EMAIL ? "admin" : "customer",
      referralCode: freshCode(used),
      lastLoginAt: stamp,
      loginCount: 1,
      followupStatus: "new",
      createdAt: stamp,
    });
    db.users.push(user);
    await saveDb(db);
    return user;
  });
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
  return withLock(async () => {
    const db = await readDb();
    const user = db.users.find((row) => row.id === id);
    if (!user) return null;
    if (typeof patch.name === "string") user.name = patch.name;
    if (typeof patch.phone === "string") user.phone = patch.phone.trim();
    if (typeof patch.upiId === "string") user.upiId = patch.upiId.trim();
    if (patch.followupStatus) user.followupStatus = patch.followupStatus;
    if (typeof patch.followupNote === "string") user.followupNote = patch.followupNote;
    if (typeof patch.nextFollowupAt === "string") user.nextFollowupAt = patch.nextFollowupAt;
    await saveDb(db);
    return user;
  });
}

export async function createMagicLink(email: string) {
  return withLock(async () => {
    const db = await readDb();
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
    db.magicLinks = db.magicLinks.filter(
      (link) => new Date(link.expiresAt).getTime() > Date.now(),
    );
    db.magicLinks.push({ token, email: email.toLowerCase(), expiresAt });
    await saveDb(db);
    return { token, expiresAt };
  });
}

export async function consumeMagicLink(token: string) {
  const email = await withLock(async () => {
    const db = await readDb();
    const link = db.magicLinks.find((row) => row.token === token);
    if (!link) return null;
    if (new Date(link.expiresAt).getTime() < Date.now()) return null;
    db.magicLinks = db.magicLinks.filter((row) => row.token !== token);
    await saveDb(db);
    return link.email;
  });
  if (!email) return null;
  return upsertUser(email);
}

export async function listWeddings() {
  return withLock(async () => (await readDb()).weddings);
}

export async function listWeddingsForUser(userId: string) {
  return withLock(async () =>
    (await readDb()).weddings.filter((wedding) => wedding.userId === userId),
  );
}

export async function getWeddingById(id: string) {
  return withLock(async () =>
    (await readDb()).weddings.find((wedding) => wedding.id === id) || null,
  );
}

export async function getWeddingBySlug(slug: string) {
  return withLock(async () =>
    (await readDb()).weddings.find((wedding) => wedding.slug === slug) || null,
  );
}

export async function getWeddingByPreviousSlug(slug: string) {
  return withLock(async () => {
    const needle = slug.trim().toLowerCase();
    return (
      (await readDb()).weddings.find((wedding) =>
        (wedding.previousSlugs || []).some((prev) => prev.toLowerCase() === needle),
      ) || null
    );
  });
}

export async function isSlugAvailable(slug: string, exceptWeddingId?: string) {
  const cleaned = slug.trim().toLowerCase();
  if (!cleaned || cleaned.length < 2 || isReservedSlug(cleaned)) return false;
  return withLock(async () => {
    const db = await readDb();
    const taken = db.weddings.some(
      (wedding) =>
        wedding.id !== exceptWeddingId &&
        (wedding.slug === cleaned ||
          (wedding.previousSlugs || []).some((prev) => prev.toLowerCase() === cleaned)),
    );
    return !taken;
  });
}

export async function changeSlug(id: string, newSlug: string) {
  return withLock(async () => {
    const cleaned = newSlug.trim().toLowerCase();
    if (!cleaned || cleaned.length < 2 || isReservedSlug(cleaned)) {
      throw new Error("Slug is reserved or invalid");
    }
    const db = await readDb();
    const idx = db.weddings.findIndex((wedding) => wedding.id === id);
    if (idx < 0) return null;
    const current = db.weddings[idx];
    if (current.slug === cleaned) return current;
    const conflict = db.weddings.some(
      (wedding) =>
        wedding.id !== id &&
        (wedding.slug === cleaned ||
          (wedding.previousSlugs || []).some((prev) => prev.toLowerCase() === cleaned)),
    );
    if (conflict) throw new Error("Slug already taken");
    const previousSlugs = Array.from(
      new Set([...(current.previousSlugs || []), current.slug].filter(Boolean)),
    );
    const next = weddingRecordSchema.parse({
      ...current,
      slug: cleaned,
      previousSlugs,
      updatedAt: now(),
    });
    db.weddings[idx] = next;
    await saveDb(db);
    return next;
  });
}

export async function listGuests(weddingId: string) {
  return withLock(async () =>
    (await readDb()).guests
      .filter((guest) => guest.weddingId === weddingId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function createGuests(weddingId: string, inputs: GuestInput[]) {
  return withLock(async () => {
    const db = await readDb();
    if (!db.weddings.some((wedding) => wedding.id === weddingId)) {
      throw new Error("Wedding not found");
    }
    const existing = db.guests.filter((guest) => guest.weddingId === weddingId);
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
      db.guests.push(guest);
      created.push(guest);
    }
    await saveDb(db);
    return created;
  });
}

export async function updateGuest(
  id: string,
  patch: Partial<Pick<GuestRecord, "name" | "phone" | "group" | "maxGuests" | "language" | "firstRsvpId">>,
) {
  return withLock(async () => {
    const db = await readDb();
    const idx = db.guests.findIndex((guest) => guest.id === id);
    if (idx < 0) return null;
    const next = guestRecordSchema.parse({
      ...db.guests[idx],
      ...patch,
      name: patch.name?.trim() || db.guests[idx].name,
    });
    db.guests[idx] = next;
    await saveDb(db);
    return next;
  });
}

export async function deleteGuest(id: string) {
  return withLock(async () => {
    const db = await readDb();
    const before = db.guests.length;
    db.guests = db.guests.filter((guest) => guest.id !== id);
    if (db.guests.length === before) return false;
    await saveDb(db);
    return true;
  });
}

export async function getGuestByToken(slugOrWeddingId: string, token: string) {
  return withLock(async () => {
    const db = await readDb();
    const wedding =
      db.weddings.find((row) => row.id === slugOrWeddingId) ||
      db.weddings.find((row) => row.slug === slugOrWeddingId) ||
      null;
    if (!wedding) return null;
    return (
      db.guests.find(
        (guest) => guest.weddingId === wedding.id && guest.token === token,
      ) || null
    );
  });
}

export async function markGuestOpened(id: string) {
  return withLock(async () => {
    const db = await readDb();
    const idx = db.guests.findIndex((guest) => guest.id === id);
    if (idx < 0) return null;
    if (db.guests[idx].openedAt) return db.guests[idx];
    const next = guestRecordSchema.parse({
      ...db.guests[idx],
      openedAt: now(),
    });
    db.guests[idx] = next;
    await saveDb(db);
    return next;
  });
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
    return await withLock(async () => {
      const db = await readDb();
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
      db.analyticsEvents.push(row);
      await saveDb(db);
      return row;
    });
  } catch {
    return null;
  }
}

export async function analyticsSummary(
  weddingId: string,
  sinceIso: string,
): Promise<AnalyticsSummary> {
  return withLock(async () => {
    const db = await readDb();
    const since = sinceIso || "1970-01-01T00:00:00.000Z";
    const rows = db.analyticsEvents.filter(
      (event) => event.weddingId === weddingId && event.createdAt >= since,
    );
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
    const byDay = Array.from(byDayMap.entries())
      .map(([day, counts]) => ({ day, ...counts }))
      .sort((a, b) => a.day.localeCompare(b.day));
    return {
      views: rows.filter((event) => event.type === "view").length,
      uniqueVisitors: sessions.size,
      opens: rows.filter((event) => event.type === "open").length,
      rsvps: rows.filter((event) => event.type === "rsvp").length,
      byDay,
      byDevice,
      byGuestOpened: db.guests.filter(
        (guest) => guest.weddingId === weddingId && Boolean(guest.openedAt),
      ).length,
    };
  });
}

export async function createWedding(input: {
  userId: string;
  templateId: TemplateId;
  data?: Partial<WeddingData>;
  slug?: string;
}) {
  return withLock(async () => {
    const db = await readDb();
    const data = weddingDataSchema.parse({ ...DEMO_COUPLE, ...input.data });
    let slug =
      input.slug || slugifyCouple(data.groomName, data.brideName) || `wedding-${nanoid(6)}`;
    const base = slug;
    let i = 1;
    while (db.weddings.some((wedding) => wedding.slug === slug)) {
      slug = `${base}-${i++}`;
    }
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
    db.weddings.push(wedding);
    await saveDb(db);
    return wedding;
  });
}

export async function updateWedding(id: string, patch: WeddingPatch) {
  return withLock(async () => {
    const db = await readDb();
    const idx = db.weddings.findIndex((wedding) => wedding.id === id);
    if (idx < 0) return null;
    const current = db.weddings[idx];
    if (patch.slug && patch.slug !== current.slug) {
      if (db.weddings.some((wedding) => wedding.slug === patch.slug && wedding.id !== id)) {
        throw new Error("Slug already taken");
      }
    }
    const next = weddingRecordSchema.parse({
      ...current,
      slug: patch.slug ?? current.slug,
      templateId: patch.templateId ?? current.templateId,
      data: patch.data
        ? weddingDataSchema.parse({ ...current.data, ...patch.data })
        : current.data,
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
    db.weddings[idx] = next;
    await saveDb(db);
    return next;
  });
}

export async function markPaid(id: string, opts: MarkPaidOpts): Promise<PaidResult | null> {
  return withLock(async () => {
    const db = await readDb();
    const idx = db.weddings.findIndex((wedding) => wedding.id === id);
    if (idx < 0) return null;
    const current = db.weddings[idx];
    const paymentId = (opts.paymentId || "").trim();
    if (paymentId && db.payments.some((row) => row.paymentId === paymentId)) {
      if (!current.refunded) award(db, current);
      await saveDb(db);
      return { wedding: db.weddings[idx], fresh: false };
    }
    if (current.paymentStatus === "paid" && !current.refunded) {
      award(db, current);
      await saveDb(db);
      return { wedding: db.weddings[idx], fresh: false };
    }
    const stamp = now();
    const amountPaise = opts.amountPaise || current.amountPaise || (await templatePricePaise(current.templateId)) || db.settings.sitePricePaise;
    const storedPaymentId = paymentId || `${opts.method}_${nanoid(10)}`;
    const updated = weddingRecordSchema.parse({
      ...current,
      paymentStatus: "paid" as PaymentStatus,
      published: true,
      refunded: false,
      paidAt: stamp,
      amountPaise,
      utr: opts.utr ?? current.utr,
      razorpayOrderId: opts.orderId || current.razorpayOrderId,
      razorpayPaymentId: storedPaymentId,
      updatedAt: stamp,
    });
    db.weddings[idx] = updated;
    db.payments.push(
      paymentLedgerSchema.parse({
        id: `pay_${nanoid(10)}`,
        weddingId: id,
        provider: opts.method,
        paymentId: storedPaymentId,
        orderId: opts.orderId || "",
        amountPaise,
        status: "captured",
        createdAt: stamp,
      }),
    );
    award(db, updated);
    await saveDb(db);
    return { wedding: db.weddings[idx], fresh: true };
  });
}

export async function submitUtr(id: string, utr: string) {
  const clean = utr.trim();
  if (clean.length < 6 || clean.length > 40) {
    throw new Error("Enter the UTR from your UPI app (6–40 characters).");
  }
  return updateWedding(id, { paymentStatus: "upi_pending", utr: clean });
}

export async function refundWedding(id: string, reason = "refund") {
  return withLock(async () => {
    const db = await readDb();
    const idx = db.weddings.findIndex((wedding) => wedding.id === id);
    if (idx < 0) return null;
    const current = db.weddings[idx];
    const updated = weddingRecordSchema.parse({
      ...current,
      refunded: true,
      published: false,
      updatedAt: now(),
    });
    db.weddings[idx] = updated;
    db.payments = db.payments.map((row) =>
      row.weddingId === id && row.status === "captured"
        ? { ...row, status: "refunded" as const }
        : row,
    );
    db.commissions = db.commissions.map((row) =>
      row.weddingId === id && row.status !== "reversed"
        ? { ...row, status: "reversed" as const, reversalReason: reason }
        : row,
    );
    await saveDb(db);
    return updated;
  });
}

export async function listRsvps(weddingId: string) {
  return withLock(async () =>
    (await readDb()).rsvps
      .filter((rsvp) => rsvp.weddingId === weddingId)
      .map((rsvp) => rsvpSchema.parse(rsvp)),
  );
}

export async function getGuestById(id: string) {
  return withLock(async () => {
    const row = (await readDb()).guests.find((g) => g.id === id);
    return row ? guestRecordSchema.parse(row) : null;
  });
}

export async function findRsvpByEditTokenHash(weddingId: string, tokenHash: string) {
  if (!tokenHash) return null;
  return withLock(async () => {
    const row = (await readDb()).rsvps.find(
      (r) => r.weddingId === weddingId && r.editTokenHash === tokenHash,
    );
    return row ? rsvpSchema.parse(row) : null;
  });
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
  return withLock(async () => {
    const db = await readDb();
    const idx = db.rsvps.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    const prev = rsvpSchema.parse(db.rsvps[idx]);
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
    db.rsvps[idx] = next;
    await saveDb(db);
    return next;
  });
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
  return withLock(async () => {
    const db = await readDb();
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
    db.rsvps.push(rsvp);
    if (input.guestId) {
      const gIdx = db.guests.findIndex((g) => g.id === input.guestId);
      if (gIdx >= 0 && !db.guests[gIdx].firstRsvpId) {
        db.guests[gIdx] = guestRecordSchema.parse({
          ...db.guests[gIdx],
          firstRsvpId: rsvp.id,
        });
      }
    }
    await saveDb(db);
    return rsvp;
  });
}

export async function listBlessings(weddingId: string, publicOnly = false) {
  return withLock(async () => {
    const rows = (await readDb()).blessings.filter((row) => row.weddingId === weddingId);
    return (publicOnly ? rows.filter((row) => !row.hidden) : rows).slice().reverse();
  });
}

export async function createBlessing(input: {
  weddingId: string;
  name: string;
  message: string;
  sentShagun?: boolean;
  amountNote?: string;
}) {
  return withLock(async () => {
    const db = await readDb();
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
    db.blessings.push(blessing);
    await saveDb(db);
    return blessing;
  });
}

export async function setBlessingHidden(id: string, hidden: boolean) {
  return withLock(async () => {
    const db = await readDb();
    const row = db.blessings.find((item) => item.id === id);
    if (!row) return null;
    row.hidden = hidden;
    await saveDb(db);
    return row;
  });
}

export async function listGuestPhotos(weddingId: string, publicOnly = false) {
  return withLock(async () => {
    const rows = (await readDb()).guestPhotos.filter((row) => row.weddingId === weddingId);
    return (publicOnly ? rows.filter((row) => row.status === "approved") : rows).slice().reverse();
  });
}

export async function createGuestPhoto(input: {
  weddingId: string;
  url: string;
  guestName: string;
  caption?: string;
  width?: number;
  height?: number;
}) {
  return withLock(async () => {
    const db = await readDb();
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
    db.guestPhotos.push(photo);
    await saveDb(db);
    return photo;
  });
}

export async function setGuestPhotoStatus(
  id: string,
  status: GuestPhotoRecord["status"],
) {
  return withLock(async () => {
    const db = await readDb();
    const row = db.guestPhotos.find((item) => item.id === id);
    if (!row) return null;
    row.status = status;
    await saveDb(db);
    return row;
  });
}

export async function recordReferralClick(code: string, pathName = "/") {
  const normalized = normalizeReferralCode(code);
  if (!isPlausibleCode(normalized)) return null;
  return withLock(async () => {
    const db = await readDb();
    if (!db.users.some((user) => user.referralCode === normalized)) return null;
    const click = referralClickSchema.parse({
      id: `clk_${nanoid(10)}`,
      code: normalized,
      path: pathName.slice(0, 180),
      createdAt: now(),
    });
    db.clicks.push(click);
    await saveDb(db);
    return click;
  });
}

export async function attributeReferral(userId: string, rawCode: string | null | undefined) {
  return withLock(async () => {
    const db = await readDb();
    const user = db.users.find((row) => row.id === userId);
    if (!user) return { ok: false as const, reason: "missing_user" };
    if (user.referredByUserId) return { ok: false as const, reason: "already_attributed" };
    const code = normalizeReferralCode(rawCode);
    if (!isPlausibleCode(code)) return { ok: false as const, reason: "invalid_code" };
    const referrer = db.users.find((row) => row.referralCode === code);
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
    user.referredByUserId = referrer.id;
    user.attributedAt = now();
    await saveDb(db);
    return { ok: true as const };
  });
}

export async function assignWeddingReferral(input: {
  weddingId: string;
  payerUserId: string;
  explicitCode?: string | null;
  cookieCode?: string | null;
}) {
  return withLock(async () => {
    const db = await readDb();
    const wedding = db.weddings.find((row) => row.id === input.weddingId);
    const payer = db.users.find((row) => row.id === input.payerUserId);
    if (!wedding || !payer) return null;
    const saved = db.users.find((row) => row.id === payer.referredByUserId);
    const picked = pickReferralCode({
      explicitCode: input.explicitCode,
      savedCode: saved?.referralCode,
      cookieCode: input.cookieCode,
      payerUserId: payer.id,
      payerEmail: payer.email,
      findReferrer: (code) => db.users.find((row) => row.referralCode === code) || null,
    });
    const basePaise = (await templatePricePaise(wedding.templateId)) ?? db.settings.sitePricePaise;
    const pricing = { ...db.settings, sitePricePaise: basePaise };
    const amountPaise = checkoutAmountPaise(pricing, Boolean(picked));
    const discountPaise = basePaise - amountPaise;
    wedding.referralCode = picked?.code || "";
    wedding.amountPaise = amountPaise;
    wedding.discountPaise = discountPaise;
    wedding.updatedAt = now();
    await saveDb(db);
    return {
      code: wedding.referralCode,
      amountPaise,
      discountPaise,
      referrerId: picked?.referrerId || "",
    };
  });
}

export async function getReferralSettings() {
  return withLock(async () => (await readDb()).settings);
}

export async function saveReferralSettings(patch: Partial<ReferralSettings>) {
  return withLock(async () => {
    const db = await readDb();
    db.settings = mergeSettings({ ...db.settings, ...patch });
    await saveDb(db);
    return db.settings;
  });
}

export async function matureCommissions() {
  return withLock(async () => {
    const db = await readDb();
    const changed = mature(db);
    if (changed) await saveDb(db);
    return db.commissions;
  });
}

export async function referralDashboard(userId: string): Promise<ReferralDashboard | null> {
  return withLock(async () => {
    const db = await readDb();
    const changed = mature(db);
    const user = db.users.find((row) => row.id === userId);
    if (!user) return null;
    if (changed) await saveDb(db);
    const mine = db.commissions.filter((row) => row.referrerUserId === userId);
    const active = mine.filter((row) => row.status !== "reversed");
    const sum = (status: CommissionRecord["status"]) =>
      mine.filter((row) => row.status === status).reduce((total, row) => total + row.amountPaise, 0);
    const nextPhase = phaseForNextSale(active.length, db.settings);
    return {
      code: user.referralCode,
      clicks: db.clicks.filter((row) => row.code === user.referralCode).length,
      signups: db.users.filter((row) => row.referredByUserId === userId).length,
      paidSales: active.length,
      pendingPaise: sum("pending"),
      approvedPaise: sum("approved"),
      paidOutPaise: sum("paid"),
      nextPhase,
      nextAmountPaise: commissionPaise(nextPhase, db.settings),
      phaseDescription: describePhase(db.settings),
      upiId: user.upiId,
      ledger: mine.slice().reverse(),
      payouts: db.payouts.filter((row) => row.userId === userId).slice().reverse(),
      settings: db.settings,
    };
  });
}

export async function requestPayout(userId: string, upiId: string) {
  const upi = upiId.trim();
  if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
    throw new Error("Enter a UPI ID like name@okbank");
  }
  return withLock(async () => {
    const db = await readDb();
    mature(db);
    const user = db.users.find((row) => row.id === userId);
    if (!user) throw new Error("User not found");
    const open = db.payouts.find(
      (row) => row.userId === userId && (row.status === "requested" || row.status === "approved"),
    );
    if (open) throw new Error("You already have a payout waiting for Abhinav.");
    const amount = approvedUnlockedPaise(db.commissions, userId);
    if (amount <= 0) {
      throw new Error("Nothing to withdraw yet. Earnings unlock 7 days after each sale.");
    }
    const payout = payoutSchema.parse({
      id: `po_${nanoid(10)}`,
      userId,
      upiId: upi,
      amountPaise: amount,
      status: "requested",
      createdAt: now(),
    });
    db.payouts.push(payout);
    db.commissions = db.commissions.map((row) =>
      row.referrerUserId === userId && row.status === "approved" && !row.payoutId
        ? { ...row, payoutId: payout.id }
        : row,
    );
    user.upiId = upi;
    await saveDb(db);
    return payout;
  });
}

export async function listPayouts() {
  return withLock(async () => {
    const db = await readDb();
    if (mature(db)) await saveDb(db);
    return db.payouts.slice().reverse();
  });
}

export async function setPayoutStatus(
  id: string,
  status: "approved" | "paid" | "rejected",
  adminNote = "",
) {
  return withLock(async () => {
    const db = await readDb();
    const payout = db.payouts.find((row) => row.id === id);
    if (!payout) return null;
    payout.adminNote = adminNote || payout.adminNote;
    payout.processedAt = now();
    if (status === "rejected") {
      payout.status = "rejected";
      db.commissions = db.commissions.map((row) =>
        row.payoutId === payout.id && row.status === "approved"
          ? { ...row, payoutId: "" }
          : row,
      );
    } else if (status === "paid") {
      payout.status = "paid";
      db.commissions = db.commissions.map((row) =>
        row.payoutId === payout.id && row.status !== "reversed"
          ? { ...row, status: "paid" as const, paidAt: payout.processedAt }
          : row,
      );
    } else {
      payout.status = "approved";
    }
    await saveDb(db);
    return payout;
  });
}

export async function adminRevenue(): Promise<RevenueStats> {
  return withLock(async () => {
    const db = await readDb();
    if (mature(db)) await saveDb(db);
    const paidWeddings = db.weddings.filter(
      (wedding) => wedding.paymentStatus === "paid" && !wedding.refunded,
    );
    const sumStatus = (status: CommissionRecord["status"]) =>
      db.commissions
        .filter((row) => row.status === status)
        .reduce((total, row) => total + row.amountPaise, 0);
    return {
      users: db.users.length,
      weddings: db.weddings.length,
      paid: paidWeddings.length,
      upiPending: db.weddings.filter((wedding) => wedding.paymentStatus === "upi_pending").length,
      published: db.weddings.filter((wedding) => wedding.published).length,
      refunded: db.weddings.filter((wedding) => wedding.refunded).length,
      grossPaise: paidWeddings.reduce(
        (total, wedding) => total + (wedding.amountPaise || db.settings.sitePricePaise),
        0,
      ),
      pendingCommissionPaise: sumStatus("pending"),
      approvedCommissionPaise: sumStatus("approved"),
      paidCommissionPaise: sumStatus("paid"),
      reversedCommissionPaise: sumStatus("reversed"),
    };
  });
}

export async function listCommissions() {
  return withLock(async () => {
    const db = await readDb();
    if (mature(db)) await saveDb(db);
    return db.commissions.slice().reverse();
  });
}

export async function listPayments() {
  return withLock(async () => {
    const db = await readDb();
    return db.payments.slice().reverse();
  });
}

export async function resetSeed() {
  return withLock(async () => {
    const seed = createSeed();
    await saveDb(seed);
    return seed;
  });
}
