# Testing Guide

This project uses **Jest** as the testing framework for automated testing.

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode (re-runs on file changes)
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

Coverage reports will be generated in the `coverage/` directory:
- `coverage/lcov-report/index.html` - HTML coverage report
- Console output shows summary

## Test Structure

```
tests/
├── config.test.ts              # Unit tests for config validation
├── scheduler.test.ts           # Unit tests for scheduler module
└── cli.integration.test.ts     # Integration tests for CLI
```

## What's Tested

### ✅ Config Module (10 tests)
- Timezone display formatting
- Time format validation (HH:MM)
- Timezone validation (local, UTC, IANA)
- Invalid timezone error handling

### ✅ Scheduler Module (14 tests)
- Time to cron expression conversion
- Next run time calculation
- Future date scheduling
- Timezone handling (local, UTC, IANA)
- Schedule validation

### ✅ CLI Integration (7 tests)
- Help command (`--help`, `-h`)
- Argument parsing (`--schedule`, `--once`)
- One-time execution mode
- Scheduled mode startup
- Error handling for invalid arguments

## Test Results

All **31 tests passing** ✅

```
Test Suites: 3 passed, 3 total
Tests:       31 passed, 31 total
```

## Writing New Tests

Add new test files in the `tests/` directory with the `.test.ts` suffix.

Example:
```typescript
import { myFunction } from '../src/myModule';

describe('My Module', () => {
  it('should do something', () => {
    expect(myFunction()).toBe(true);
  });
});
```

## Continuous Integration

Tests can be integrated into CI/CD pipelines:

```bash
# Run tests in CI
npm test -- --coverage --watchAll=false
```

## Troubleshooting

### "Cannot find module"
Run `npm install` to ensure all dependencies are installed.

### "TypeScript errors"
Run `npm run build` to check for TypeScript compilation errors.

### "Test timeout"
Some integration tests may need increased timeout:
```typescript
it('long running test', async () => {
  // ...
}, 15000); // 15 second timeout
```
