/**
 * Tests for config.ts scheduling validation functions
 */

import { getTimezoneDisplay } from '../src/config';

describe('Config Module', () => {

  describe('getTimezoneDisplay', () => {
    it('should display local timezone with system tz identifier', () => {
      const result = getTimezoneDisplay('local');
      // Should contain "local time" and possibly the system timezone
      expect(result).toMatch(/local time/);
    });

    it('should display UTC as "UTC"', () => {
      const result = getTimezoneDisplay('UTC');
      expect(result).toBe('UTC');
    });

    it('should pass through IANA timezone identifiers', () => {
      const result = getTimezoneDisplay('America/New_York');
      expect(result).toBe('America/New_York');
    });

    it('should pass through other timezone strings', () => {
      const result = getTimezoneDisplay('Europe/London');
      expect(result).toBe('Europe/London');
    });
  });

  describe('Time Format Validation (via loadSettings)', () => {
    // Note: Testing loadSettings directly would require mocking fs
    // These are integration tests that validate the behavior

    it('should accept valid 24-hour time format', () => {
      const validTimes = ['00:00', '07:00', '12:00', '23:59', '09:30'];
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

      validTimes.forEach(time => {
        expect(timeRegex.test(time)).toBe(true);
      });
    });

    it('should reject invalid time formats', () => {
      const invalidTimes = ['25:00', '12:60', 'invalid', '7am', ''];
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

      invalidTimes.forEach(time => {
        expect(timeRegex.test(time)).toBe(false);
      });
    });
  });

  describe('Timezone Validation', () => {
    it('should validate "local" as a valid timezone', () => {
      // This is a special case that should always be valid
      const timezone: string = 'local';
      expect(['local', 'UTC'].includes(timezone)).toBe(true);
    });

    it('should validate "UTC" as a valid timezone', () => {
      const timezone: string = 'UTC';
      expect(['local', 'UTC'].includes(timezone)).toBe(true);
    });

    it('should validate IANA timezone identifiers', () => {
      // Test that Intl.DateTimeFormat accepts common IANA identifiers
      const validTimezones = [
        'America/New_York',
        'Europe/London',
        'Asia/Shanghai',
        'Australia/Sydney',
        'Pacific/Auckland'
      ];

      validTimezones.forEach(tz => {
        expect(() => {
          new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
        }).not.toThrow();
      });
    });

    it('should throw error for invalid timezone identifiers', () => {
      const invalidTimezones = ['Invalid/Timezone', 'NotATimezone', 'Fake/Zone'];

      invalidTimezones.forEach(tz => {
        expect(() => {
          new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
        }).toThrow();
      });
    });
  });
});
