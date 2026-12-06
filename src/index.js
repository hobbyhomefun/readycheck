import { handler } from './resolvers';
import { assessIssueKey } from './resolvers';

// Resolver used by the Jira issue panel (UI Kit frontend invokes it).
export { handler };

/**
 * Rovo action handler — lets Rovo (and other agents) invoke ReadyCheck as a
 * tool: "How ready is ABC-123?" Returns the score, verdict and the concrete
 * gaps so an agent can summarise them or draft fixes for the user.
 *
 * Forge passes the action's declared inputs on the payload; we read them
 * defensively (payload.inputs first, then top-level fields).
 */
export const assessReadinessAction = async (payload) => {
  const inputs = (payload && payload.inputs) || payload || {};
  const issueKey = inputs.issueKey || inputs.issue_key || inputs.key;
  if (!issueKey) {
    return {
      status: 'ERROR',
      message: 'An issueKey input (e.g. "ABC-123") is required.',
    };
  }
  try {
    const result = await assessIssueKey(issueKey);
    return {
      status: 'SUCCESS',
      issueKey: result.key,
      summary: result.summary,
      score: result.score,
      verdict: result.verdict,
      gaps: result.gaps.map((g) => `${g.label}: ${g.hint}`),
      checklist: result.checklist,
      message: `${result.key} scores ${result.score}/100 (${result.verdict}). ` +
        (result.gaps.length
          ? `Top gaps: ${result.gaps.slice(0, 3).map((g) => g.label).join(', ')}.`
          : 'No gaps — this issue is ready to pick up.'),
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: `Could not assess ${issueKey}: ${(err && err.message) || String(err)}`,
    };
  }
};
