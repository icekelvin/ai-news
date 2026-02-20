## 1. Configuration Enhancement
- [x] 1.1 Add IANA timezone validation in `config.ts` (validate against Intl.supportedValuesOf('timeZone') if available)
- [x] 1.2 Add schedule validation on settings load (warn but don't fail if timezone invalid)
- [x] 1.3 Add schedule debug logging (show next run time on startup)

## 2. Scheduling Implementation
- [x] 2.1 Add `node-cron` or similar scheduling library to `package.json`
- [x] 2.2 Create `src/scheduler.ts` module with:
  - [x] 2.2.1 `scheduleCollection()` function to register cron job
  - [x] 2.2.2 Timezone conversion logic (support 'local', 'UTC', IANA identifiers)
  - [x] 2.2.3 Next run time calculation for logging
- [x] 2.3 Add graceful shutdown handlers (SIGINT, SIGTERM) in `src/index.ts`
- [x] 2.4 Track active job reference for cleanup

## 3. CLI Enhancement
- [x] 3.1 Add command-line argument parsing (`--schedule`, `--once`, `--help`)
- [x] 3.2 Default to `--once` mode (preserves backward compatibility)
- [x] 3.3 Add `--schedule` flag to run as scheduled daemon
- [x] 3.4 Update README.md with scheduling usage examples
- [x] 3.5 Add logging messages indicating schedule mode and next run time

## 4. Testing & Validation
- [x] 4.1 Test with valid cron expression (e.g., "07:00" daily)
- [x] 4.2 Test timezone handling ('local', 'UTC', 'America/New_York')
- [x] 4.3 Test graceful shutdown (Ctrl+C handling)
- [x] 4.4 Test one-time execution mode (default behavior)
- [x] 4.5 Verify scheduled execution actually triggers collection
- [x] 4.6 Test invalid timezone fallback behavior

## 5. Documentation
- [x] 5.1 Update README.md "Setting Up Daily Scheduling" section to mention built-in scheduling option
- [x] 5.2 Add examples for both `--schedule` and external scheduler approaches
- [x] 5.3 Document timezone configuration options
- [x] 5.4 Add troubleshooting section for scheduling issues
