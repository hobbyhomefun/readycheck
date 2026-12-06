# Codegeist 2026 — research notes (checked 2026-12-06)

Source: the live Devpost page (codegeist2026.devpost.com, crawled 2026-12-06)
plus two independent summaries of the official rules (Youth Works Hub,
Tierones) that agree with it.

## The basics
- Sponsor Atlassian; administered by Devpost. Fully online, free to enter.
- Submission window: Oct 27, 2026 9:00 AM PT – **Dec 22, 2026 12:00 PM PT**
  (= 2:00 PM CST, matching the deadline in the task brief).
- Judging Jan 5 – Feb 3, 2027; winners on/around Feb 15, 2027.
- Theme: "Build with context. Ship with confidence." — apps that use
  Atlassian's connected context (Teamwork Graph, Rovo) to help teams decide
  and act.

## What must be built
- An app on **Atlassian Forge** integrating with at least one of: Jira,
  Confluence, Jira Service Management, Bitbucket, Teamwork Graph, Rovo.
- One category: **Apps for Software Teams**, **Apps for Business Teams**, or
  **Apps for Specialized Industries**.
- Existing apps qualify only if updated/rebuilt on Forge after Oct 27, 2026
  with at least one Forge module. (ReadyCheck is new, so no issue.)
- Forge LLMs optional; no credits provided. Rovo is the suggested AI route.

## Prizes ($120,000 total)
- Per category: 1st $15,000 (+ 2 Team 2027 tickets), 2nd $8,000, 3rd $5,000.
- Bonus tracks, $1,500 × 6 winners each: Best Agents (Rovo/assignable —
  needs a `rovo:agent`/`rovo:agentConnector` module, or reusable
  `rovo:skill`/`rovo:action` modules), Best app with Atlassian MCP
  (Forge app exposing an MCP server), Best Teamwork Graph integration,
  Best Marketplace-published app (listing link or review ticket).
- A project can win at most one category prize + one bonus prize.
- First 300 eligible submissions get a swag pack (max 4 per submission).

## What to submit (Devpost form)
1. **Access** — an installation link judges can use to install the app on
   their own test site, plus setup instructions. Created from the Developer
   Console (app deployed to production + sharing enabled). Trap noted by a
   past-winner guide: an app whose manifest carries a license, or that has
   been submitted for Marketplace listing, cannot be shared this way —
   share from a clean, unlicensed copy if needed.
2. **Demo video** — public YouTube, **under 5 minutes**; must also show any
   bonus-prize specifics. Judges are not required to watch past 3 minutes,
   so the full story must land in the first 3.
3. **Category + bonus prizes** being entered.
4. **Explanation** — how the project meets the Forge technology requirement.
5. A public code repo is **not** required by the rules.

## Judging (after a pass/fail theme-and-tech screen)
Five equally weighted criteria (20% each):
- **Technological Implementation** — genuine, working, non-trivial; not a
  shallow wrapper or one hardcoded demo path.
- **Design** — complete, coherent product experience.
- **Potential Impact** — credible, specific problem for a real audience,
  actually addressed by what's demonstrated.
- **Innovation/Idea** — creative, novel, different from existing concepts.
- **Presentation** — video shows the project working end-to-end; pitch is
  clear about problem, audience, and why it matters.

## Eligibility
- Individuals (age of majority where they live), teams, organizations.
- Excluded territories include Brazil, Quebec, Russia, Belarus, Crimea,
  Cuba, Iran, North Korea, Myanmar, Sudan, Syria. The US is eligible.
- Atlassian/Devpost staff and families excluded.

## Implications for this entry
- Category fit: ReadyCheck serves ops/business users of Jira (support,
  ops, small-business teams) → **Apps for Business Teams**.
- Bonus fit: ReadyCheck ships a reusable `rovo:action` + `rovo:skill` →
  **Best Agents** track, with no extra build cost.
- The hard gate is the installation link: it requires Jayden's own
  Atlassian developer account (free) — see SUBMISSION.md "Still needed".
