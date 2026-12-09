import { describe, expect, test } from 'vitest';
import {
  formatDistance,
  formatDuration,
  formatEfficiency,
  formatEfficiencyMetric,
  formatFuel,
  hasEfficiencyActivity,
} from '@/common/fuelReport';

describe('fuel efficiency telemetry', () => {
  test('excludes rows without positive distance or fuel telemetry', () => {
    expect(hasEfficiencyActivity('0.00', 0)).toBe(false);
    expect(hasEfficiencyActivity(null, '')).toBe(false);
    expect(hasEfficiencyActivity('unknown', undefined)).toBe(false);
  });

  test('keeps rows with either distance or fuel activity', () => {
    expect(hasEfficiencyActivity('12.5', 0)).toBe(true);
    expect(hasEfficiencyActivity(0, '3.2')).toBe(true);
  });

  test('formats missing metrics as a dash and preserves numeric zero', () => {
    expect(formatEfficiencyMetric(null)).toBe('—');
    expect(formatEfficiencyMetric('')).toBe('—');
    expect(formatEfficiencyMetric(0)).toBe('0');
  });
});

describe('canonical metric formatting', () => {
  test('appends canonical units to numeric values', () => {
    expect(formatDistance('525.8')).toBe('525.8 km');
    expect(formatFuel(17)).toBe('17 L');
    expect(formatEfficiency('3.36')).toBe('3.36 km/l');
    expect(formatDuration(2)).toBe('2 h');
  });

  test('replaces recognised units instead of duplicating them', () => {
    expect(formatDistance('525.8 kms')).toBe('525.8 km');
    expect(formatDistance('12 kilometers')).toBe('12 km');
    expect(formatFuel('17ltr')).toBe('17 L');
    expect(formatFuel('4.5 litres')).toBe('4.5 L');
    expect(formatEfficiency('3.36 kmpl')).toBe('3.36 km/l');
    expect(formatEfficiency('3.36 km/l')).toBe('3.36 km/l');
  });

  test('preserves dashes, zeros and existing duration text', () => {
    expect(formatDistance(null)).toBe('—');
    expect(formatFuel('')).toBe('—');
    expect(formatEfficiency(undefined)).toBe('—');
    expect(formatDuration('—')).toBe('—');
    expect(formatDistance(0)).toBe('0 km');
    expect(formatFuel('0.00 L')).toBe('0.00 L');
    expect(formatEfficiency(0)).toBe('0 km/l');
    expect(formatDuration(0)).toBe('0 h');
    expect(formatDuration('01:30')).toBe('01:30');
    expect(formatDuration('1h 30m')).toBe('1h 30m');
  });
});
