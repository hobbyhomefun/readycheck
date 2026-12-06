/**
 * Local demo — runs the exact scoring engine the Forge app uses against
 * sample Jira issues (demo/sample-issues.json) and prints a report.
 * No Atlassian account needed:  node demo/demo.js
 */
const { assessIssue } = require('../src/lib/readiness');
const { generateChecklist } = require('../src/lib/checklist');
const samples = require('./sample-issues.json');

for (const issue of samples) {
  const result = assessIssue(issue);
  console.log('='.repeat(72));
  console.log(`${result.key} — "${result.summary}"`);
  console.log(`Readiness: ${result.score}/100  (${result.verdict})`);
  console.log('-'.repeat(72));
  for (const c of result.checks) {
    const mark = c.status === 'pass' ? 'PASS  ' : c.status === 'partial' ? 'PART  ' : 'FAIL  ';
    console.log(`[${mark}] ${c.label.padEnd(28)} ${String(c.earned).padStart(2)}/${c.weight}  ${c.hint}`);
  }
  console.log('\nDefinition of ready:');
  for (const item of generateChecklist(issue, result)) {
    console.log(`  [ ] ${item}`);
  }
  console.log('');
}
