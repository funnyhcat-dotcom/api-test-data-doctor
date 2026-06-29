# api-test-data-doctor

A zero-dependency CLI that audits API test data and fixture documentation.

It checks whether integration test docs are repeatable and safe: fixture purpose, seed/reset flow, deterministic IDs, isolation, cleanup, clock control, random data strategy, sensitive data warnings, CI usage, limits, examples, assertions, versioning, and troubleshooting.

## Quickstart

```bash
npx api-test-data-doctor docs/testing.md
```

## Usage

```text
api-test-data-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

## Checks

- test data / fixture purpose
- seed and reset flow
- deterministic IDs/data
- test isolation
- cleanup/teardown
- time control / test clocks
- random data strategy
- sensitive data warnings
- CI usage
- rate limits / quotas
- concrete commands/examples
- assertions / expected output
- fixture versioning
- troubleshooting

## CI usage

```yaml
- name: Audit test data docs
  run: npx api-test-data-doctor docs/testing.md --min-score 85
```

## Examples

```bash
node bin/api-test-data-doctor.js examples/good.md --min-score 90
node bin/api-test-data-doctor.js examples/bad.md --min-score 90 --expect-fail
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## Development

```bash
npm test
npm run check
```

## License

MIT
