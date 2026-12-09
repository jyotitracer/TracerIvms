/**
 * Shared display formatters.
 *
 * The UI review found that the same value was rendered in several different
 * shapes across the app (12-hour vs 24-hour, dd/mm/yyyy vs long dates, and
 * registration numbers with different spacing). These helpers give every
 * screen one presentation rule while leaving the API payload untouched.
 */

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTHS_SHORT_LOWER = MONTHS_SHORT.map((month) => month.toLowerCase());

const pad = (value: number) => String(value).padStart(2, '0');

const buildDate = (
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  meridiem?: string,
): Date | null => {
  let hours = hour;
  if (meridiem) {
    const upper = meridiem.toUpperCase();
    if (upper === 'PM' && hours < 12) hours += 12;
    if (upper === 'AM' && hours === 12) hours = 0;
  }

  const result = new Date(year, month - 1, day, hours, minute, second);
  return Number.isNaN(result.getTime()) ? null : result;
};

/**
 * Parses the date shapes used by the IVMS APIs:
 *  - ISO / yyyy-mm-dd (with or without time)
 *  - dd/mm/yyyy and dd-mm-yyyy (with or without time, 12 or 24 hour)
 *  - Unix seconds / milliseconds
 *  - Any string the browser can parse natively
 */
export function parseDateValue(value: any): Date | null {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    const timestamp = value < 1e12 ? value * 1000 : value;
    const parsed = new Date(timestamp);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const text = String(value).trim();
  if (!text) return null;

  // Unix timestamp supplied as a string.
  if (/^\d{10}$/.test(text)) return new Date(Number(text) * 1000);
  if (/^\d{13}$/.test(text)) return new Date(Number(text));

  // yyyy-mm-dd / yyyy/mm/dd, optional time and AM/PM.
  let match = text.match(
    /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?)?$/,
  );
  if (match) {
    return buildDate(
      Number(match[1]),
      Number(match[2]),
      Number(match[3]),
      Number(match[4] || 0),
      Number(match[5] || 0),
      Number(match[6] || 0),
      match[7],
    );
  }

  // dd-mm-yyyy / dd/mm/yyyy (also accepts a 2-digit year), optional time.
  match = text.match(
    /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?)?$/,
  );
  if (match) {
    const year = match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]);
    return buildDate(
      year,
      Number(match[2]),
      Number(match[1]),
      Number(match[4] || 0),
      Number(match[5] || 0),
      Number(match[6] || 0),
      match[7],
    );
  }

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** "03 dec 2026" */
export function formatDate(value: any): string {
  const date = parseDateValue(value);
  if (!date) return '';
  return `${pad(date.getDate())} ${MONTHS_SHORT_LOWER[date.getMonth()]} ${date.getFullYear()}`;
}

/** "Nov" — used wherever a month name is shown outside a full date. */
export function formatMonthName(value: any): string {
  const date = parseDateValue(value);
  if (!date) return '';
  return MONTHS_SHORT[date.getMonth()];
}

/** "15:52" (24-hour) */
export function formatTime(value: any): string {
  const date = parseDateValue(value);
  if (!date) return '';
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "3 dec 2026 14:00" — the single date/time format used by the app. */
export function formatDateTime(value: any): string {
  const date = parseDateValue(value);
  if (!date) return '';
  return `${date.getDate()} ${MONTHS_SHORT_LOWER[date.getMonth()]} ${date.getFullYear()} ${formatTime(date)}`;
}

/**
 * Friendly vehicle "last update" text that still uses the shared format:
 *  - "Just now"
 *  - "12 minutes ago"
 *  - "3 hours 5 minutes ago"
 *  - "Today at 15:52"
 *  - "Yesterday at 15:52"
 *  - "3 dec 2026 14:00"
 */
export function formatRelativeStatus(value: any, timezone?: string): string {
  const serverDate = parseDateValue(value);
  if (!serverDate) return '';

  let now = new Date();
  if (timezone) {
    try {
      now = new Date(
        new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(now),
      );
    } catch {
      // Invalid timezone – fall back to the device clock.
    }
  }

  const startOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

  const dayDiff = Math.round((startOfDay(now) - startOfDay(serverDate)) / 86400000);
  if (dayDiff === 0) {
    const minutesDiff = Math.floor((now.getTime() - serverDate.getTime()) / 60000);
    if (minutesDiff < 1) return 'Just now';
    if (minutesDiff < 60) return `${minutesDiff} minutes ago`;

    const hours = Math.floor(minutesDiff / 60);
    if (hours <= 6) {
      const minutes = minutesDiff % 60;
      return `${hours} ${hours === 1 ? 'hour' : 'hours'}${minutes ? ` ${minutes} minutes` : ''} ago`;
    }
    return `Today at ${formatTime(serverDate)}`;
  }

  if (dayDiff === 1) return `Yesterday at ${formatTime(serverDate)}`;
  return formatDateTime(serverDate);
}

/**
 * One registration-number presentation rule.
 * "KA03AH4511" / "KA 03 AH 4511" / "ka03d5375"  ->  "KA 03 AH 4511" / "KA 03 D 5375"
 * Anything that does not look like an Indian plate is returned trimmed but otherwise
 * unchanged, so non-Indian fleets keep their original identifier.
 */
export function formatRegistrationNumber(value: any): string {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const match = compact.match(/^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{3,4})$/);
  if (!match) return raw.replace(/\s+/g, ' ').trim();

  return `${match[1]} ${match[2].padStart(2, '0')} ${match[3]} ${match[4]}`;
}

