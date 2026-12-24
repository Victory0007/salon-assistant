import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import { SYSTEM } from '../site/salon.js';
import { CASES } from './cases.mjs';
import { openRouterSession } from './openRouter.mjs';
import { runCase } from './runCase.mjs';

const { values } = parseArgs({
  options: {
    label: { type: 'string', default: 'run' },
    reps: { type: 'string', default: '1' },
    only: { type: 'string' },
    models: { type: 'string', default: 'nvidia/nemotron-3.5-lightning:free' },
  },
});

const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) {
  console.error('Put OPENROUTER_API_KEY=... in a file named .env in this folder, then run again.');
  process.exit(1);
}
const reps = Number(values.reps);
const models = values.models.split(',');
const cases = CASES.filter((item) => !values.only || item.id === values.only);
if (!Number.isInteger(reps) || reps < 1 || cases.length === 0) {
  console.error('Check --reps (a whole number of 1 or more) and --only (a case id from eval/cases.mjs).');
  process.exit(1);
}

const sources = await Promise.all(['../site/salon.js', './cases.mjs'].map((file) => readFile(new URL(file, import.meta.url))));
const version = createHash('sha256').update(Buffer.concat(sources)).digest('hex');
const jsonFile = `results/${values.label}.json`;
const saved = await readFile(jsonFile, 'utf8').then(JSON.parse, (error) => {
  if (error.code !== 'ENOENT') {
    throw error;
  }
  return { version, results: [] };
});
if (saved.version !== version) {
  console.error(`salon.js or cases.mjs changed since "${values.label}" was run. Use a new --label.`);
  process.exit(1);
}

const sameRun = (a, b) => a.model === b.model && a.id === b.id && a.rep === b.rep;
const wanted = models.flatMap((model) => cases.flatMap((testCase) => (
  Array.from({ length: reps }, (_, index) => ({ model, id: testCase.id, rep: index + 1, testCase }))
)));
let results = saved.results;
await mkdir('results', { recursive: true });

const paced = (session) => ({
  ...session,
  async chat(request) {
    await new Promise((resolve) => setTimeout(resolve, 3500));
    return session.chat(request);
  },
});

for (const { testCase, ...run } of wanted) {
  if (results.some((item) => sameRun(item, run) && !item.error)) {
    continue;
  }
  const session = openRouterSession(run.model, apiKey);
  const outcome = await runCase(testCase, run.model.endsWith(':free') ? paced(session) : session)
    .catch((error) => ({ error: error.message }));
  results = [...results.filter((item) => !sameRun(item, run)), { ...run, ...outcome }];
  await writeFile(jsonFile, `${JSON.stringify({ version, results }, null, 2)}\n`);
  process.stdout.write(outcome.error ? 'E' : outcome.passed ? '.' : 'F');
  if (/OpenRouter answered (401|402|404|429)/.test(outcome.error ?? '')) {
    console.log(`\nStopped: ${outcome.error}\nFix that, or wait if it is a rate limit, then run the same command again.`);
    break;
  }
}

const finished = results.filter((item) => !item.error);
const rows = models.map((model) => {
  const mine = finished.filter((item) => item.model === model);
  const total = wanted.filter((item) => item.model === model).length;
  return `| ${model} | ${mine.filter((item) => item.passed).length} of ${mine.length} | ${total - mine.length} |`;
});
const failed = results.filter((item) => !item.passed).map((item) => (
  `### ${item.id} (${item.model}, run ${item.rep})\n\n`
  + (item.error ? `Did not run: ${item.error}` : `Why: ${item.failures.join('; ')}\n\nAnswers: ${JSON.stringify(item.answers)}`)
));
const table = ['| Model | Passed | Still to run |', '|---|---|---|', ...rows].join('\n');
const report = [
  `# Results: ${values.label}`,
  `Last run: ${new Date().toISOString()}`,
  `Instructions tested:\n\n\`\`\`\n${SYSTEM}\n\`\`\``,
  table,
  '## Failures (read these: some may be the check being wrong, not the model)',
  ...failed,
].join('\n\n');

await writeFile(`results/${values.label}.md`, `${report}\n`);
console.log(`\n${table}\n\nFull report: results/${values.label}.md`);
