import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import { fetchData } from '@/services/ApiService';

/**
 * Vehicle directory used by report selectors.
 *
 * The report screens used to read vehicle keys that were only filled as a side
 * effect of opening the Map page. This helper reads any cached shape, then
 * falls back to the group cache and finally to the API so the selectors work
 * immediately after login.
 */

const toList = (value: any): any[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (Array.isArray(value.arr_data)) return value.arr_data;
  if (Array.isArray(value.veh_arr)) return [value];
  return [];
};

const extractVehicles = (value: any): any[] => {
  const list = toList(value);
  if (list.length === 0) return [];

  // Cached data can be a flat vehicle list, a list of groups, or a mix of
  // both (older app versions wrote different shapes under the same key).
  const vehicles = list.flatMap((item) =>
    Array.isArray(item?.veh_arr) ? item.veh_arr : [item],
  );

  return vehicles.filter(Boolean);
};

const toVehicleEntry = (vehicle: any) => {
  const id = vehicle?.veh_id ?? vehicle?.vehid ?? vehicle?.id ?? vehicle?.vehicleId;
  const name = vehicle?.veh_no ?? vehicle?.vehname ?? vehicle?.vehicleName ?? vehicle?.name;

  if (id === undefined || id === null || !name) return null;

  return {
    ...vehicle,
    vehid: id,
    vehname: name,
    vehstatus:
      vehicle?.veh_sts ??
      vehicle?.sts_str ??
      vehicle?.vehstatus ??
      vehicle?.veh_status ??
      vehicle?.status_name ??
      vehicle?.status ??
      null,
    vehColor: vehicle?.sts_colr ?? vehicle?.vehColor ?? vehicle?.color ?? '',
    status: vehicle?.status ?? vehicle?.veh_status ?? vehicle?.veh_sts ?? null,
  };
};

const dedupeVehicles = (vehicles: any[]): any[] => {
  const seen = new Set<string>();
  return vehicles.filter((vehicle) => {
    const key = `${String(vehicle.vehid)}-${String(vehicle.vehname)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const normalizeVehicles = (value: any): any[] =>
  dedupeVehicles(extractVehicles(value).map(toVehicleEntry).filter(Boolean));

const fetchVehiclesFromApi = async (): Promise<any[]> => {
  const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.req_all_veh, {});
  if (response.status !== 200) return [];
  return normalizeVehicles(response.data?.arr_data);
};

const cacheVehicleDirectory = async (vehicles: any[]) => {
  await Promise.all([
    storage.set(Constants.storageValue.key_VehicleDetails, vehicles),
    storage.set(Constants.storageValue.key_Fuel_VehicleDetails, vehicles),
  ]);
};

export const loadVehicleDirectory = async (preferredKey: string): Promise<any[]> => {
  const candidateKeys = Array.from(
    new Set([
      preferredKey,
      Constants.storageValue.key_VehicleDetails,
      Constants.storageValue.key_Fuel_VehicleDetails,
      Constants.storageValue.key_VehicleDetails_v1,
      Constants.storageValue.key_Fuel_VehicleDetails_v1,
    ])
  );

  for (const key of candidateKeys) {
    const vehicles = normalizeVehicles(await storage.get(key));
    if (vehicles.length > 0) {
      await cacheVehicleDirectory(vehicles);
      return vehicles;
    }
  }

  const groupCache = await storage.get(Constants.storageValue.Key_GroupAPI);
  const cachedVehicles = normalizeVehicles(groupCache);
  if (cachedVehicles.length > 0) {
    await cacheVehicleDirectory(cachedVehicles);
    return cachedVehicles;
  }

  try {
    const apiVehicles = await fetchVehiclesFromApi();
    if (apiVehicles.length > 0) await cacheVehicleDirectory(apiVehicles);
    return apiVehicles;
  } catch (error) {
    console.warn('Could not load the vehicle directory:', error);
    return [];
  }
};
