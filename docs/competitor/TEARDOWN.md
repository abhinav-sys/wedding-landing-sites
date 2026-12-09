# DigiScaleUp ("Wedding Bundle") vs Kalash: teardown

I captured both sites on 9 Dec 2026 (IST) with Playwright at 390x844 and 1440x900, with videos, a frame every 100 ms through each opening, and a full scroll. Lighthouse ran in mobile mode on the box. I did not create an account or submit any form.

Competitor: https://app.digiscaleup.in. The demos are at `/demo` and `/demo/<design>`, with 15 designs: envelope, royal, mayur, pastel, nikah, tulsi, palace, chandni, morpankh, rammandir, gopuram, kankotri, shagun, phulwari and dwaar. It is a Next.js app (Turbopack) on Vercel.
Kalash: https://kalash.kalash-weddings.workers.dev/demo/royal-temple.

Files in this folder:
- `COMPARE.jpg`: their frames (top row) against ours (bottom row) at 9 matching moments, 390 wide.
- `ENVELOPE_STRIP.jpg`: their `/demo/envelope` opening, one frame every 100 ms from the tap until 8 s.
- `DESIGNS_OPENINGS_1.jpg` and `DESIGNS_OPENINGS_2.jpg`: the opening of all 15 designs, at 0 to 7.9 s.
- `DRIVE_INVITES_SHEET.jpg`: the owner's Drive video invites, 12 frames each.
- `videos/*.webm`: recordings, for example `comp_envelope-m.webm`, `comp-m.webm`, `kalash-m.webm` and `kalash-d.webm`.
- `comp_<design>-m/`, `comp-m/`, `comp-d/`, `kalash-m/`, `kalash-d/`: raw frames (`open-NNN.jpg` every 100 ms, `NNN-scrollNN.jpg`) and `log.json`.
- `compmedia/`: their opening videos and music files, saved for reference only. `lh/`: Lighthouse JSON.

## 1. How their envelope is built (reverse-engineered)
- **A pre-rendered video "plate"** (`/openings/ivory-envelope.mp4`, and `/demo/reveal.mp4` for "royal"): H.264, 720x1280, 24 fps, 6.0 s, 1.04 MB, no audio, with a poster JPG. It shows a photoreal embossed ivory envelope with floral relief, a red wax seal, and the flap lifting. Light rays come from inside, then a white bloom. Five designs (envelope, royal, mayur, pastel, nikah) reuse the same plate and change only the colours and the text.
- **A live DOM overlay for the personal parts.** `.op-text` holds "आमंत्रण खोलने के लिए टैप करें", "शुभ विवाह" and the names. `.op-seal` holds the initials "R & P".
  - The overlay sits in a `container-type:size` frame, so every position and size is in `cqw` or %. The text lands on the same spot of the video at any screen size.
  - The title uses a gold `linear-gradient` with `background-clip:text` and a 1 px white drop-shadow to look embossed. The initials use a lighter gold gradient with a dark drop-shadow to look stamped into the wax.
- **The seal overlay is synced to the video frame by frame.** A `requestAnimationFrame` loop reads `video.currentTime`. It interpolates a keyframe table of 48 points `[t, x%, y%, scaleX, scaleY]` from 0 to 6.1 s, so the printed initials ride up with the flap. Text fades over 4.0 to 5.0 s and the seal over 5.1 to 5.4 s.
- **Flow.** One click handler on the gate:
  - starts the song (`audio.volume=0.6`) inside the same tap and mutes the video;
  - plays the video and opens the page on `ended`;
  - has a hard fallback at 8 s;
  - fades the gate out with `opacity .9s`.
- **Desktop.** The video sits in a 9:16 card (`52.875dvh x 94dvh`) with a 3 px gold border, a 1.6 rem radius, a soft 80 px shadow and an 8 px white halo, on a radial-gradient backdrop. The page itself stays a phone-width column.
- **Other designs use the same idea with different films:**
  - palace doors with a red ribbon (`palace-ribbon.mp4`, 10 s, 2.7 MB);
  - chandni bow and palace (`open.mp4`, 7.9 s), plus a looping palace video and **one video per event**;
  - phulwari curtains (1080x1920, 1.6 MB);
  - kankotri haveli doors, built in pure CSS (`kk-leaf-l/r` rotateY 2.3 s `cubic-bezier(.55,.05,.25,1)`, `kk-rays`, `kk-dolly`, `kk-burst`);
  - gopuram, a scroll-driven dolly up a temple tower.

