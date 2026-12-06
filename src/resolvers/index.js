import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import readiness from '../lib/readiness';
import checklistLib from '../lib/checklist';

const { assessIssue, isValidIssueKey } = readiness;
const { generateChecklist } = checklistLib;

// Fields ReadyCheck needs — kept explicit so the app requests the minimum.
const ISSUE_FIELDS = [
  'summary',
  'description',
  'issuetype',
  'status',
  'priority',
  'assignee',
  'duedate',
  'labels',
  'components',
  'attachment',
  'subtasks',
  'issuelinks',
  'parent',
  'timeestimate',
  'aggregatetimeestimate',
  'customfield_10016', // Story points on most Jira Cloud sites
].join(',');

export async function fetchIssue(issueKey) {
  const response = await api
    .asUser()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=${ISSUE_FIELDS}`);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Jira returned ${response.status} for ${issueKey}: ${body.slice(0, 200)}`);
  }
  return response.json();
}

export async function assessIssueKey(issueKey) {
  const key = typeof issueKey === 'string' ? issueKey.trim() : '';
  if (!isValidIssueKey(key)) {
    throw new Error(`"${issueKey}" is not a valid Jira issue key (expected a key like "ABC-123").`);
  }
  const issue = await fetchIssue(key);
  const assessment = assessIssue(issue);
  const checklist = generateChecklist(issue, assessment);
  return { ...assessment, checklist };
}

const resolver = new Resolver();

resolver.define('getReadiness', async (req) => {
  const fromPayload = req.payload && req.payload.issueKey;
  const extension = req.context && req.context.extension;
  const fromContext = extension && extension.issue && extension.issue.key;
  const issueKey = fromPayload || fromContext;
  if (!issueKey) {
    throw new Error('ReadyCheck needs an issue key (payload.issueKey or the issue context).');
  }
  return assessIssueKey(issueKey);
});

resolver.define('getReadinessForKey', async (req) => {
  const issueKey = req.payload && req.payload.issueKey;
  if (!issueKey) throw new Error('issueKey is required');
  return assessIssueKey(issueKey);
});

export const handler = resolver.getDefinitions();
