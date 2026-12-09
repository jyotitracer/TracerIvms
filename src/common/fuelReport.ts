export function hasEfficiencyActivity(distance: unknown, fuelUsed: unknown): boolean {
  return hasPositiveTelemetry(distance) || hasPositiveTelemetry(fuelUsed);
}

export function formatEfficiencyMetric(value: unknown): string {
  if (value === null || value === undefined) {
    return '—';
  }

  if (typeof value === 'string') {
    return value.trim() || '—';
  }

  return String(value);
}

const FLUID_UNIT = '(?:litres?|liters?|ltrs?|l)';
const DISTANCE_UNIT_PATTERN = /\s*(?:kilometers?|kilometres?|kms?|km)\s*$/i;
const FUEL_UNIT_PATTERN = new RegExp(`\\s*${FLUID_UNIT}\\s*$`, 'i');
const EFFICIENCY_UNIT_PATTERN = new RegExp(
  `\\s*(?:kmpls?|(?:km|kilometers?|kilometres?)\\s*\\/\\s*${FLUID_UNIT})\\s*$`,
  'i',
);

function isNumericText(value: string): boolean {
  const normalized = value.replace(/,/g, '').trim();
  return normalized.length > 0 && Number.isFinite(Number(normalized));
}

function formatWithUnit(value: unknown, unitPattern: RegExp, canonicalUnit: string): string {
  const formatted = formatEfficiencyMetric(value);
  if (formatted === '—') {
    return formatted;
  }

  const numericPart = formatted.replace(unitPattern, '').trim();
  if (!isNumericText(numericPart)) {
    return formatted;
  }

  return `${numericPart} ${canonicalUnit}`;
}

export function formatDistance(value: unknown): string {
  return formatWithUnit(value, DISTANCE_UNIT_PATTERN, 'km');
}

export function formatFuel(value: unknown): string {
  return formatWithUnit(value, FUEL_UNIT_PATTERN, 'L');
}

export function formatEfficiency(value: unknown): string {
  return formatWithUnit(value, EFFICIENCY_UNIT_PATTERN, 'km/l');
}

export function formatDuration(value: unknown): string {
  const formatted = formatEfficiencyMetric(value);
  if (formatted === '—') {
    return formatted;
  }

  if (/[a-z]/i.test(formatted) || formatted.includes(':')) {
    return formatted;
  }

  return isNumericText(formatted) ? `${formatted} h` : formatted;
}

function hasPositiveTelemetry(value: unknown): boolean {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return false;
  }

  const numericValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numericValue) && numericValue > 0;
}
