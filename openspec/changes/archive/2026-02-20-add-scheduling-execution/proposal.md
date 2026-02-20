# Change: Implement Scheduling Execution

## Why

The AI News Collector configuration includes a `schedule` setting (time and timezone) that is defined but never used. Users must manually run the collector or set up external schedulers (Windows Task Scheduler, cron), which defeats the purpose of having built-in scheduling configuration. This creates a disconnect between user expectations (configuring schedule in `settings.json`) and actual behavior (manual execution required).

## What Changes

- **ADDED**: Built-in scheduling system that respects `config.settings.schedule` configuration
- **ADDED**: Process lifecycle management (run as daemon/scheduled process)
- **ADDED**: Schedule validation on startup (warn if time format invalid)
- **ADDED**: Support for timezone-aware execution (local, UTC, or IANA timezone identifiers)
- **ADDED**: Graceful shutdown handling (SIGINT, SIGTERM)
- **MODIFIED**: Main entry point to support both scheduled and one-time execution modes
- **MODIFIED**: CLI to accept `--schedule` flag for daemon mode vs `--once` for immediate execution

## Impact

- **Affected specs**: `scheduling` (new capability)
- **Affected code**:
  - [src/index.ts](src/index.ts) - Add scheduling logic
  - [src/config.ts](src/config.ts) - Enhance timezone validation
  - [package.json](package.json) - Add scheduling-related dependencies (node-cron or similar)
- **User experience**: Users can now configure `schedule.time` in settings and expect the system to run automatically
- **Operations**: Removes need for external cron/Task Scheduler setup for basic use cases
- **Breaking changes**: None - existing behavior (immediate execution) remains default

## Dependencies

This proposal is independent and can be implemented standalone.
