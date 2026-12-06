/**
 * ReadyCheck — smart checklist generator.
 *
 * Builds a short, type-aware "definition of ready" checklist for an issue:
 * type-specific items first, then one item per failed readiness check.
 * Pure functions — unit-tested locally, reused by the Forge resolver.
 */

const TYPE_ITEMS = {
  bug: [
    'Reproduction steps written down (expected vs. actual)',
    'Environment noted (browser / OS / version / account)',
    'Severity and user impact stated',
    'Screenshot, log, or recording attached',
  ],
  story: [
    'User story in "As a … I want … so that …" form',
    'Acceptance criteria listed and testable',
    'Designs or mockups linked, if the UI changes',
    'Out-of-scope items named explicitly',
  ],
  task: [
    'Concrete steps or approach sketched',
    'Owner and reviewer identified',
    'Deadline or milestone set',
    'Dependencies linked (blocks / blocked by)',
  ],
  epic: [
    'Outcome and success metric stated',
    'Child work identified or linked',
    'Milestones or phases sketched',
    'Stakeholders and decision-maker named',
  ],
};

const GENERIC_ITEMS = [
  'Description explains what, why, and for whom',
  'Acceptance criteria or definition of done written',
  'Estimate added (story points or time)',
  'Owner assigned and priority set',
];

function typeKey(issuetype) {
  const name = ((issuetype && issuetype.name) || '').toLowerCase();
  if (name.includes('bug')) return 'bug';
  if (name.includes('story')) return 'story';
  if (name.includes('epic')) return 'epic';
  return 'task';
}

/**
 * @param {object} issue   Jira issue (REST shape)
 * @param {object} assessment  Result of assessIssue(issue)
 * @returns {string[]} ordered, de-duplicated checklist items (max 8)
 */
function generateChecklist(issue, assessment) {
  const fields = (issue && issue.fields) || {};
  const items = [...(TYPE_ITEMS[typeKey(fields.issuetype)] || TYPE_ITEMS.task)];

  for (const item of GENERIC_ITEMS) {
    if (!items.includes(item)) items.push(item);
  }

  // Surface the concrete gaps the scorer found, phrased as actions.
  const gapActions = ((assessment && assessment.gaps) || [])
    .map((g) => g.hint)
    .filter((h) => h && h.length > 0);

  const merged = [];
  for (const item of [...items, ...gapActions]) {
    if (!merged.includes(item)) merged.push(item);
  }
  return merged.slice(0, 8);
}

module.exports = { generateChecklist, TYPE_ITEMS };
