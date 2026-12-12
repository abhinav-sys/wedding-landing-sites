# Track 02 — Invite features (Phase 5)

## Shipped
- Guest personalisation: `sanitizeGuestName`, `guestMaxParty`, `GuestGreeting`, `?g` / `?to` on `/w/[slug]`, RSVP `guestId` + server-side guest caps in `/api/rsvp`.
- i18n: `src/lib/invite/messages.ts`, `LanguageToggle`, `InviteLangRoot` (`lang` on invite wrapper).
- Share: `ShareBar`, enhanced `useShare` (localized text, personal link, beacon `share`).
- Music: `useMusic` consent + `MusicEngine`, `MusicConsent`, loader tap calls `enable()`, generic `MusicToggle` bottom chrome.
- RSVP v2: deadline closed, honeypot, `editToken` hash + edit path, `sendRsvpNotification` stub in `email.ts`.
- Analytics: `POST /api/track`, `useTrack` view beacon (DNT, bots, demo skip).
- Generic template: `GenericRsvp`, `ThingsToKnow`, `LiveStreamChip`, footer share/lang on non–royal-temple demos.
- Royal-temple wiring: footer `ShareBar` / `LanguageToggle`, hero music labels, RSVP `maxGuests` from hook.

## Verified
- `npm run typecheck`, `npm run lint`, `npm test` (local).

## Left / follow-ups
- I6 full `useCalendar` alarms + `GenericVenue` lazy map (P1).
- I7 `StoryTimeline`, `FamilyCards`, `DressCodeCards`, `GalleryGrid` (P1).
- I9 Playwright `tests/visual/invite-*.spec.ts` + axe script.
- `npm run qa:weight` before/after report + `qa-out/invite/` screenshots.
- Guest RSVP confirmation email (when guest phone/email captured).
- `buildInviteMetadata` `shouldNoindex` integration (track 05 / change request).