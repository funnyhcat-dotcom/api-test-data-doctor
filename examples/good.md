# API test data and fixtures

The test data fixtures provide repeatable seed data for integration tests, contract tests, and CI pipelines.

## Seed and reset flow

Use the reset endpoint before each test run to create a fresh baseline state:

```bash
curl -X POST https://api.sandbox.example.com/v1/test_data/reset \
  -H 'Authorization: Bearer sk_test_123'
```

Then seed deterministic fixtures:

```bash
curl -X POST https://api.sandbox.example.com/v1/test_data/seed \
  -H 'Content-Type: application/json' \
  -d '{"fixture_version":"2026-06-29","scenario":"payments_success"}'
```

## Deterministic IDs and isolation

Fixture IDs are stable and repeatable, such as `cus_test_001` and `pay_test_001`. Each test run gets an isolated namespace and tenant so tests can run in parallel with no shared state.

## Cleanup

Run teardown after each suite:

```bash
curl -X POST https://api.sandbox.example.com/v1/test_data/cleanup
```

Cleanup deletes test objects created in the run namespace.

## Time, randomness, and assertions

Fixtures use a fixed test clock with `created_at: 2026-06-29T00:00:00Z`. Random data uses seeded random values plus a unique suffix to avoid collision and flaky tests. Assertions should expect the seeded IDs, status values, and golden file snapshots.

## Sensitive data

Use only synthetic fake data. Never use real customer PII, passwords, tokens, secrets, or production exports. Redact sensitive values in logs.

## CI usage and limits

In GitHub Actions CI, run `npm test` after reset and seed. Sandbox quota is 10 resets per minute and 5 parallel namespaces per account.

## Versioning and troubleshooting

Fixtures are versioned by `fixture_version`; breaking fixture schema changes are listed in the changelog. For flaky tests, inspect debug logs, reset the namespace, and compare snapshots.
