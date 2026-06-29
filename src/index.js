const CHECKS = [
  { id: 'fixtures-scope', points: 9, message: 'Explains test data/fixture purpose.', test: t => /(test data|fixture|fixtures|seed data|sample data|test dataset)/i.test(t) },
  { id: 'seed-reset', points: 9, message: 'Documents seed/reset flow.', test: t => /(seed|reset|reseed|POST .*reset|fresh state|baseline|setup script)/i.test(t) },
  { id: 'determinism', points: 8, message: 'Explains deterministic IDs/data.', test: t => /(deterministic|stable id|fixed id|repeatable|reproducible|same IDs|predictable)/i.test(t) },
  { id: 'isolation', points: 8, message: 'Explains test isolation.', test: t => /(isolated|per test|test run|namespace|tenant|workspace|parallel|no shared state)/i.test(t) },
  { id: 'cleanup', points: 8, message: 'Documents cleanup/teardown.', test: t => /(cleanup|clean up|teardown|delete test data|purge|afterEach|remove)/i.test(t) },
  { id: 'time-control', points: 7, message: 'Mentions clock/time control.', test: t => /(freeze time|clock|time travel|fixed timestamp|created_at|expires_at|test clock)/i.test(t) },
  { id: 'randomness', points: 6, message: 'Explains random data strategy.', test: t => /(random|faker|seeded random|unique suffix|uuid|collision|flaky)/i.test(t) },
  { id: 'sensitive-data', points: 9, message: 'Warns about sensitive data.', test: t => /(PII|sensitive|secret|password|token|real customer|redact|fake data|synthetic)/i.test(t) },
  { id: 'ci-usage', points: 8, message: 'Shows CI usage.', test: t => /(CI|GitHub Actions|pipeline|continuous integration|npm test|test suite)/i.test(t) },
  { id: 'rate-limits', points: 5, message: 'Mentions limits/rate limits for tests.', test: t => /(rate limit|quota|limit|throttle|max|parallel)/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes concrete commands/examples.', test: t => /(curl|```bash|```json|POST\s+\/|GET\s+\/)/i.test(t) && /(fixture|seed|test|reset|cleanup)/i.test(t) },
  { id: 'assertions', points: 6, message: 'Gives assertion/test expectations.', test: t => /(assert|expect|should return|expected|snapshot|golden file|contract test)/i.test(t) },
  { id: 'versioning', points: 4, message: 'Mentions fixture versioning.', test: t => /(fixture version|versioned|schema version|migration|changelog|breaking change)/i.test(t) },
  { id: 'troubleshooting', points: 4, message: 'Mentions troubleshooting.', test: t => /(troubleshooting|flaky|debug|logs|support|common errors)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditTestDataDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(test data|fixture|sample data)/i.test(text) && !/(reset|cleanup|teardown|delete)/i.test(text)) warnings.push('Test data docs should explain reset and cleanup behavior.');
  if (/(random|faker|uuid)/i.test(text) && !/(seed|deterministic|unique|collision)/i.test(text)) warnings.push('Random test data should be seeded or made collision-safe.');
  if (/(customer|email|user|token)/i.test(text) && !/(fake|synthetic|PII|redact|sensitive)/i.test(text)) warnings.push('Test data docs should warn against real customer data or secrets.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'fixtures-scope': 'Explain the purpose of fixtures/test data and what scenarios they cover.',
    'seed-reset': 'Document how to seed, reseed, or reset test data.',
    determinism: 'Use deterministic IDs/data for repeatable tests.',
    isolation: 'Explain per-test isolation, namespaces, tenants, or parallel safety.',
    cleanup: 'Document cleanup/teardown and how to remove test data.',
    'time-control': 'Mention fixed timestamps, test clocks, or time-freezing.',
    randomness: 'Explain seeded randomness, unique suffixes, and collision handling.',
    'sensitive-data': 'Warn against real PII, secrets, passwords, and tokens; use synthetic data.',
    'ci-usage': 'Show CI/pipeline usage for fixtures.',
    'rate-limits': 'Document test rate limits, quotas, and parallel limits.',
    examples: 'Add curl/JSON commands for seed/reset/cleanup.',
    assertions: 'Show expected assertions or contract-test expectations.',
    versioning: 'Version fixture schemas and note migrations.',
    troubleshooting: 'Add debugging/flaky-test troubleshooting guidance.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-test-data-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
