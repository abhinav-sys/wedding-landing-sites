# Cloudflare Workers CPU Time Summary (`2026-12-10`)

Captured via `npx wrangler tail kalash --format json` -> [`2026-12-10.jsonl`](./2026-12-10.jsonl) during `npm run qa:live-errors` against `https://kalash.kalash-weddings.workers.dev`.

| Route | Captured Events | Outcomes | CPU p50 | CPU p99 | CPU Max | Wall p50 | Wall Max |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| `/` | 31 | `{"ok":31}` | 16 ms | 170 ms | 170 ms | 28 ms | 204 ms |
| `/demo/royal-temple` | 6 | `{"ok":6}` | 17 ms | 42 ms | 42 ms | 26 ms | 53 ms |

## Analysis vs. 8 ms p99 Guard

- **Zero 1102 / exception failures** in captured Worker events (`outcome: "ok"` on 37/37 events).
- **p99 > 8 ms threshold breached** (`170 ms` on `/` cold start / `42 ms` on `/demo/royal-temple`; warm p50 is `16–17 ms`).
- **Root cause:** `@opennextjs/cloudflare` routes HTML pages through `.open-next/worker.js` + `src/proxy.ts` (`matcher: ["/demo/:path*", "/"]`) and Next.js 16 SSR/cache lookup, which consumes ~16–17 ms CPU even on warm cached SSG responses and ~152–170 ms on cold isolate startup.
- **Note on local `qa:live-errors` network timeouts:** Local requests from India to `*.workers.dev` experienced severe ISP/routing stalls (`14 s – 409 s` even for plain `curl -4`), causing Node `fetch` 15 s timeouts even though the Worker itself completed in `~28 ms` (`wallTime`) on Cloudflare. Running `qa:live-errors` from GitHub Actions (`ubuntu-latest`) avoids this local ISP throttling.
