# Kalash: plan to a production-ready site

## Where things stand

**Passing:** production build, lint, type check, 77 tests.

**Built:** Royal Temple, 8 standard templates, 4 new 3D designs (Deepotsav Ghat listed; Banyan Vows, Monsoon Courtyard, Saffron Caravan unlisted), `templates` table with an admin tab (database migrations 010 to 012 applied).

**Broken or missing** (read in the code):

| Problem | Effect | Severity |
|---|---|---|
| UPI QR always asks for ₹1,499 (`api/payments/upi-qr`) | A ₹299 buyer is overcharged, a ₹2,999 buyer underpays | Blocks launch |
| Templates page, home pricing, dashboard and wizard show a fixed ₹1,499 | Price shown differs from price set | Blocks launch |
| Templates page reads the code list, not the database | Admin edits do not show | High |
| No categories or filters | Hard to browse | High |
| Nothing committed (87 changed files) | One mistake can lose the work | High |
| RSVP form is English only | Hindi view is half translated | Medium |
| New designs look basic | Hard to sell at ₹2,999 | High |
| Deepotsav Ghat (lamps on a river at dusk) is close in idea to the reference's Kosi Sunrise | Looks derivative | Medium |

## Phases

### Phase 1: money is correct (about 30 minutes of my work)
- One server function gives the price of a wedding; UPI, Razorpay, receipts, dashboard and admin all use it.
- Tests for ₹299, ₹1,499, ₹2,999 and referral discounts.
- Commit the work on a branch.

### Phase 2: dynamic categories and storefront (about 45 minutes)
- `tiers` table: name, price, description, feature list, order, active. Templates point to a tier; a template may override the price.
- Admin: add, rename, reprice and reorder categories with no code change.
- Templates page: category tabs, search, sort by price, large preview cards, "new" and "popular" marks.
- Home pricing: one card per active category, read from the database.

### Phase 3: make the designs beautiful (about 1 to 2 hours)
Shared upgrades, so every design benefits:
- Soft glow, warmer lighting and depth haze.
- Three layers in every scene: framing in front, subject, distant landscape.
- Ornamental frame, script lettering for names, decorated buttons.
- Constant gentle motion: petals, birds, light.
- A richer opening moment with sound.

Then redo the four 3D designs, and change Deepotsav Ghat so it no longer resembles the reference.

**Decision needed for painted styles.** Illustrated looks with painted couples need artwork. Code alone cannot reach that. Options: you commission an illustrator, or supply generated art you have the rights to. I then build the layering and motion around it.

### Phase 4: launch checks (about 45 minutes, plus your testing)
- RSVP in Hindi; RSVP visible in the dashboard; editor preview.
- Speed on a mid-range Android phone (yours), reduced motion, no-3D fallback.
- One real payment by UPI and one by Razorpay, done by you.
- Security review, share images, sitemap, terms and refund text matching the new prices.
- Deploy, then check the live site.

### Phase 5: more designs (after launch)
Batches of 3, about 30 minutes of building each, following `TEMPLATE_DESIGN_PLAN.md`.

## Fastest route

Launch with what sells: Royal Temple, the 8 standard templates and 4 upgraded 3D designs, 13 in all. That is phases 1 to 4, roughly 3 to 4 hours of my working time plus your reviews and testing. The other designs follow while the site earns. Estimates are rough.

## Working in parallel

After phase 1 is committed, the storefront (phase 2) and the design upgrades (phase 3) touch mostly different files and can run in separate sessions.

## Done means
- Shown price equals charged price everywhere.
- Every listed design passes the checklist in `TEMPLATE_DESIGN_PLAN.md`.
- Categories and prices are editable from admin.
- Build, lint, types and tests pass, and the live site has been checked.
