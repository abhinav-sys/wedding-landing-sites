# Why polish keeps slipping, a faster loop, and where to get template art

## 1. Diagnosis: where we go wrong, with evidence

1. **The gates measure numbers, not what a guest sees.**
   - Each round "passed" on tsc, tests, a weight budget (≤1.2/1.5 MB) and a dark/flat-frame heuristic.
   - Nothing checked fonts, broken images, contrast, seams, the RSVP submit, music, WhatsApp links or Hindi.
   - Worse, the weight budget *caused* regressions:
     - the mobile hero dropped its toran, flag and urns
     - the temple went `lazy` (it is the LCP element)
     - `preview` was used to skip the loader and music so the QA shots were fast, and that leaked into /demo
2. **QA never walks the real user path.**
   - `qa-shots` clicks "Skip", runs with `navigator.webdriver` (so Lenis is disabled), uses a fast unthrottled network and takes viewport-only shots.
   - Auth shots cover only `/dashboard` and `/dashboard/[id]`, never new, wall, rsvps or referrals. That is how D05's unstyled pages shipped.
   - The Cursor smoke test said "0 console errors" while desktop had 5 × 404 hero images (the owner's "images missing").
3. **QA and deploy run different builds.**
   - QA uses `next build --webpack`. Deploy uses OpenNext/Turbopack. They render different fonts (D03), so the screenshots reviewed were not what clients get.
4. **Big-bang prompts with no per-item acceptance.**
   - `docs/` holds ~60k words. Single prompts run 7–7.3k words (`00-FOUNDATION`, `01-visual-upgrade`, `REFERENCE_UPGRADE`).
   - Each asks for a whole-page redesign. The agent spends hours, rewrites CSS wholesale (Phase 1 deleted `rt-script`, `kalash-foil` and the global `--kt-*` tokens with no visual diff) and self-reports success.
   - The reviewer reads the report plus a few screenshots, so small things drop out. That explains the "one prompt took 4 hours".
5. **No "first 10 seconds" standard.**
   - Competitors design the first frame (SSR, a brand colour, names, ambient motion at 1.5 s).
   - Our template is client-loaded, so the first impression on a real phone is "Loading invitation…" for 5–6 s.

## 2. The faster loop (target: 1 hour per round, reviewer time 10 min)

1. **One command, `npm run qa:visual`** (spec in ANTIGRAVITY_FIX_PROMPT.md §3):
   - Turbopack prod build, the real path (loader → CTA → Lenis scroll), 390 throttled and 1440 viewports.
   - Output: **one contact sheet + `defects.json`**. Exit 1 on any P0.
   - Checks: 4xx and blank images, font variables resolved, undefined classes, contrast, overflow, fixed-element overlap, SSR hero present, throttled LCP <3 s, flat bands, RSVP success, valid wa.me, music playing, Hindi coverage.
2. **Rounds of ≤15 items**, each with: ID, file(s) it may touch, acceptance (an automated check name) and a 6-minute timebox. No redesign items mixed into fix rounds.
3. **The reviewer reads only `sheet.jpg` + `defects.json` + the report table.** If a defect is visible on the sheet but not in the JSON, add a check for it first, then fix. That way each lesson becomes a permanent gate.
4. **Baseline diff.** Keep the last accepted sheet in `qa/baseline/`. Any CSS or asset deletion needs a pixel diff under 1% on unaffected frames.
5. **Perfect one template first**, as the owner said. Only after `defects.json` stays empty for 2 rounds, start template #2 from the sourcing list below, reusing the same scene engine and checks.

## 3. Template sourcing shortlist (links were checked on 8 Dec 2026)

### Licensed packs (fastest path to more art)

| Source | Link | Price | Licence notes for a SaaS template |
|---|---|---|---|
| Envato Elements | https://elements.envato.com/graphics/indian+wedding · pricing https://elements.envato.com/pricing | Subscription (price on the pricing page; not recorded here) | One licence per end project. Items must be *incorporated* and not extractable or redistributable as-is. Selling the same template to many couples counts as a "template product" (risky). The Licence FAQ at https://help.elements.envato.com/hc/en-us/articles/360000629346-Envato-Elements-License-FAQ was confirmed via search (curl got 403). **Use for layers composited into our own scenes, not as the whole design.** |
| Freepik (rebranded "Magnific") | https://www.freepik.com/free-photos-vectors/indian-wedding-illustration · terms https://www.freepik.com/legal/terms-of-use · pricing https://www.freepik.com/pricing | Free (attribution) / Premium | Their terms say that for templates or products sold to multiple clients, the resource must be a *secondary* element of the design. OK for motifs and borders; **not OK** as the main scene of a resold template. |
| Creative Market | https://creativemarket.com/licenses/terms/v2 · https://support.creativemarket.com/hc/en-us/articles/360031367014-Templates-Use-Cases | Per item (varies); Extended licence costs more | Standard licence: one end product and ≤500 sales. **Extended licence needed** for unlimited sales. No reselling the files themselves. (Both pages got a 403 from curl; content confirmed via search.) |

### Motion

| Source | Link | Licence |
|---|---|---|
| LottieFiles | https://lottiefiles.com/free-animations/wedding · licence https://lottiefiles.com/page/license | Lottie Simple License: free commercial use, no attribution needed. You may not use it to build a competing animation library. Good for diya flames, petals, a ring/“shubh” sparkle and an RSVP success burst. |
| Rive Marketplace | https://rive.app/marketplace/ · https://rive.app/docs/community/marketplace-overview | Community files are CC BY 4.0, so **attribution is required** (put it in the footer credits or `ASSET_LICENSES.md`). Good for an interactive envelope or seal open. |

### AI art pipeline (own the art, consistent style)

1. **Generate plates.** Use one of these, then lock a style reference and the palette:
   - Midjourney (ToS https://docs.midjourney.com/hc/en-us/articles/32083055291277-Terms-of-Service): you own the outputs; a Pro/Mega plan is needed if company revenue is >US$1M/yr.
   - Adobe Firefly (https://www.adobe.com/products/firefly.html): marketed as "safe for commercial use", with IP indemnity on enterprise plans.
   - Recraft (https://www.recraft.ai/pricing): good for vector motifs and consistent styles.
2. **Transparent layers.** LayerDiffuse https://github.com/lllyasviel/LayerDiffuse (Apache-2.0) generates foreground layers with real alpha. It avoids the grey-box problem (D09).
3. **Cut-outs.** BiRefNet https://github.com/ZhengPeng7/BiRefNet (MIT) for the couple, urns and toran.
4. **Optimise.** Use the existing `scripts/optimize-art.mjs` (AVIF/WebP, real widths only). qa:visual checks alpha corners and 4xx.

### Open-source invite repos (for patterns, not art)

| Repo | Licence | What to borrow |
|---|---|---|
| https://github.com/Pepryan/wedding-invitation | MIT | WhatsApp RSVP, guest link generator, QR check-in, .ics |
| https://github.com/Holymaiden/wedding-app | MIT | envelope-opening flow, music consent pattern |
| https://github.com/kerenkok10/Weddingly-Free | MIT | section structure, simple gallery |
| https://github.com/wzulfikar/nextjs-wedding-invite | **No licence: do not copy code** | reference only |

MIT means the licence notice must be kept if code is copied.

### Not verified

- Pixabay licence page (curl got a 403).
- The Recraft custom-styles doc URL (404).
- Exact INR prices: check them at checkout.
