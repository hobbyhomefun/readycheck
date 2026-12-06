# Devpost submission pack — ReadyCheck (Codegeist 2026)

**Status: built, NOT submitted, NOT registered.** Everything below is
copy-paste ready for the Devpost submission form. The only missing pieces
are the ones under "Still needed" — they require Jayden's own Atlassian
account and about 20 minutes.

---

## Project title

**ReadyCheck — Is this ticket actually ready?**

## Tagline (one line)

ReadyCheck scores every Jira issue's readiness for development out of 100,
shows exactly what's missing, and hands the team a definition-of-ready
checklist — in the issue panel and inside Rovo.

## Category

**Apps for Business Teams** (primary)

## Bonus prize entered

**Best Agents — Rovo/Assignable agents**: ReadyCheck ships a reusable
Forge `action` ("Assess issue readiness") plus a `rovo:skill`
("Readiness Coach") that any Rovo agent can invoke as a tool.

## Built with (Devpost tag field)

Atlassian Forge, Jira Cloud REST API, Forge UI Kit, Forge Resolver, Rovo
Actions, Rovo Skills, Node.js, JavaScript, React

## Full description (paste into "Description")

### Inspiration

Every team has lived this sprint: a ticket gets picked up, and only then
does anyone notice it has no acceptance criteria, no estimate, and a
one-word description — "Fix." Refinement meetings exist to catch exactly
this, but they don't scale, and the checklist in the team wiki is honoured
mostly in the breach. We wanted the definition of ready to check *itself* —
automatically, on every issue, in the place where the work already lives.

### What it does

ReadyCheck is a Forge app for Jira that scores any issue's readiness for
development out of 100 and explains the score:

- **Eleven weighted checks** — substantive description (18), acceptance
  criteria (16), estimate (10), owner (10), due date (8), labels/component
  (8), links to related work (8), subtask breakdown (8), priority (6),
  clear summary (4), supporting evidence (4).
- **An issue panel** showing the score, a verdict (Ready / Almost there /
  Needs work / Not ready), a per-check breakdown with plain-language hints,
  and a progress bar.
- **A type-aware definition-of-ready checklist** — a Bug is asked for
  reproduction steps and environment; a Story for user-story form and
  testable acceptance criteria; a Task for steps, owner, and dependencies.
- **A Rovo action** — "Assess issue readiness" — so anyone can ask Rovo
  *"How ready is SHOP-214?"* and get the score, the gaps, and the checklist
  back as a tool result, plus a **Rovo skill** ("Readiness Coach") that
  teaches Rovo to explain the gaps and help draft fixes without inventing
  estimates, owners, or dates on the team's behalf.

The demo tells the story in three issues: a bare "Fix" bug report scores
4/100, a mid-quality task lands mid-range with a concrete fix list, and a
well-formed story scores 98/100.

### How it meets the technology requirement

ReadyCheck is built entirely on Atlassian Forge: a `jira:issuePanel`
module with a UI Kit frontend, a Forge resolver function that reads the
issue through the Jira Cloud REST API (`read:jira-work` scope only), and
`action` / `rovo:skill` modules exposing the same assessment to Rovo.
It integrates with Jira and Rovo — two of the eligible platform
capabilities.

### Access / testing instructions (for judges)

1. Open the installation link (below) and install ReadyCheck on your
   Atlassian test site (Jira).
2. Open any issue — the **ReadyCheck** panel appears on the right with the
   score and checklist. Try it on a sparse ticket and a complete one.
3. Ask Rovo: "How ready is <ISSUE-KEY>?" to see the Rovo action run.
4. No configuration, API keys, or external services are needed.

**Installation link:** _[paste from Atlassian Developer Console after
deploy — see "Still needed"]_

## "How it was built" (paste into Devpost's built-with story field)

