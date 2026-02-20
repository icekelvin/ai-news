import cron from 'node-cron';
import { ScheduleConfig } from './types';

let scheduledJob: cron.ScheduledTask | null = null;

/**
 * Convert HH:MM time format to cron expression
 * @param time - Time in HH:MM format (e.g., "07:00")
 * @returns Cron expression (e.g., "0 7 * * *")
 */
export function timeToCron(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  return `${minutes} ${hours} * * *`;
}

/**
 * Get timezone for cron scheduling
 * @param timezone - Timezone string ('local', 'UTC', or IANA identifier)
 * @returns Timezone string or undefined for local time
 */
function getTimezone(timezone: string): string | undefined {
  if (timezone === 'local') {
    return undefined; // Let cron use system timezone
  }
  return timezone;
}

/**
 * Calculate next run time based on schedule
 * @param schedule - Schedule configuration
 * @returns Date object representing next run time
 */
export function getNextRunTime(schedule: ScheduleConfig): Date {
  const [hours, minutes] = schedule.time.split(':').map(Number);
  const now = new Date();
  const next = new Date();

  // Set the time for today
  next.setHours(hours, minutes, 0, 0);

  // If the time has already passed today, schedule for tomorrow
  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  // Adjust for timezone if not local
  if (schedule.timezone !== 'local') {
    // For display purposes, we show the time in the configured timezone
    // The actual scheduling will handle timezone conversion
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: schedule.timezone === 'UTC' ? 'UTC' : schedule.timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      // Return the next run time (timezone handling done by cron)
      return next;
    } catch {
      return next;
    }
  }

  return next;
}

/**
 * Format next run time for display
 * @param schedule - Schedule configuration
 * @returns Formatted string showing next run time
 */
export function formatNextRunTime(schedule: ScheduleConfig): string {
  const next = getNextRunTime(schedule);

  try {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    };

    if (schedule.timezone !== 'local') {
      options.timeZone = schedule.timezone === 'UTC' ? 'UTC' : schedule.timezone;
    }

    return next.toLocaleString('en-US', options);
  } catch {
    return next.toISOString();
  }
}

/**
 * Schedule news collection to run at configured time
 * @param schedule - Schedule configuration
 * @param callback - Function to execute on schedule
 * @returns true if scheduled successfully, false otherwise
 */
export function scheduleCollection(
  schedule: ScheduleConfig,
  callback: () => Promise<void>
): boolean {
  // Cancel any existing job
  if (scheduledJob) {
    scheduledJob.stop();
    scheduledJob = null;
  }

  const cronExpression = timeToCron(schedule.time);
  const timezone = getTimezone(schedule.timezone);

  // Validate cron expression
  if (!cron.validate(cronExpression)) {
    console.error(`Invalid cron expression: ${cronExpression}`);
    return false;
  }

  try {
    // Create scheduled job
    const options: cron.ScheduleOptions = {};

    if (timezone) {
      options.timezone = timezone;
    }

    scheduledJob = cron.schedule(
      cronExpression,
      async () => {
        console.log('\n=== Starting scheduled collection ===');
        try {
          await callback();
          console.log('=== Scheduled collection complete ===\n');
          console.log(`Next run at: ${formatNextRunTime(schedule)}`);
        } catch (error) {
          console.error('Scheduled collection failed:', error);
        }
      },
      options
    );

    console.log(`Scheduled job created: ${schedule.time} ${schedule.timezone === 'local' ? 'local time' : schedule.timezone}`);
    console.log(`Cron expression: ${cronExpression}`);
    console.log(`Next run at: ${formatNextRunTime(schedule)}`);
    console.log(`PID: ${process.pid}`);

    return true;
  } catch (error) {
    console.error('Failed to create scheduled job:', error);
    return false;
  }
}

/**
 * Stop scheduled collection and cleanup
 */
export function shutdown(): void {
  if (scheduledJob) {
    console.log('\nStopping scheduled job...');
    scheduledJob.stop();
    scheduledJob = null;
    console.log('Scheduled job stopped');
  }
}

/**
 * Check if a job is currently scheduled
 */
export function isScheduled(): boolean {
  return scheduledJob !== null;
}
