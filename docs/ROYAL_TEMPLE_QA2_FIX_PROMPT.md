Royal-temple only. Don't change other templates. Commit 451c140 fixed registration, pins, the night intro and the jharokha. Remaining defects from QA round 2 (production build, /demo/royal-temple, 390x844 and 1440x900):

1) Dark gaps between scenes (highest priority)
Every scene fades its own root to opacity 0 before its pin ends, so the dark page background shows for 1–2 viewports between scenes:
- src/components/cinematic/Scene.tsx (mandap, lotus-pond): fade-out starts at progress 0.75 ((progress - 0.75)/0.25), and the scene scales up to 1.18.
- ApproachScene.tsx, InvitationScene.tsx, CelebrationsScene.tsx: sceneOpacity fades when p > 0.88.
Fix: keep each scene fully opaque and pinned until the next scene covers it.
- Remove the exit fade on scene roots, or start it only in the last ~3% of the pin.
- Make consecutive scenes overlap: give the next scene's pin start "top bottom" or a negative offset, and let it slide/crossfade over the previous one.
- Alternatively use pinSpacing: false with an explicit spacer.
- Remove the scale-up on exit in Scene.tsx, or keep it only if opacity stays at 1.
- After the pond, the RSVP button and "Will you bless us?" stay on a dark screen. Fade the overlay together with the art, or keep the pond visible until the story section scrolls over it.
Check: scroll slowly through the whole page. No frame may be mostly dark background. Worst case now: desktop y≈8190–10395 after the mandap.

2) Mobile demo header overlaps scene tops (src/app/demo/[templateId]/page.tsx sticky header, src/components/wedding/MusicToggle.tsx)
On 390 wide the music button (fixed right-4 top-[4.25rem]) sits on top of the "Use this" button and is cut off at the right edge. The sticky demo header also covers scene titles: on the mandap scene "Saat Phere" is cut in half. For royal-temple, offset the music button below the demo header (or hide it on demo), and add the demo-header height as top padding/offset to scene title overlays so "Saat Phere", dates and subtitles sit fully below it.

3) Title contrast
- "Mehendi, Sangeet & the Pheras" (CelebrationsScene titleRef) is pale on the bright sky. Use a deeper maroon/antique-gold tone or a soft text shadow.
- "The Celebrations" on the parchment panel is pale gold on parchment. Use antique gold #8B693B or maroon, keeping the foil clipped to the text.

4) Mobile opening framing (ApproachScene s1 layers)
Right after the intro ends, on 390x844 the temple sits too low (only its top shows) and the urns/florals are missing. Later in the scroll it frames correctly. Set the initial s1 layer positions so the opening matches docs/art-previews/royal-temple/opening_mobile_390x844.png at progress 0.

5) Hydration
React error #418 (hydration mismatch) still fires in production on /demo/royal-temple. Find the server/client difference in DarshanIntro or the demo page (sessionStorage, dates, random values) and fix it.

6) Weight
Mobile transfer is about 3.4 MB (images 2.5 MB) against the ~1.2 MB mobile art budget. Check that mobile gets the -m / smaller-width AVIF variants and lazy-loads scenes 3–6.

Then run typecheck, lint, tests and build, and commit (don't stage the unrelated uncommitted Cloudflare/OpenNext files).
