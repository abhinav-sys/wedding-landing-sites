# Running Kalash prompts in Google Antigravity

Antigravity runs: **page audit**, **03 templates**, **05 marketing**. Cursor runs 00, 01, 02, 04, 99. See `docs/cursor-prompts/00-MASTER_PROMPT.md` → "ROUND 2 — Who runs what".

1. Make sure the round-2 docs commit exists on the base branch (master prompt, step "Before the five tracks start") and Foundation is merged (not needed for the audit).
2. Create the worktree in PowerShell from the repo root, e.g.
   `git worktree add ..\kalash-wt-templates -b track/templates cursor/production-saas-6248`
   (use `kalash-wt-marketing` / `track/marketing`, or `kalash-wt-audit` / `track/audit`).
3. In Antigravity: Open Folder → that worktree. Start a new agent conversation in the Agent Manager (one conversation per track; Planning mode recommended so it shows a plan/Artifacts first).
4. Paste the **entire contents** of the prompt file (`01-page-audit.md`, `03-templates.md` or `05-marketing.md`). Approve terminal commands as it asks; allow the browser only for `http://localhost:<port>`.
5. Do not let it touch other worktrees, push, open PRs, change git identity, or read `.env.local` / `.dev.vars`.
6. When it finishes it writes `docs/reviews/<track>-REPORT.md` — paste that file (or its path) back to the Grok chat for review.

Terminology in the shared track prompts: "Cursor agent / Cursor window" = your Antigravity agent conversation; "Figma MCP" = ignore; everything else (npm scripts, Playwright, ports) is identical.
