/**
 * ReadyCheck — readiness scoring engine.
 *
 * Pure functions, no Forge/Jira dependencies, so the exact logic that runs
 * inside the Forge resolver can be unit-tested locally with plain Node.
 *
 * Input: a Jira issue object in REST API v3 shape:
 *   { key: 'ABC-123', fields: { summary, description, issuetype, ... } }
 * `description` may be an ADF document, a plain string, or null.
 */

const WEIGHTS = {
  description: 18,
  acceptanceCriteria: 16,
  estimate: 10,
  assignee: 10,
  dueDate: 8,
  context: 8, // labels or components
  links: 8, // linked issues or a parent
  subtasks: 8,
  priority: 6,
  summary: 4,
  evidence: 4, // attachments
};

/** Extract plain text from an Atlassian Document Format (ADF) node tree. */
function adfToText(node) {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join(' ');
  if (node.type === 'text') return node.text || '';
  if (node.type === 'hardBreak') return '\n';
  return adfToText(node.content || []);
}

const ISSUE_KEY_PATTERN = /^[A-Za-z][A-Za-z0-9_]*-\d+$/;

/** True when `key` looks like a Jira issue key (e.g. "ABC-123"). */
function isValidIssueKey(key) {
  return typeof key === 'string' && ISSUE_KEY_PATTERN.test(key.trim());
}

function descriptionText(fields) {
  const d = fields.description;
  if (!d) return '';
  if (typeof d === 'string') return d;
  return adfToText(d);
}

const AC_PATTERNS = [
  /acceptance criteria/i,
  /\bgiven\b[\s\S]{0,200}\bwhen\b[\s\S]{0,200}\bthen\b/i,
  /\bdefinition of done\b/i,
  /\bsuccess criteria\b/i,
  /\buser story\b[\s\S]{0,120}\bas a\b/i,
];

function hasAcceptanceCriteria(text) {
  if (!text) return false;
  return AC_PATTERNS.some((re) => re.test(text));
}

function check(id, label, weight, earned, hint) {
  const status = earned >= weight ? 'pass' : earned > 0 ? 'partial' : 'fail';
  return { id, label, weight, earned, status, hint };
}

/**
 * Score one Jira issue. Returns { key, score (0-100), verdict, checks, gaps }.
 */
