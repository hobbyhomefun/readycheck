const { test } = require('node:test');
const assert = require('node:assert/strict');
const { assessIssue, adfToText, hasAcceptanceCriteria } = require('../src/lib/readiness');
const { generateChecklist } = require('../src/lib/checklist');
const samples = require('../demo/sample-issues.json');

test('adfToText extracts text from nested ADF', () => {
  const adf = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'world' }] },
    ],
  };
  assert.equal(adfToText(adf), 'Hello world');
});

test('adfToText handles null and strings', () => {
  assert.equal(adfToText(null), '');
  assert.equal(adfToText('plain'), 'plain');
});

test('hasAcceptanceCriteria recognises common forms', () => {
  assert.equal(hasAcceptanceCriteria('Acceptance criteria: it works'), true);
  assert.equal(hasAcceptanceCriteria('Given a user, when they click, then it saves'), true);
  assert.equal(hasAcceptanceCriteria('Just do the thing please'), false);
  assert.equal(hasAcceptanceCriteria(''), false);
});

test('bare bug report scores low and is Not ready', () => {
  const result = assessIssue(samples[0]);
  assert.equal(result.key, 'SHOP-101');
  assert.ok(result.score < 40, `expected < 40, got ${result.score}`);
  assert.equal(result.verdict, 'Not ready');
  assert.ok(result.gaps.length >= 6);
});

test('well-formed story scores Ready', () => {
  const result = assessIssue(samples[1]);
  assert.equal(result.key, 'SHOP-214');
  assert.ok(result.score >= 85, `expected >= 85, got ${result.score}`);
  assert.equal(result.verdict, 'Ready');
  assert.ok(result.gaps.length <= 1, `gaps: ${JSON.stringify(result.gaps)}`);
});

test('mid-quality task lands in a middle band with gaps', () => {
  const result = assessIssue(samples[2]);
  assert.ok(result.score >= 40 && result.score < 85, `score was ${result.score}`);
  assert.ok(result.gaps.length > 0);
});

test('checklist is type-aware and capped at 8 items', () => {
  const bug = samples[0];
  const bugList = generateChecklist(bug, assessIssue(bug));
  assert.ok(bugList.some((i) => /Reproduction steps/i.test(i)));
  assert.ok(bugList.length <= 8);

  const story = samples[1];
  const storyList = generateChecklist(story, assessIssue(story));
  assert.ok(storyList.some((i) => /User story/i.test(i)));
});

test('weights sum to 100', () => {
  const { WEIGHTS } = require('../src/lib/readiness');
  const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  assert.equal(total, 100);
});

test('assessIssue tolerates null and undefined issues', () => {
  for (const bad of [null, undefined]) {
    const result = assessIssue(bad);
    assert.equal(result.key, 'UNKNOWN');
    assert.ok(result.score >= 0 && result.score <= 100);
    assert.ok(Array.isArray(result.gaps));
  }
});

test('generateChecklist tolerates a missing assessment', () => {
  const list = generateChecklist(samples[0], null);
  assert.ok(Array.isArray(list));
  assert.ok(list.length > 0 && list.length <= 8);
});

test('isValidIssueKey accepts real keys and rejects junk', () => {
  const { isValidIssueKey } = require('../src/lib/readiness');
  assert.equal(isValidIssueKey('ABC-123'), true);
  assert.equal(isValidIssueKey('SHOP-101'), true);
  assert.equal(isValidIssueKey('A1-9'), true);
  assert.equal(isValidIssueKey('not a key'), false);
  assert.equal(isValidIssueKey('../ABC-123'), false);
  assert.equal(isValidIssueKey('ABC'), false);
  assert.equal(isValidIssueKey(''), false);
  assert.equal(isValidIssueKey(null), false);
  assert.equal(isValidIssueKey(123), false);
});
