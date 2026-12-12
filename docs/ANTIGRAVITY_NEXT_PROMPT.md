# Kalash — FIRST-CLASS DESIGN RUN (no questions)

Repo `abhinav-sys/wedding-landing-sites` · branch `cursor/production-saas-6248` · live `https://kalash.kalash-weddings.workers.dev` · Next 16 + CF Workers.  
**Goal:** raise invite+product from ~1/10 to first-class. Design is the product.  
**Read first:** `.agent/skills/kalash-design/SKILL.md` + `.agent/skills/kalash-template-pipeline/SKILL.md` + `.agent/skills/frontend-design/SKILL.md`. Obey them.

Hard: no secrets; abhinav-sys only; manual UPI; no paid plans; no Razorpay/Cashfree; **do not loosen QA gates**; same-build QA as deploy (`next build --webpack` / OpenNext); 1 commit/item; screenshots BEFORE/AFTER at **390×844 + 1440×900** in `qa-out/next/<n>-<slug>/`; push every 3–4; report `docs/reviews/NEXT-REPORT.md`.

---

## DESIGN LAW (copy into every decision)

### Two systems — never cross-contaminate
| | Product (`product.css`) | Invite (`[data-template]`) |
|---|---|---|
| Fonts | Inter + Fraunces | Cormorant, Pinyon, Cinzel/Marcellus, Jost, Tiro |
| Surfaces | `#FBF8F3` / `#FFF` | cream `#FFF6E5` / parchment `#F6EEDB` + illustrated scenes |
| Accent | maroon `#7A1F2B` · gold `#C99A3B` | maroon `#7A1F2B` · gold `#B8801A`/`#F2C45A` · ink `#2B1418` |

### Royal-temple type (exact px — `rt-system.css`)
display **56/80/104** · h2 **36/48/64** · h3 **28/32/36** · lead **20/22/24** · body **16/17/18** · label/caption **≥13/14/14**  
gutter **20/32/48** · container **/720/1200** · narrow **/640/720** · sec-py **64/96/128** · space 4→128  
`.rt-head` = centered section titles. Classes only — no one-off font sizes.

### Composition
- First viewport = **one** composition: names/brand dominant, 1 line support, 1 CTA group, full-bleed art. No cards/stats/chips in hero.
- One job per section. One alignment per section. Art is the story; flat bands ≤40px.
- Event colour worlds: Haldi yellow · Mehendi green · Sangeet rose · Pheras crimson · Reception plum.
- Motion: envelope = hero moment; then 2–3 GSAP beats max; honour `prefers-reduced-motion`.
- Forbidden AI slop: purple glow SaaS, generic cream+terracotta kit, Inter on invites, pill clusters, floating hero badges, crushed button text, orphan last words.

### UX floor
44×44 hits · sticky never covers CTA · `text-wrap:balance/pretty` · IST nowrap with time · `?lang=hi` + `<html lang>` · contrast ≥4.5:1 on labels.

---

## WORK ORDER

### D1 — System lock (royal-temple)
Apply `.rt-*` + tokens to Story/Events/Countdown/Venue/Family/Dress/Gallery/Shagun/RSVP/Footer. Kill mixed alignment, crushed desktop event CTAs, footer-over-Share, ghost seams/plates, washed captions. Match `docs/targets/item5-*.png`.

### D2 — Envelope → scroll film (feel)
Opening must feel physical (paper, seal, flap) at 390+1440; open CTA ≤3s Fast-3G; below-fold lazy. Contact sheet of open + first 3 scenes.

### D3 — Desktop 1440 invite scale
Labels ≥13–14; invitation card vertically balanced (no 80px empty); “Use this invite” = centred pill max ~560px ≥1024px; no orphans (“Phere”, “IST”, family names).

### D4 — Product surfaces to same bar
Landing hero: brand-first, live preview honest; `/pricing` real route or redirect; `/templates` editorial not card-grid junk; login/dashboard parchment→product tokens already — fix leftover invite fonts/classes; empty/loading/error states.

### D5 — Perf that serves design
Invite Lighthouse mobile perf ≥80, home ≥85, TBT ≤300ms; zod off client; lazy framer/scenes; `qa:size` green. Beauty that won’t load is not first-class.

### D6 — Template pipeline ready (not 7 new templates yet)
Prove factory: `template:check royal-temple` green; document DNA table in pipeline skill applied to draft folders (tokens stub per draft id); keep drafts `listed:false`. **Do not** ship a second live template until D1–D5 pass visual review.

### D7 — Gate + deploy
`typecheck lint test build` → `qa:visual-regress qa:a11y qa:size` → `deploy:cf` → `qa:live-errors` + Lighthouse numbers in report + `qa-out/next/SUMMARY.jpg`.

---

## Template DNA (when promoting later — do not invent new stacks)

| id | World |
|---|---|
| peacock-garden | teal/emerald + gold filigree |
| rajasthani-palace | sandstone + indigo night + brass |
| kerala-temple | lamp-gold + teak + green |
| lotus-pond | blush + mist teal |
| minimal-floral | ivory + charcoal botanical |
| anand-karaj | saffron + navy, restrained |
| mughal-marble | marble + jade inlay |

Scaffold: `npm run template:new <id>` → unique `[data-template]` CSS + art pack + EN/HI → `template:check` → screens → then `live`.

---

## Done = first-class when
Phone guest opens envelope and feels a real invitation (not a website); desktop invite reads large and calm; product shell looks like a premium studio tool; zero layout defects at 360/390/1440; Hindi parity; CI green; honest “still not perfect” list in `docs/reviews/NEXT-REPORT.md`.
