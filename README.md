# ReadyCheck — Is this ticket actually ready?

A Forge app for Jira that scores any issue's **readiness for development**
out of 100, shows exactly what's missing, and generates a type-aware
"definition of ready" checklist — right inside the issue, and inside Rovo.

Built for **Codegeist 2026** (Apps for Business Teams; Best Agents bonus).

## Why

Work stalls in refinement because tickets arrive half-written: no acceptance
criteria, no estimate, no owner. ReadyCheck turns the team's definition of
ready into an automatic, explainable score, so gaps get fixed *before* the
sprint — not discovered during it.

## What it does

- **Jira issue panel** — score (0–100), verdict (Ready / Almost there /
  Needs work / Not ready), a per-check breakdown with plain-language hints,
  and a definition-of-ready checklist tailored to the issue type
  (Bug / Story / Task / Epic).
- **Rovo action** (`Assess issue readiness`) — any Rovo agent can ask
  "How ready is ABC-123?" and get the score, gaps, and checklist back as a
  tool result.
- **Rovo skill** (`Readiness Coach`) — guides Rovo to run the assessment,
  explain the gaps, and help draft fixes without inventing estimates,
  owners, or dates.

## The score

Eleven weighted checks (weights sum to 100): substantive description (18),
acceptance criteria (16), estimate (10), owner (10), due date (8),
labels/component (8), links/parent (8), subtask breakdown (8), priority (6),
clear summary (4), supporting evidence (4). The engine is pure JavaScript
(`src/lib/readiness.js`) — no Forge dependencies — so it is unit-tested
locally and behaves identically in the demo, the panel, and the Rovo action.

## Try it locally (no Atlassian account needed)

```bash
npm test        # 11 unit tests for the scoring engine and checklist
npm run demo    # scores 3 sample Jira issues and prints full reports
```

## Deploy to your own Atlassian site (the only step needing an account)

You need: Node.js 20+, the Forge CLI, and a free Atlassian Cloud developer
site (https://developer.atlassian.com — "Get started" / create a developer
site).

```bash
npm install -g @forge/cli
forge login                 # uses your Atlassian account + API token
cd readycheck
npm install
forge register              # assigns the real app ID into manifest.yml
forge lint                  # validate the manifest (incl. rovo blocks)
forge deploy
forge install --site <your-site>.atlassian.net --product jira
```

Then open any Jira issue — the **ReadyCheck** panel appears on the right.
Ask Rovo "How ready is <ISSUE-KEY>?" to see the action work.

> Story points are read from `customfield_10016` (the default on most Jira
> Cloud sites). If your site uses a different field, change it in
> `src/resolvers/index.js` (`ISSUE_FIELDS`) — time estimates are also
> accepted as an estimate.

## Sharing the app with Codegeist judges

Per the hackathon rules, judges install via an **installation link**:
deploy to the production environment, then in the Atlassian Developer
Console open the app → **Distribution** → enable sharing → copy the
installation link into the Devpost submission. (If the app is ever given a
Marketplace license in its manifest, sharing is blocked — share from a
clean copy of the app instead.)

## Project layout

```
manifest.yml            Forge modules: issue panel, action + Rovo skill
src/index.js            Function handlers (resolver + action)
src/resolvers/index.js  Jira fetch + resolver definitions
src/lib/readiness.js    Scoring engine (pure, tested)
src/lib/checklist.js    Type-aware checklist generator (pure, tested)
src/frontend/index.jsx  UI Kit issue panel
src/skills/readiness-coach/SKILL.md  Rovo skill instructions
demo/                   Local demo + sample issues (REST-shaped JSON)
test/                   Node unit tests
```

## License

MIT.