/**
 * UI-facing status labels. The API still owns status codes and colours, but
 * legacy payloads sometimes say "Active" or "IDLE". Normalise those visible
 * labels so the app consistently says "Moving" / "Idle" / "Stopped" / "Offline".
 */
const STATUS_LABELS: Record<string, string> = {
  '1': 'Moving',
  active: 'Moving',
  moving: 'Moving',
  move: 'Moving',
  run: 'Moving',
  running: 'Moving',
  '2': 'Idle',
  idle: 'Idle',
  idel: 'Idle',
  '3': 'Stopped',
  stop: 'Stopped',
  stopped: 'Stopped',
  '4': 'Towing',
  towing: 'Towing',
  tow: 'Towing',
  '5': 'Offline',
  '6': 'Offline',
  '7': 'Offline',
  offline: 'Offline',
  offlinegps: 'Offline',
  inactive: 'Offline',
  nodata: 'Offline',
  nogps: 'Offline',
  // Ignition on/off while GPS is lost is still an offline vehicle.
  igon: 'Offline',
  igoff: 'Offline',
  ignon: 'Offline',
  ignoff: 'Offline',
  ignitionon: 'Offline',
  ignitionoff: 'Offline',
  igonnogps: 'Offline',
  igoffnogps: 'Offline',
  ignonnogps: 'Offline',
  ignoffnogps: 'Offline',
  ignitiononnogps: 'Offline',
  ignitionoffnogps: 'Offline',
  gpslost: 'Offline',
  lostgps: 'Offline',
  unknown: 'Status unavailable',
  statusunavailable: 'Status unavailable',
};

// The API often embeds live telemetry in the status text, e.g.
// "Moving at 104 Km/h", "Stopped since 10:45" or "Vehicle is running".
// Classify by keyword so the UI and the status filter only ever show the
// canonical label. Order matters: check the most specific statuses first.
const STATUS_KEYWORDS: Array<[string, string]> = [
  ['ignogps', 'Offline'],
  ['igonnogps', 'Offline'],
  ['igoffnogps', 'Offline'],
  ['ignonnogps', 'Offline'],
  ['ignoffnogps', 'Offline'],
  ['ignitiononnogps', 'Offline'],
  ['ignitionoffnogps', 'Offline'],
  ['gpslost', 'Offline'],
  ['lostgps', 'Offline'],
  ['offline', 'Offline'],
  ['nogps', 'Offline'],
  ['nodata', 'Offline'],
  ['inactive', 'Offline'],
  ['stopped', 'Stopped'],
  ['stop', 'Stopped'],
  ['idle', 'Idle'],
  ['towing', 'Towing'],
  ['tow', 'Towing'],
  ['moving', 'Moving'],
  ['active', 'Moving'],
  ['running', 'Moving'],
  ['run', 'Moving'],
  ['transit', 'Moving'],
];

export function normalizeStatusLabel(value: any): string {
  const raw = String(value ?? '').trim();
  if (!raw) return 'Status unavailable';

  // Some payloads include markup around the status text.
  const plain = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return 'Status unavailable';

  const key = plain.toLowerCase().replace(/[\s_-]+/g, '');
  if (STATUS_LABELS[key]) return STATUS_LABELS[key];

  const keywordMatch = STATUS_KEYWORDS.find(([keyword]) => key.includes(keyword));
  return keywordMatch ? keywordMatch[1] : plain;
}

/**
 * Canonical status label for a vehicle payload. The API exposes the same
 * status through different fields (`veh_sts`, `sts_str`, numeric `status`),
 * so resolve the first available one before normalising it.
 *
 * The numeric `status` code is checked first because it is unambiguous
 * (1 Moving, 2 Idle, 3 Stopped, 4 Towing, 5-7 Offline) while some payloads use
 * `veh_sts` for telemetry or ignition text such as "IGN ON No GPS".
 */
export function getVehicleStatusLabel(vehicle: any): string {
  if (!vehicle) return 'Status unavailable';

  const code = String(vehicle.status ?? '').trim();
  if (/^[1-7]$/.test(code)) return normalizeStatusLabel(code);

  const candidates = [
    vehicle.veh_sts,
    vehicle.sts_str,
    vehicle.vehstatus,
    vehicle.status_name,
    vehicle.veh_status,
    vehicle.status,
    vehicle.sts,
  ];

  const value = candidates.find(
    (candidate) => candidate !== null && candidate !== undefined && String(candidate).trim() !== '',
  );

  return normalizeStatusLabel(value);
}