function assessIssue(issue) {
  const fields = (issue && issue.fields) || {};
  const text = descriptionText(fields);
  const checks = [];

  // --- Description -------------------------------------------------------
  const descLen = text.trim().length;
  let descEarned = 0;
  if (descLen >= 280) descEarned = WEIGHTS.description;
  else if (descLen >= 140) descEarned = Math.round(WEIGHTS.description * 0.75);
  else if (descLen >= 40) descEarned = Math.round(WEIGHTS.description * 0.4);
  checks.push(
    check(
      'description',
      'Substantive description',
      WEIGHTS.description,
      descEarned,
      descEarned === WEIGHTS.description
        ? 'Description explains the work in enough detail to start.'
        : 'Add a description that explains what, why, and for whom (aim for 2+ short paragraphs).'
    )
  );

  // --- Acceptance criteria ------------------------------------------------
  const ac = hasAcceptanceCriteria(text);
  checks.push(
    check(
      'acceptanceCriteria',
      'Acceptance criteria',
      WEIGHTS.acceptanceCriteria,
      ac ? WEIGHTS.acceptanceCriteria : 0,
      ac
        ? 'Acceptance criteria (or Given/When/Then) detected.'
        : 'Add an "Acceptance criteria" section or Given/When/Then scenarios so "done" is testable.'
    )
  );

  // --- Estimate ------------------------------------------------------------
  const points = fields.customfield_10016; // Story points on most Jira Cloud sites
  const timeEst = fields.timeestimate || (fields.aggregatetimeestimate || 0);
  const hasEstimate = (typeof points === 'number' && points > 0) || timeEst > 0;
  checks.push(
    check(
      'estimate',
      'Estimate set',
      WEIGHTS.estimate,
      hasEstimate ? WEIGHTS.estimate : 0,
      hasEstimate
        ? 'The team has sized this work.'
        : 'Add story points or a time estimate so the work can be planned.'
    )
  );

  // --- Assignee -------------------------------------------------------------
  const hasAssignee = Boolean(fields.assignee && fields.assignee.accountId);
  checks.push(
    check(
      'assignee',
      'Owner assigned',
      WEIGHTS.assignee,
      hasAssignee ? WEIGHTS.assignee : 0,
      hasAssignee
        ? `Owned by ${fields.assignee.displayName || 'a teammate'}.`
        : 'Assign an owner — unowned work stalls silently.'
    )
  );

  // --- Due date ---------------------------------------------------------------
  const hasDue = Boolean(fields.duedate);
  checks.push(
    check(
      'dueDate',
      'Due date set',
      WEIGHTS.dueDate,
      hasDue ? WEIGHTS.dueDate : 0,
      hasDue ? `Due ${fields.duedate}.` : 'Set a due date so this competes fairly for attention.'
    )
  );

  // --- Context: labels / components -------------------------------------------
  const labels = fields.labels || [];
  const components = fields.components || [];
  const hasContext = labels.length > 0 || components.length > 0;
  checks.push(
    check(
      'context',
      'Labels or component',
      WEIGHTS.context,
      hasContext ? WEIGHTS.context : 0,
      hasContext
        ? 'Tagged, so it shows up in the right filters and reports.'
        : 'Add at least one label or component so the work is findable in reports.'
    )
  );

  // --- Links / parent ---------------------------------------------------------
  const links = fields.issuelinks || [];
  const hasLinks = links.length > 0 || Boolean(fields.parent);
  checks.push(
    check(
      'links',
      'Linked to related work',
      WEIGHTS.links,
      hasLinks ? WEIGHTS.links : 0,
      hasLinks
        ? 'Connected to the surrounding work (links or parent).'
        : 'Link related issues (blocks / relates to / parent) so dependencies are visible.'
    )
  );

  // --- Subtasks -----------------------------------------------------------------
  const subtasks = fields.subtasks || [];
  let subEarned;
  let subHint;
  if (subtasks.length === 0) {
    subEarned = Math.round(WEIGHTS.subtasks * 0.5);
    subHint = 'No subtasks — fine for small work; break it down if it spans people or days.';
  } else {
    const done = subtasks.filter(
      (s) => s.fields && s.fields.status && s.fields.status.statusCategory && s.fields.status.statusCategory.key === 'done'
    ).length;
    const ratio = done / subtasks.length;
    subEarned = Math.round(WEIGHTS.subtasks * (0.5 + 0.5 * ratio));
    subHint = `${done}/${subtasks.length} subtasks done.`;
  }
  checks.push(check('subtasks', 'Broken into subtasks', WEIGHTS.subtasks, subEarned, subHint));

  // --- Priority ------------------------------------------------------------------
  const priorityName = fields.priority && fields.priority.name;
  const hasPriority = Boolean(priorityName) && priorityName.toLowerCase() !== 'none';
  checks.push(
    check(
      'priority',
      'Priority set',
      WEIGHTS.priority,
      hasPriority ? WEIGHTS.priority : 0,
      hasPriority ? `Priority: ${priorityName}.` : 'Set a priority so triage can rank this against other work.'
    )
  );

  // --- Summary quality ------------------------------------------------------------
  const summary = (fields.summary || '').trim();
  const generic = /^(test|todo|tbd|fix|update|misc|task)\.?$/i.test(summary);
  const summaryOk = summary.length >= 20 && !generic;
  checks.push(
    check(
      'summary',
      'Clear summary',
      WEIGHTS.summary,
      summaryOk ? WEIGHTS.summary : 0,
      summaryOk
        ? 'Summary says what the work is at a glance.'
        : 'Write a specific summary (20+ characters) — "Fix" or "Update" tells nobody anything.'
    )
  );

  // --- Evidence / attachments -------------------------------------------------------
  const attachments = fields.attachment || [];
  checks.push(
    check(
      'evidence',
      'Supporting evidence attached',
      WEIGHTS.evidence,
      attachments.length > 0 ? WEIGHTS.evidence : 0,
      attachments.length > 0
        ? `${attachments.length} attachment(s) give the reader the full picture.`
        : 'Attach supporting evidence (screenshot, doc, data) when the work depends on it.'
    )
  );

  const score = checks.reduce((sum, c) => sum + c.earned, 0);
  const verdict = score >= 85 ? 'Ready' : score >= 60 ? 'Almost there' : score >= 40 ? 'Needs work' : 'Not ready';
  const gaps = checks.filter((c) => c.status !== 'pass').map((c) => ({ id: c.id, label: c.label, hint: c.hint }));

  return {
    key: (issue && issue.key) || 'UNKNOWN',
    summary,
    score,
    verdict,
    checks,
    gaps,
  };
}

module.exports = { assessIssue, adfToText, hasAcceptanceCriteria, isValidIssueKey, WEIGHTS };
