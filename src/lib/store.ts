import { promises as fs } from "fs";
import path from "path";
import { nanoid } from "nanoid";
import {
  type PaymentStatus,
  type RsvpRecord,
  type TemplateId,
  type UserRecord,
  type WeddingData,
  type WeddingRecord,
  slugifyCouple,
  weddingDataSchema,
} from "@/lib/schema";
import { DEMO_COUPLE } from "@/lib/demo-data";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

type DbShape = {
  users: UserRecord[];
  weddings: WeddingRecord[];
  rsvps: RsvpRecord[];
  magicLinks: { token: string; email: string; expiresAt: string }[];
};

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "abhinav.soni@inchbrick.com"
).toLowerCase();

async function ensureDb(): Promise<DbShape> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as DbShape;
  } catch {
    const seed = createSeed();
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
}

async function saveDb(db: DbShape) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
}

function now() {
  return new Date().toISOString();
}

function createSeed(): DbShape {
  const adminId = "user_admin_abhinav";
  const demoUserId = "user_demo_customer";
  const templates: TemplateId[] = [
    "royal-temple",
    "peacock-garden",
    "rajasthani-palace",
    "kerala-temple",
    "minimal-floral",
    "anand-karaj",
  ];

  const weddings: WeddingRecord[] = templates.map((templateId, index) => {
    const id = `wedding_demo_${templateId}`;
    return {
      id,
      userId: demoUserId,
      slug: `demo-${templateId}`,
      templateId,
      data: weddingDataSchema.parse(DEMO_COUPLE),
      paymentStatus: "paid",
      published: true,
      plan: index % 2 === 0 ? "standard" : "premium",
      utr: "",
      razorpayOrderId: "",
      razorpayPaymentId: "",
      createdAt: now(),
      updatedAt: now(),
    };
  });

  return {
    users: [
      {
        id: adminId,
        email: ADMIN_EMAIL,
        name: "Abhinav",
        role: "admin",
        createdAt: now(),
      },
      {
        id: demoUserId,
        email: "demo@kalash.site",
        name: "Demo Couple",
        role: "customer",
        createdAt: now(),
      },
    ],
    weddings,
    rsvps: [],
    magicLinks: [],
  };
}

export async function listUsers() {
  return (await ensureDb()).users;
}

export async function getUserByEmail(email: string) {
  const db = await ensureDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function getUserById(id: string) {
  const db = await ensureDb();
  return db.users.find((u) => u.id === id);
}

export async function upsertUser(email: string, name = "") {
  const db = await ensureDb();
  const existing = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase(),
  );
  if (existing) return existing;
  const user: UserRecord = {
    id: `user_${nanoid(10)}`,
    email: email.toLowerCase(),
    name,
    role: email.toLowerCase() === ADMIN_EMAIL ? "admin" : "customer",
    createdAt: now(),
  };
  db.users.push(user);
  await saveDb(db);
  return user;
}

export async function createMagicLink(email: string) {
  const db = await ensureDb();
  const token = nanoid(32);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
  db.magicLinks = db.magicLinks.filter(
    (m) => new Date(m.expiresAt).getTime() > Date.now(),
  );
  db.magicLinks.push({ token, email: email.toLowerCase(), expiresAt });
  await saveDb(db);
  return { token, expiresAt };
}

export async function consumeMagicLink(token: string) {
  const db = await ensureDb();
  const link = db.magicLinks.find((m) => m.token === token);
  if (!link) return null;
  if (new Date(link.expiresAt).getTime() < Date.now()) return null;
  db.magicLinks = db.magicLinks.filter((m) => m.token !== token);
  await saveDb(db);
  return upsertUser(link.email);
}

export async function listWeddings() {
  return (await ensureDb()).weddings;
}

export async function listWeddingsForUser(userId: string) {
  const db = await ensureDb();
  return db.weddings.filter((w) => w.userId === userId);
}

export async function getWeddingById(id: string) {
  const db = await ensureDb();
  return db.weddings.find((w) => w.id === id) || null;
}

export async function getWeddingBySlug(slug: string) {
  const db = await ensureDb();
  return db.weddings.find((w) => w.slug === slug) || null;
}

export async function createWedding(input: {
  userId: string;
  templateId: TemplateId;
  data?: Partial<WeddingData>;
  slug?: string;
}) {
  const db = await ensureDb();
  const data = weddingDataSchema.parse({ ...DEMO_COUPLE, ...input.data });
  let slug =
    input.slug ||
    slugifyCouple(data.groomName, data.brideName) ||
    `wedding-${nanoid(6)}`;
  const base = slug;
  let i = 1;
  while (db.weddings.some((w) => w.slug === slug)) {
    slug = `${base}-${i++}`;
  }
  const wedding: WeddingRecord = {
    id: `wedding_${nanoid(10)}`,
    userId: input.userId,
    slug,
    templateId: input.templateId,
    data,
    paymentStatus: "unpaid",
    published: false,
    plan: "standard",
    utr: "",
    razorpayOrderId: "",
    razorpayPaymentId: "",
    createdAt: now(),
    updatedAt: now(),
  };
  db.weddings.push(wedding);
  await saveDb(db);
  return wedding;
}

export async function updateWedding(
  id: string,
  patch: Partial<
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
    >
  >,
) {
  const db = await ensureDb();
  const idx = db.weddings.findIndex((w) => w.id === id);
  if (idx < 0) return null;
  const current = db.weddings[idx];
  if (patch.slug && patch.slug !== current.slug) {
    if (db.weddings.some((w) => w.slug === patch.slug && w.id !== id)) {
      throw new Error("Slug already taken");
    }
  }
  const next: WeddingRecord = {
    id: current.id,
    userId: current.userId,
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
    createdAt: current.createdAt,
    updatedAt: now(),
  };
  db.weddings[idx] = next;
  await saveDb(db);
  return next;
}

export async function markPaid(
  id: string,
  opts: {
    method: "razorpay" | "upi" | "manual";
    paymentId?: string;
    orderId?: string;
    utr?: string;
  },
) {
  return updateWedding(id, {
    paymentStatus: "paid" as PaymentStatus,
    published: true,
    razorpayPaymentId: opts.paymentId || "",
    razorpayOrderId: opts.orderId || "",
    utr: opts.utr || "",
  });
}

export async function submitUtr(id: string, utr: string) {
  return updateWedding(id, {
    paymentStatus: "upi_pending",
    utr,
  });
}

export async function listRsvps(weddingId: string) {
  const db = await ensureDb();
  return db.rsvps.filter((r) => r.weddingId === weddingId);
}

export async function createRsvp(input: {
  weddingId: string;
  name: string;
  guests: number;
  phone?: string;
  message?: string;
  attending?: boolean;
}) {
  const db = await ensureDb();
  const rsvp: RsvpRecord = {
    id: `rsvp_${nanoid(10)}`,
    weddingId: input.weddingId,
    name: input.name,
    guests: input.guests,
    phone: input.phone || "",
    message: input.message || "",
    attending: input.attending ?? true,
    createdAt: now(),
  };
  db.rsvps.push(rsvp);
  await saveDb(db);
  return rsvp;
}

export async function resetSeed() {
  const seed = createSeed();
  await saveDb(seed);
  return seed;
}
