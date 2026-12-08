# Royal Temple v2 — design package

Source Figma (reference): https://www.figma.com/design/aJUqvlJgOtSpaabaoHNabM — pages "Mobile – Scroll (390)" (frames M00–M05 done), "Desktop (1440)" (empty), "Style Guide" (art library only). The Figma Starter plan's MCP call limit is exhausted, so **these exported screenshots are the pixel reference**. Cursor builds M00–M05 to match them exactly; M06–M12 and desktop layouts are specified in writing in `docs/cursor-prompts/01-visual-upgrade.md` (section "SECTION-BY-SECTION SPEC").

## Files
| File | What |
|---|---|
| `M00-loader.png` | 390x844 loader — "Tap to receive the blessing" |
| `M01-M02-hero-blessing.png` | hero (glass header, garlands, names, floating pill + music button) stacked over the Ganesh blessing arch card (downscaled export; proportions exact) |
| `M03-story.png`, `M03-story-header.png` | story: arched photo frame + 3-step timeline |
| `M04-events.png`, `M04-events-featured-detail.png` | events header + 5 event cards (2x detail incl. featured "Saat Phere" card) |
| `M05-countdown.png` | maroon scalloped countdown with arch tiles |
| `overview-M00-M05.png` | M00, M01, M02 side by side |
| `art/` | art crops used in the frames: `blessing-arch-bg.jpg`, `scene-*-clean.jpg` (intro, opening, approach, mandap, garden, pond — text-free crops of the existing royal-temple art), `motif-kalash.png`, `motif-floral-corner.png`, `motif-kalash-sheet.png` |
Known gaps vs final: the screenshots mark art slots (`ART SLOT`, `PHOTO SLOT` captions) — those captions are placeholders, never ship them.

## Tokens
Colours — maroon-deep `#4A0E1E`, maroon `#7A1F2B`, crimson `#A32638`, gold `#B8801A`, gold-light `#F2C45A`, marigold `#F29A1F`, saffron `#E8731C`, rose `#D9788A`, teal `#0F6E7A`; night indigo `#140F3F`, plum `#2A1A4E`; surfaces cream `#FFF6E5`, parchment `#F6EEDB`, peach `#F9DCC6`, blush `#FBE3DC`, dawn `#E9D5EA`; text ink `#2B1418`, muted `#6B4A45`, on-dark `#FFF2D6`. Added for accessibility: `--kt-gold-text #8A5F0E` (small gold text on cream; `#B8801A` is only 3.2:1).
Space 4/8/12/16/24/32/48/64 · radius sm 12, md 20, lg 28, pill 999, arch 195 (half of a 390-wide panel) · event accents: haldi marigold→saffron, mehendi green, sangeet rose→crimson, saat phere crimson→maroon, reception indigo→plum.
Fonts — Cormorant Garamond (display), Cinzel (small-caps labels), Jost (body), Tiro Devanagari Hindi (Hindi/shloka).
The full CSS variable block, type scale, component rules and motion tokens are in `src/styles/kalash-tokens.css` (created by the foundation track from `docs/cursor-prompts/00-FOUNDATION.md`).

## Section order
loader (tap to receive blessing) → hero (glass header with monogram + RSVP pill, floating "Use this invite ₹999" pill, music button bottom-right) → Ganesh blessing arch card → story (arched frame + 3-step timeline) → events (Haldi, Mehendi, Sangeet, Saat Phere, Reception; date/time/venue/See the route/Add to calendar; per-event accent) → maroon countdown (scalloped top + arch tiles) → gallery → family → dress code → RSVP → shagun/UPI → venue map → footer.
