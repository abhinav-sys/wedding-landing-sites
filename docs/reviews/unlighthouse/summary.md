# Unlighthouse Summary (`https://kalash.kalash-weddings.workers.dev`)

Scanned 29 discovered URLs via `npm run qa:unlighthouse` on 2026-12-12 against the live Worker (pre-deploy build; before today's zero-`zod` bundle fix was deployed).

| Route | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 0.65 | 1.00 | 1.00 | 1.00 | 1.73 s | 0.000 | 1,330 ms |
| `/demo/royal-temple` | 0.56 | 1.00 | 1.00 | 1.00 | 3.99 s | 0.000 | 1,053 ms |
| `/templates` | 0.72 | 0.98 | 1.00 | 1.00 | 2.37 s | 0.000 | 1,226 ms |
| `/login` | 0.88 | 1.00 | 1.00 | 1.00 | 1.06 s | 0.000 | 462 ms |
| `/terms` | 0.99 | 1.00 | 1.00 | 1.00 | — | — | — |
| `/privacy` | 0.94 | 1.00 | 1.00 | 1.00 | — | — | — |
| `/refunds` | 0.92 | 1.00 | 1.00 | 1.00 | — | — | — |
| `/about` | 0.79 | 0.98 | 1.00 | 1.00 | — | — | — |
| `/contact` | 0.64 | 0.98 | 1.00 | 1.00 | — | — | — |
| `/demo/minimal-floral` | 0.68 | 0.95 | 1.00 | 1.00 | — | — | — |
| `/demo/rajasthani-palace` | 0.63 | 1.00 | 1.00 | 1.00 | — | — | — |
| `/demo/kerala-temple` | 0.52 | 0.95 | 1.00 | 1.00 | — | — | — |
| `/demo/lotus-pond` | 0.49 | 1.00 | 1.00 | 1.00 | — | — | — |
| `/demo/peacock-garden` | 0.49 | 1.00 | 1.00 | 1.00 | — | — | — |
| `/demo/anand-karaj` | 0.48 | 0.95 | 1.00 | 1.00 | — | — | — |
| `/demo/mughal-marble` | 0.44 | 0.95 | 1.00 | 1.00 | — | — | — |
| `/dashboard/new?template=*` | 0.97–0.98 | 1.00 | 1.00 | 1.00 | — | — | — |

## Notes

- Accessibility (`0.95–1.00`), Best Practices (`1.00`), and SEO (`1.00`) pass across all 29 scanned routes.
- Live `demo/*` TBT/Performance on the deployed Worker reflects the older client bundle prior to moving `zod` schema parsing out of kernel template defs (`KernelRender` / `_factory.ts`) as well as cross-ISP latency to `*.workers.dev`.
