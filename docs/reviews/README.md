# Review gate

Every track (Cursor or Antigravity) ends by writing `docs/reviews/<track>-REPORT.md` and stopping. Nothing is merged until the planner (Grok) has reviewed it.

Template:
```
# <track> — REPORT
Tool: Cursor | Antigravity · Worktree: ..\kalash-wt-<track> · Branch: track/<track> · Port: <port>
## What changed (files, grouped by feature)
## Design match (page → docs/design/pages/<page>/ … → screenshot path of the built page at 390x844 and 1440x900, in docs/reviews/shots/<track>/)
## Results (paste the tail of each): npm run typecheck · npm run lint · npm test · npm run build · (if invite touched) qa:shots / qa:weight
## Known issues / not done
## Change requests raised (docs/change-requests/<track>.md)
## Commit(s) on the track branch (local only, not pushed)
```