### Their envelope timeline (`ENVELOPE_STRIP.jpg`)
| Time after tap | What happens |
|---|---|
| 0.0–1.9 s | The envelope sits still. The seal glints and gets a warm halo (about 0.8–1.6 s). The tap hint disappears. |
| 2.0–3.3 s | The flap lifts, slow ease-in-out. The seal and initials ride up with it (y 41% to 13%) and squash vertically (scaleY 1 to 0.64), so the flap reads as folding back in 3D. |
| 3.3–5.0 s | Warm light leaks from the slit, and rays fan out and brighten. Text fades out over 4–5 s. |
| 5.0–6.0 s | A white-gold bloom with sparkles fills the frame. |
| 6.0–6.9 s | The gate fades (0.9 s) into a photo hero of the couple with their names in hand lettering, and canvas petals start falling. |
| **About 6.5–7 s** | **Content is readable.** |

### Why it feels good
1. **One photoreal object.** Embossed paper relief, a glossy wax seal with a soft contact shadow, and real light. It reads as a physical card, not a web page.
2. **Anticipation, then payoff.** The guest waits about 2 s with a gentle glint, the flap moves slowly (about 1.3 s), light builds (1.7 s), and the bloom covers the cut. Every motion is ease-in-out; nothing snaps.
3. **The guest's own names are on the object** in gold, stamped initials on the seal. It feels made for them.
4. **One focal point** at the centre the whole time. Soft cream palette with no contrast jumps, and the bloom hides the hard cut to the site.
5. **The reveal lands on a photo of the couple** with big hand-lettered Hindi names. That emotional payoff is what people remember.
6. On desktop it is framed like a card on a velvet table, not stretched.

### Where theirs is weak (our openings)
- Its weight: 1.0–2.7 MB of video only for the opening. Cache headers are `max-age=0, must-revalidate`.
- The opening is about 6.5 s to content, with no visible skip button. On slow phones the video stutters or never starts; the 8 s fallback then just fades.
- The text fades out instead of moving with the paper. The letter never comes out of the envelope; it bleaches to white.
- The opening has no sound: the envelope designs have no music at all, and the video is mute.
- The same stock plate is reused across five designs. The text overlay is fixed to that video and can't be re-styled.
- Video at 720p looks soft on 3x phones and on desktop.

