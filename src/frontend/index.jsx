import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Heading,
  Inline,
  Lozenge,
  ProgressBar,
  Stack,
  Text,
  Strong,
} from '@forge/react';
import { invoke, view } from '@forge/bridge';

const verdictAppearance = (verdict) => {
  switch (verdict) {
    case 'Ready':
      return 'success';
    case 'Almost there':
      return 'inprogress';
    case 'Needs work':
      return 'new';
    default:
      return 'removed';
  }
};

const checkMark = (status) => (status === 'pass' ? '✅' : status === 'partial' ? '🟡' : '❌');

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const context = await view.getContext();
        const issueKey = context.extension.issue.key;
        const result = await invoke('getReadiness', { issueKey });
        setData(result);
      } catch (err) {
        setError(err.message || 'ReadyCheck could not load this issue.');
      }
    })();
  }, []);

  if (error) {
    return (
      <Box padding="space.200">
        <Text>⚠️ {error}</Text>
      </Box>
    );
  }
  if (!data) {
    return (
      <Box padding="space.200">
        <Text>Checking readiness…</Text>
      </Box>
    );
  }

  return (
    <Box padding="space.200">
      <Stack space="space.200">
        <Inline space="space.100" alignBlock="center">
          <Heading as="h3">
            {data.key}: {data.score}/100
          </Heading>
          <Lozenge appearance={verdictAppearance(data.verdict)} isBold>
            {data.verdict}
          </Lozenge>
        </Inline>

        <ProgressBar value={data.score / 100} appearance={data.score >= 60 ? 'success' : 'default'} />

        <Stack space="space.050">
          {data.checks.map((c) => (
            <Text key={c.id}>
              {checkMark(c.status)} <Strong>{c.label}</Strong> — {c.hint}
            </Text>
          ))}
        </Stack>

        <Heading as="h4">Definition of ready</Heading>
        <Stack space="space.050">
          {data.checklist.map((item, i) => (
            <Text key={i}>☐ {item}</Text>
          ))}
        </Stack>

        <Text>
          Tip: ask Rovo “How ready is {data.key}?” — the same check runs as a Rovo action.
        </Text>
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