The scoring engine is a pure JavaScript module with zero Forge
dependencies, which let us unit-test the exact logic that ships: 11 Node
tests cover ADF text extraction, acceptance-criteria detection (explicit
headings and Given/When/Then), score bands, checklist generation, and
malformed-input handling — all passing. The manifest's `action` and
`rovo:skill` blocks follow the current documented Forge schema
(map-style inputs, `actionVerb`, `source.dir` skill packaging with
frontmatter, and the required `app.rovo` metadata). The same engine runs in three places: the local demo
(`npm run demo` scores three sample issues in Jira REST shape), the Forge
resolver behind the issue panel, and the Rovo action handler. The frontend
is a UI Kit (native render) panel, so it looks and behaves like part of
Jira. The manifest declares only the `read:jira-work` scope — the app
reads issues and nothing else.

## Demo video script (target 2:40 — judges may stop at 3:00)

**[0:00–0:20] The problem.**
Screen: a Jira board. Narrator: "This is a real kind of ticket: 'Fix.'
No description, no owner, no estimate. It got picked up anyway — and the
sprint paid for it. ReadyCheck exists so this gets caught in seconds,
not in standup."

**[0:20–0:55] The bare ticket.**
Open the "Fix" issue. The ReadyCheck panel shows **4/100 — Not ready**,
with red marks down the checklist. Narrator walks the top three gaps:
no description, no acceptance criteria, no owner. "Every gap comes with
the fix written out in plain language."

**[0:55–1:35] The good ticket.**
Open the gift-card story. Panel shows **98/100 — Ready**, checks green,
subtasks 1 of 2 done. Narrator: "Same app, same rules — a well-formed
ticket just glows. And the checklist adapts: bugs get asked for repro
steps, stories for acceptance criteria."

**[1:35–2:15] The Rovo moment (bonus track).**
Open Rovo chat. Type: "How ready is SHOP-101?" Rovo invokes the
ReadyCheck action and answers with the score and top gaps. Narrator:
"ReadyCheck isn't just a panel — it's a tool Rovo can use, with a skill
that teaches it to explain gaps and help draft fixes, without inventing
estimates or owners."

**[2:15–2:40] Close.**
Back to the board. Narrator: "ReadyCheck: eleven checks, one score, zero
surprises in the sprint. Built on Forge, free to install, and it only
ever reads your issues. Thanks for watching."

*Recording notes: record at 1080p, zoom the panel to ~150%, use the three
demo issues from `readycheck/demo/sample-issues.json` recreated on the
dev site (or the local demo output as a fallback cutaway). Upload public
to YouTube; total runtime must stay under 5:00.*

## Still needed before this can be submitted (Jayden-only steps)

1. **Atlassian developer account + free dev site** (~10 min, Jayden):
   sign up at developer.atlassian.com and create a free Jira Cloud
   developer site. Nothing in this build can be deployed without it —
   Forge apps deploy only to the owner's own Atlassian account.
2. **Deploy + installation link** (~10 min, can be done together live):
   `forge register` → `forge lint` → `forge deploy -e production` →
   Developer Console → Distribution → enable sharing → copy the
   installation link into the field above. (The manifest was re-checked
   against the current documented schema on 2026-12-06 — `action` module
   with `name`/`actionVerb`/map-style inputs, `rovo:skill` via
   `source.dir` + SKILL.md frontmatter, and `app.rovo` metadata — but
   `forge lint` remains the first real confirmation after registering.)
3. **Record the demo video** from the script above and upload it public
   to YouTube; paste the URL into the Devpost form.
4. **Register + submit on Devpost** before **Dec 22, 2026, 2:00 PM CST**
   (Jayden's Devpost account: hobbyhomefun, Google sign-in).

## Honest expectations

Codegeist 2025 drew ~3,500 registrants and 308 submitted projects for 21
winning slots; 2026 already shows ~3,800 participants. ReadyCheck is a
complete, working, genuinely useful app in a less-contested category
(Business Teams) with a legitimate bonus-track angle — a credible entry,
not a favourite. The realistic value is threefold: a real shot at a
$1,500 bonus or a category prize, a swag pack if it's among the first
300 eligible submissions, and a portfolio piece that doubles as a
sellable services demo afterwards.