## 2. Side by side
| Area | DigiScaleUp | Kalash (royal-temple, live today) |
|---|---|---|
| **Opening** | A 6 s photoreal envelope film with a synced DOM name and seal overlay and a bloom transition. 14 other designs each have their own film or CSS opener (doors, ribbon, scroll, gopuram). | A dark indigo loader with a clip-art diya and a "Tap to receive the blessing" pill. After the tap, a 0.6 s circle wipe cuts to the hero. There is no object, no build-up and no payoff (`COMPARE.jpg` column 2). |
| **Time until tappable** (4x CPU) | 1.3–1.6 s on 4G, 4.8 s on Fast 3G | 3.4 s on 4G, **10.0 s on Fast 3G** (the loader waits for the scenes) |
| **Tap to content** | About 6.5 s | About 0.6 s, which is fast but feels like a cut |
| **Motion** | CSS keyframes plus canvas petals, a shimmer sweep on titles, reveal-on-scroll, no GSAP. Simple and consistent. | Lenis plus scroll scenes (approach, temple, elephants, lotus pond). Richer, but with seams: dot strips and colour bands between scenes. |
| **Sound** | Full songs, 3–4.6 min, MP3 96 kbps, 1.8–3.3 MB, looped, started inside the tap. The envelope designs have none. | `shehnai-loop.wav`: 3 s, 8 kHz synthetic. `temple-bell.mp3` is a **712-byte placeholder** (also in git). There is no opening cue. |
| **Imagery** | AI-made photoreal couple hero and **one painting per event** (Haldi, Mehendi, Ghudchadi, Vivah, Ashirwad) with the event name hand-lettered in Hindi inside the art, in rounded arch frames. Venue photo. | Illustrated scenery (temple, path, peacocks, elephants, lotus pond). Events are text-only cards with date badges and no picture per event. |
| **Typography** | Hindi-first: Tiro Devanagari Hindi body at 14–16 px, titles 28–32 px, Yatra One and Rozha display, Cormorant for Latin. Large, consistent, one centre axis. | Cormorant, Pinyon Script, Cinzel and Jost (4 families). Cinzel labels at **9–10 px**, card text at 11–13 px on desktop. |
| **Alignment** | One centred mobile column everywhere, so very little goes wrong. Desktop is the same column. | Mostly centred, but the venue section mixes alignments. Orphans ("Phere", "IST"). The event buttons are crushed at 1440. |
| **Mobile** | Native-feeling: whole-screen tap, 44+ px buttons, scratch-heart date reveal, lightbox gallery. | Good structure, but the controls are 24–28 px, the footer covers "Share", and the tabs hide. |
| **Desktop** | A phone column on a pastel background. Lazy, but clean. | A real desktop layout (better idea), but under-scaled and with a full-width ₹999 bar. |
| **Lighthouse mobile** | /demo **62**, LCP 5.2 s, TBT 710 ms, 3.7 MB. /demo/envelope **62**, LCP 7.1 s, 4.1 MB. Home 65, LCP 4.6 s, 4.9 MB. TTFB 30 ms (Vercel edge). | /demo/royal-temple **63** in this run (71 earlier today), LCP 4.3 s, TBT 870 ms, 1.46 MB, **TTFB 690 ms** |
| **Accessibility** (Lighthouse) | 100 (demo) | 89 |
| **Onboarding** | Sign-up asks "Who are you?" (my own wedding / designer-seller / photographer-studio), then name, WhatsApp number, email and password. The editor is behind login. Card-photo OCR and voice-to-form are claimed in the WhatsApp blast but **not visible on any public page** (I did not sign up). The landing has a live "type the couple's names" box that re-renders every design card with those names, with "Open like a guest" on each. | Google login plus the editor. The template page shows the one template with no live name typing. |
| **Pricing** | Credits: 1 for ₹199, 5 for ₹799, 15 for ₹1,999. Studio unlimited: ₹1,499 a month, ₹5,999 for 6 months, ₹9,999 a year (fair use 30 a month). Couples: ₹199 Elegant, ₹399 Premium. Drafts are free, there is a 24-hour free trial site, and it stays live until 6 months after the wedding. | ₹999 per invite, manual UPI |
| **Reseller model** | A studio's name and WhatsApp on every invite ("Invitation by Sharma Photography"), an earnings calculator, and links per family name. | None. The referral is in the dashboard only. |
| **Languages and communities** | Hindi, English, Gujarati (Kankotri), Tamil and Telugu (Gopuram), Nikah (Bismillah), Sikh (Ik Onkar "royal"). Event names per language and community. | English and Hindi (Hindi coverage about 87%; `?lang=hi` is ignored) |
| **Features** | RSVP (name, yes/no, phone, message), a calendar button, a map per event, a scratch-to-reveal date, a countdown, a gallery lightbox, a WhatsApp share, petals, dress colours, the couple's own song and opening video upload. | RSVP, calendar, maps and venue tabs, countdown, gallery, dress code, shagun via UPI QR, music toggle, ?to= guest name, Hindi toggle. **We have more features; they have more feeling.** |

## 3. Our biggest gaps (in order)
1. **The opening.** No physical object, no build-up, no sound, no payoff. This is the 0/10 the owner feels.
2. **No real audio.** A 3 s synthetic WAV and an empty bell file.
3. **The first screen is slow.** 3.4 s on 4G and 10 s on Fast 3G before the tap is possible, because the loader waits for heavy scenes. Their tap screen shows in 1.3 s.
4. **No picture per event and no photo-led payoff.** Our events are text cards; theirs are paintings.
5. **Small type and leftover polish** (the 14 fixes from this morning): 9–10 px labels, orphans, crushed buttons, the footer overlap, mixed alignment in the venue section.
6. **A slower and harder production model.** They ship 15 designs from one engine with presets (colour swatch, symbol, opening, language). We have 8 template folders but only one works, with no shared config.

## 4. Where we beat them
- **A real-time layered envelope instead of a video:**
  - sharp at 3x and on desktop;
  - about 150 KB instead of 1 MB;
  - starts in 0 ms with no video decode;
  - the names are real text **printed on the letter that slides out and becomes the hero**, a shared-element move with no fade;
  - the seal cracks in two;
  - drag-to-open on the flap, plus haptics.
- **Sound designed to the frame:** the seal crack, paper flap, letter slide, shimmer and bell, then the shehnai fades in. They have silence.
- **About 3 s to content** instead of 6.5 s, with a visible Skip, a reduced-motion path and a short version for return visits.
- **Speed:** LCP under 2.5 s is realistic because the opening is SSR HTML plus one small texture. Theirs is 5–7 s.
- **Desktop:** a framed card on velvet, plus a real desktop layout after the opening.
- **A personal guest line on the envelope** ("For the Sharma family" from `?to=`), which they only do inside the page.
