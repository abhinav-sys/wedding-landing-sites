import { dataBackend } from "@/lib/env";
import * as local from "@/lib/store-local";
import * as remote from "@/lib/store-supabase";

function api() {
  return dataBackend() === "supabase" ? remote : local;
}

export type {
  AnalyticsSummary,
  GuestInput,
  MarkPaidOpts,
  PaidResult,
  ReferralDashboard,
  RevenueStats,
  WeddingPatch,
} from "@/lib/store-local";

export const listUsers = () => api().listUsers();
export const getUserByEmail = (email: string) => api().getUserByEmail(email);
export const getUserById = (id: string) => api().getUserById(id);
export const getUserByReferralCode = (code: string) => api().getUserByReferralCode(code);
export const upsertUser = (email: string, name?: string) => api().upsertUser(email, name);
export const updateUser: typeof local.updateUser = (id, patch) => api().updateUser(id, patch);
export const createMagicLink = (email: string) => api().createMagicLink(email);
export const consumeMagicLink = (token: string) => api().consumeMagicLink(token);
export const listWeddings = () => api().listWeddings();
export const listWeddingsForUser = (userId: string) => api().listWeddingsForUser(userId);
export const getWeddingById = (id: string) => api().getWeddingById(id);
export const getWeddingBySlug = (slug: string) => api().getWeddingBySlug(slug);
export const getWeddingByPreviousSlug = (slug: string) => api().getWeddingByPreviousSlug(slug);
export const isSlugAvailable: typeof local.isSlugAvailable = (slug, exceptWeddingId) =>
  api().isSlugAvailable(slug, exceptWeddingId);
export const changeSlug: typeof local.changeSlug = (id, newSlug) => api().changeSlug(id, newSlug);
export const listGuests = (weddingId: string) => api().listGuests(weddingId);
export const createGuests: typeof local.createGuests = (weddingId, inputs) =>
  api().createGuests(weddingId, inputs);
export const updateGuest: typeof local.updateGuest = (id, patch) => api().updateGuest(id, patch);
export const deleteGuest = (id: string) => api().deleteGuest(id);
export const getGuestByToken: typeof local.getGuestByToken = (slugOrWeddingId, token) =>
  api().getGuestByToken(slugOrWeddingId, token);
export const getGuestById: typeof local.getGuestById = (id) => api().getGuestById(id);
export const markGuestOpened = (id: string) => api().markGuestOpened(id);
export const recordAnalytics: typeof local.recordAnalytics = (event) => api().recordAnalytics(event);
export const analyticsSummary: typeof local.analyticsSummary = (weddingId, sinceIso) =>
  api().analyticsSummary(weddingId, sinceIso);
export const createWedding: typeof local.createWedding = (input) => api().createWedding(input);
export const updateWedding: typeof local.updateWedding = (id, patch) => api().updateWedding(id, patch);
export const markPaid: typeof local.markPaid = (id, opts) => api().markPaid(id, opts);
export const submitUtr = (id: string, utr: string) => api().submitUtr(id, utr);
export const refundWedding = (id: string, reason?: string) => api().refundWedding(id, reason);
export const listRsvps = (weddingId: string) => api().listRsvps(weddingId);
export const createRsvp: typeof local.createRsvp = (input) => api().createRsvp(input);
export const updateRsvp: typeof local.updateRsvp = (id, input) => api().updateRsvp(id, input);
export const findRsvpByEditTokenHash: typeof local.findRsvpByEditTokenHash = (weddingId, hash) =>
  api().findRsvpByEditTokenHash(weddingId, hash);
export const listBlessings = (weddingId: string, publicOnly?: boolean) =>
  api().listBlessings(weddingId, publicOnly);
export const createBlessing: typeof local.createBlessing = (input) => api().createBlessing(input);
export const setBlessingHidden = (id: string, hidden: boolean) => api().setBlessingHidden(id, hidden);
export const listGuestPhotos = (weddingId: string, publicOnly?: boolean) =>
  api().listGuestPhotos(weddingId, publicOnly);
export const createGuestPhoto: typeof local.createGuestPhoto = (input) => api().createGuestPhoto(input);
export const setGuestPhotoStatus: typeof local.setGuestPhotoStatus = (id, status) =>
  api().setGuestPhotoStatus(id, status);
export const recordReferralClick = (code: string, pathName?: string) =>
  api().recordReferralClick(code, pathName);
export const attributeReferral = (userId: string, rawCode: string | null | undefined) =>
  api().attributeReferral(userId, rawCode);
export const assignWeddingReferral: typeof local.assignWeddingReferral = (input) =>
  api().assignWeddingReferral(input);
export const getReferralSettings = () => api().getReferralSettings();
export const saveReferralSettings: typeof local.saveReferralSettings = (patch) =>
  api().saveReferralSettings(patch);
export const matureCommissions = () => api().matureCommissions();
export const referralDashboard = (userId: string) => api().referralDashboard(userId);
export const requestPayout = (userId: string, upiId: string) => api().requestPayout(userId, upiId);
export const listPayouts = () => api().listPayouts();
export const setPayoutStatus: typeof local.setPayoutStatus = (id, status, note) =>
  api().setPayoutStatus(id, status, note);
export const adminRevenue = () => api().adminRevenue();
export const listCommissions = () => api().listCommissions();
export const listPayments = () => api().listPayments();
export const resetSeed = () => api().resetSeed();
