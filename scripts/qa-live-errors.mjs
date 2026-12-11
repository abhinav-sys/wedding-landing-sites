#!/usr/bin/env node
/**
 * Kalash Workers 10 ms CPU & Live Error Guard (npm run qa:live-errors)
 * Sends 60 sequential GET requests to each live route.
 * Fails if any response is not 2xx/3xx or the body contains 1102 / Worker exceeded / Internal Server Error.
 */
const BASE_URL = (
  process.argv[2] ||
  process.env.KALASH_QA_URL ||
  "https://kalash.kalash-weddings.workers.dev"
).replace(/\/$/, "");

const COUNT = Number(process.env.KALASH_LIVE_ERRORS_COUNT || 60);
const ROUTES = ["/", "/demo/royal-temple", "/login", "/dashboard"];
const ERROR_PATTERNS = [/1102/, /Worker exceeded/i, /Internal Server Error/i];

async function checkRoute(route) {
  const url = `${BASE_URL}${route}`;
  const tally = {
    route,
    total: COUNT,
    ok: 0,
    badStatus: 0,
    errorBody: 0,
    networkError: 0,
    statuses: {},
    failures: [],
  };

  for (let i = 1; i <= COUNT; i++) {
    try {
      const res = await fetch(url, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(15_000),
        headers: {
          "user-agent": "kalash-qa-live-errors/1.0",
          "cache-control": "no-cache",
          connection: "close",
        },
      });
      const status = res.status;
      tally.statuses[status] = (tally.statuses[status] || 0) + 1;
      const body = await res.text();

      const is2xxOr3xx = status >= 200 && status < 400;
      const matchedPattern = ERROR_PATTERNS.find((re) => re.test(body));

      if (!is2xxOr3xx) {
        tally.badStatus += 1;
        if (tally.failures.length < 5) {
          tally.failures.push({ req: i, status, reason: "non-2xx/3xx" });
        }
      } else if (matchedPattern) {
        tally.errorBody += 1;
        if (tally.failures.length < 5) {
          tally.failures.push({
            req: i,
            status,
            reason: `matched ${matchedPattern}`,
          });
        }
      } else {
        tally.ok += 1;
      }
    } catch (err) {
      tally.networkError += 1;
      if (tally.failures.length < 5) {
        tally.failures.push({
          req: i,
          status: 0,
          reason: String(err).slice(0, 120),
        });
      }
    }
  }

  return tally;
}

async function main() {
  console.log(
    `qa:live-errors: hitting ${ROUTES.length} routes x ${COUNT} sequential GETs on ${BASE_URL}`,
  );
  const results = [];
  let failed = false;

  for (const route of ROUTES) {
    const r = await checkRoute(route);
    results.push(r);
    const pass = r.ok === r.total;
    if (!pass) failed = true;
    console.log(
      `  ${pass ? "PASS" : "FAIL"} ${r.route.padEnd(20)} ok=${r.ok}/${r.total} badStatus=${r.badStatus} errorBody=${r.errorBody} netErr=${r.networkError} statuses=${JSON.stringify(r.statuses)}`,
    );
    if (r.failures.length > 0) {
      console.log(`    sample failures: ${JSON.stringify(r.failures)}`);
    }
  }

  if (failed) {
    console.error("qa:live-errors FAILED");
    process.exit(1);
  }
  console.log("qa:live-errors PASSED");
}

main();
