import Constants from '@/common/constants';
import storage from '@/services/storagefile';
import { normalizeStatusLabel } from '@/utils/formatters';

export type StatusKey = 'moving' | 'idle' | 'stopped' | 'offline' | 'towing';
export type StatusColorPalette = Record<StatusKey, string>;

const STATUS_KEYS: StatusKey[] = ['moving', 'idle', 'stopped', 'offline', 'towing'];

const FLAT_STORAGE_KEYS: Record<StatusKey, string> = {
  moving: 'movingcolor',
  idle: 'idlecolor',
  stopped: 'stoppedcolor',
  offline: 'offlinecolor',
  towing: 'towingcolor',
};

const STATUS_ALIASES: Record<string, StatusKey> = {
  moving: 'moving',
  active: 'moving',
  act: 'moving',
  running: 'moving',
  run: 'moving',
  '1': 'moving',

  idle: 'idle',
  idel: 'idle',
  iv: 'idle',
  '2': 'idle',

  stopped: 'stopped',
  stop: 'stopped',
  sv: 'stopped',
  '3': 'stopped',

  offline: 'offline',
  oflne: 'offline',
  ov: 'offline',
  nodata: 'offline',
  nogps: 'offline',
  igon: 'offline',
  igoff: 'offline',
  ignon: 'offline',
  ignoff: 'offline',
  igonnogps: 'offline',
  igoffnogps: 'offline',
  ignonnogps: 'offline',
  ignoffnogps: 'offline',
  ignitionon: 'offline',
  ignitionoff: 'offline',
  ignitiononnogps: 'offline',
  ignitionoffnogps: 'offline',
  gpslost: 'offline',
  lostgps: 'offline',
  '5': 'offline',
  '6': 'offline',
  '7': 'offline',

  towing: 'towing',
  tow: 'towing',
  '4': 'towing',
};

const getFallbackPalette = (): StatusColorPalette => ({
  moving: Constants.Veh_color.Key_Active_Color,
  idle: Constants.Veh_color.Key_Idle_Color,
  stopped: Constants.Veh_color.key_Stopped_Color,
  offline: Constants.Veh_color.Key_Offline_Color,
  towing: Constants.Veh_color.Key_Towing_Color,
});

export function normalizeStatusKey(value: unknown): StatusKey | null {
  if (value === null || value === undefined) return null;

  const trimmed = String(value).trim().toLowerCase();
  const compact = trimmed.replace(/[\s_-]+/g, '');

  return STATUS_ALIASES[compact] || STATUS_ALIASES[trimmed] || null;
}

export function getStatusPaletteFromApiResponse(rows: unknown): Partial<StatusColorPalette> {
  const palette: Partial<StatusColorPalette> = {};

  if (!Array.isArray(rows)) return palette;

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;

    const item = row as Record<string, unknown>;
    const key = normalizeStatusKey(item.status ?? item.sts_lbl ?? item.key ?? item.label ?? item.name);
    const color = item.color ?? item.sts_colr ?? item.colour;

    if (key && typeof color === 'string' && color.trim()) {
      palette[key] = color.trim();
    }
  }

  return palette;
}

const STATUS_LABEL_FIELDS = [
  'status',
  'status_name',
  'sts_nm',
  'sts_name',
  'sts_lbl',
  'label',
  'name',
  'key',
  'sts',
];

const firstStatusField = (item: Record<string, unknown>): unknown => STATUS_LABEL_FIELDS
  .map((field) => item[field])
  .find((value) => value !== null && value !== undefined && String(value).trim() !== '');

/**
 * Canonical, de-duplicated status labels from a `req_sts_clr` response (or the
 * cached `VehicleStatusColor` rows written from it). Useful when a screen wants
 * to list the statuses the API advertises, regardless of current vehicles.
 */
export function getStatusLabelsFromRows(rows: unknown): string[] {
  if (!Array.isArray(rows)) return [];

  const labels: string[] = [];

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;

    const raw = firstStatusField(row as Record<string, unknown>);
    if (raw === undefined) continue;

    const label = normalizeStatusLabel(raw);
    if (label && label !== 'Status unavailable' && !labels.includes(label)) {
      labels.push(label);
    }
  }

  return labels;
}

/**
 * Canonical label -> colour map taken straight from the `req_sts_clr` rows, so
 * the filter dots use the same colours the API advertises.
 */
export function getStatusColorsFromRows(rows: unknown): Record<string, string> {
  const colors: Record<string, string> = {};
  if (!Array.isArray(rows)) return colors;

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;

    const item = row as Record<string, unknown>;
    const raw = firstStatusField(item);
    const color = item.color ?? item.sts_colr ?? item.colour ?? item.sts_color;

    if (raw === undefined) continue;

    const label = normalizeStatusLabel(raw);
    if (
      label &&
      label !== 'Status unavailable' &&
      !colors[label] &&
      typeof color === 'string' &&
      color.trim()
    ) {
      colors[label] = color.trim();
    }
  }

  return colors;
}

export async function getStoredStatusLabels(): Promise<string[]> {
  return getStatusLabelsFromRows(await storage.get('VehicleStatusColor'));
}

export function applyStatusColorVariables(palette: StatusColorPalette): void {
  if (typeof document === 'undefined' || !document.documentElement) return;

  const root = document.documentElement;
  root.style.setProperty('--app-status-moving', palette.moving);
  root.style.setProperty('--app-status-idle', palette.idle);
  root.style.setProperty('--app-status-stopped', palette.stopped);
  root.style.setProperty('--app-status-offline', palette.offline);
}

export async function storeStatusColorsFromApi(rows: unknown): Promise<StatusColorPalette> {
  const apiPalette = getStatusPaletteFromApiResponse(rows);
  const storedRows = Array.isArray(rows)
    ? rows.map((row) => row && typeof row === 'object' ? { ...(row as Record<string, unknown>), isEnabled: true } : row)
    : [];

  const writes = STATUS_KEYS
    .filter((key) => apiPalette[key] !== undefined)
    .map((key) => storage.set(FLAT_STORAGE_KEYS[key], apiPalette[key] as string));

  await Promise.all([
    storage.set('VehicleStatusColor', storedRows),
    ...writes,
  ]);

  return getStatusColorPalette();
}

export async function getStatusColorPalette(): Promise<StatusColorPalette> {
  const palette = getFallbackPalette();

  await Promise.all(STATUS_KEYS.map(async (key) => {
    const storedColor = await storage.get(FLAT_STORAGE_KEYS[key]);
    if (typeof storedColor === 'string' && storedColor.trim()) {
      palette[key] = storedColor.trim();
    }
  }));

  const storedPalette = await storage.get('VehicleStatusColor');
  Object.assign(palette, getStatusPaletteFromApiResponse(storedPalette));

  applyStatusColorVariables(palette);
  return palette;
}

export function resolveStatusColor(palette: StatusColorPalette, status: unknown): string {
  const key = normalizeStatusKey(status);
  return (key && palette[key]) || palette.offline;
}

export async function getStatusColor(status: unknown): Promise<string> {
  const palette = await getStatusColorPalette();
  return resolveStatusColor(palette, status);
}
