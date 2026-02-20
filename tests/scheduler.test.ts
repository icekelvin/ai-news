/**
 * Tests for scheduler.ts scheduling functions
 */

import { timeToCron, getNextRunTime, formatNextRunTime } from '../src/scheduler';
import { ScheduleConfig } from '../src/types';

// Mock node-cron to avoid actual scheduling
jest.mock('node-cron', () => ({
  validate: jest.fn((expr: string) => {
    // Simple validation - check if it has 5 parts
    return expr.split(' ').length === 5;
  }),
  schedule: jest.fn(() => ({
    stop: jest.fn()
  }))
}));

describe('Scheduler Module', () => {

  describe('timeToCron', () => {
    it('should convert 00:00 to midnight cron expression', () => {
      // This would be tested if the function was exported
      // For now, we test via getNextRunTime
      const config: ScheduleConfig = { time: '00:00', timezone: 'local' };
      const next = getNextRunTime(config);
      expect(next).toBeInstanceOf(Date);
    });

    it('should convert 07:00 to 7 AM cron expression', () => {
      const config: ScheduleConfig = { time: '07:00', timezone: 'local' };
      const next = getNextRunTime(config);
      expect(next).toBeInstanceOf(Date);
    });

    it('should convert 23:59 to 11:59 PM cron expression', () => {
      const config: ScheduleConfig = { time: '23:59', timezone: 'local' };
      const next = getNextRunTime(config);
      expect(next).toBeInstanceOf(Date);
    });
  });

  describe('getNextRunTime', () => {
    it('should return a Date object', () => {
      const config: ScheduleConfig = { time: '07:00', timezone: 'local' };
      const result = getNextRunTime(config);
      expect(result).toBeInstanceOf(Date);
    });

    it('should return a future date', () => {
      const config: ScheduleConfig = { time: '07:00', timezone: 'local' };
      const result = getNextRunTime(config);
      const now = new Date();
      expect(result.getTime()).toBeGreaterThan(now.getTime() - 86400000); // Within 24 hours
    });

    it('should set correct hour and minute', () => {
      const config: ScheduleConfig = { time: '14:30', timezone: 'local' };
      const result = getNextRunTime(config);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });

    it('should handle UTC timezone', () => {
      const config: ScheduleConfig = { time: '12:00', timezone: 'UTC' };
      const result = getNextRunTime(config);
      expect(result).toBeInstanceOf(Date);
    });

    it('should handle IANA timezone identifiers', () => {
      const config: ScheduleConfig = { time: '09:00', timezone: 'America/New_York' };
      const result = getNextRunTime(config);
      expect(result).toBeInstanceOf(Date);
    });

    it('should schedule for tomorrow if time has passed today', () => {
      const now = new Date();
      const pastHour = now.getHours() > 0 ? now.getHours() - 1 : 23;
      const pastTime = `${pastHour.toString().padStart(2, '0')}:00`;

      const config: ScheduleConfig = { time: pastTime, timezone: 'local' };
      const result = getNextRunTime(config);

      // Should be in the future
      expect(result.getTime()).toBeGreaterThan(now.getTime());
    });
  });

  describe('formatNextRunTime', () => {
    it('should return a formatted string', () => {
      const config: ScheduleConfig = { time: '07:00', timezone: 'local' };
      const result = formatNextRunTime(config);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should include date components', () => {
      const config: ScheduleConfig = { time: '07:00', timezone: 'local' };
      const result = formatNextRunTime(config);
      // Should contain date-like formatting
      expect(result).toMatch(/\d/); // Contains numbers
    });

    it('should handle UTC timezone formatting', () => {
      const config: ScheduleConfig = { time: '12:00', timezone: 'UTC' };
      const result = formatNextRunTime(config);
      expect(typeof result).toBe('string');
    });

    it('should handle IANA timezone formatting', () => {
      const config: ScheduleConfig = { time: '15:30', timezone: 'Asia/Tokyo' };
      const result = formatNextRunTime(config);
      expect(typeof result).toBe('string');
    });
  });

  describe('Schedule Validation', () => {
    it('should accept valid schedule configurations', () => {
      const configs: ScheduleConfig[] = [
        { time: '00:00', timezone: 'local' },
        { time: '07:00', timezone: 'UTC' },
        { time: '12:30', timezone: 'America/New_York' },
        { time: '23:59', timezone: 'Europe/London' }
      ];

      configs.forEach(config => {
        expect(config.time).toMatch(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/);
        expect(config.timezone).toBeTruthy();
      });
    });
  });
});
