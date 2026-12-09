<!-- This Page is menu Notification Page. -->
<template>
<ion-content fullscreen class="safe-bottom">
    <div v-if="selectedItems.length > 0" class="notification-list">
      <section v-for="group in groupedNotifications" :key="group.key" class="notification-group">
        <div class="day-header">
          <span class="day-header-title">{{ group.label }}</span>
          <span
            v-if="group.unreadCount"
            class="day-header-unread"
            role="status"
            :aria-label="`${group.unreadCount} unread notification${group.unreadCount === 1 ? '' : 's'}`"
          >
            {{ group.unreadCount }} unread
          </span>
        </div>

        <AppCard
          v-for="page in group.items"
          :key="page.rec_id ?? page.id"
          variant="raised"
          class="notification-card"
          :class="{ selected: page.selected, unread: page.unread }"
        >
          <ion-card-content>
            <div class="item-content">
              <div class="text-row">
                <div class="text-block">
                  <div class="notification-meta">
                    <span class="severity-chip" :class="`severity-${getSeverity(page.msg)}`">
                      {{ getSeverity(page.msg) }}
                    </span>
                    <span class="notification-time">{{ formatNotificationTime(page) }}</span>
                  </div>
                  <div class="text" v-html="page.msg"></div>
                </div>
              </div>
              <div class="separator"></div>
              <div class="action-buttons">
                <ion-button
                  fill="clear"
                  class="share-button"
                  aria-label="Share notification"
                  @click.stop="shareItem(page)"
                >
                  <ion-icon name="share-outline" role="img" aria-label="Share notification icon"></ion-icon>
                </ion-button>
                <ion-checkbox
                  v-model="page.selected"
                  class="large-checkbox"
                  aria-label="Select notification"
                  @click.stop
                ></ion-checkbox>
              </div>
            </div>
          </ion-card-content>
        </AppCard>
      </section>
    </div>


     <!-- Display this text when the list is empty -->
     <AppEmptyState
       v-else
       class="notification-empty-state"
       icon="notifications-outline"
        title="No notifications yet"
        description="New alerts will appear here as soon as they arrive."
     />

     <!-- 🔥 FIXED BOTTOM BUTTON BAR -->
  <div v-if="selectedItems.length > 0" class="bottom-action-bar">
    <ion-button expand="block" @click="confirmDeleteSelected" class="footer-button delete-selected-button">
      Delete Selected
    </ion-button>
    <span class="action-divider" role="separator" aria-hidden="true"></span>
    <ion-button expand="block" @click="confirmDeleteAll" class="footer-button delete-all-button">
      Delete All
    </ion-button>
  </div>

   
  </ion-content>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import {
  IonContent,
  IonList,
  IonCardContent,
  IonCheckbox,
  IonButton,
  IonIcon,
  loadingController,
  alertController,
  useBackButton,
} from '@ionic/vue';
import Constants from "@/common/constants";
import { fetchData } from "@/services/ApiService";
import storage from "@/services/storagefile";
import { showToast,showToastMessage } from '@/services/toast';
import { onMounted,computed } from 'vue';
import { Share } from '@capacitor/share';
import router from '@/router/index'; // Assuming your router file is named router.js
import {  selectedPage } from '@/services/userstate'; // Import the global state
import AppCard from '@/components/AppCard.vue';
import AppEmptyState from '@/components/AppEmptyState.vue';
import { formatDate, formatDateTime } from '@/utils/formatters';

// Shared across mounts: show the spinner only for this page's first data
// request in the current app session, not every time the page is opened.
let isFirstTimeDataCall = true;

export default defineComponent({
  components: {
    IonContent,
    IonList,
    AppCard,
    AppEmptyState,
    IonCardContent,
    IonCheckbox,
    IonButton,
    IonIcon,
  },
  setup() {
    const selectedItems = ref([]);

    // ---- Date helpers used to group notifications by calendar day ----
    const DATE_FIELDS = [
      'date', 'dt', 'datetime', 'ins_date', 'insert_date', 'created_at',
      'createdDate', 'timestamp', 'rtcdate', 'msg_date', 'entry_date',
      'notification_date', 'time',
    ];

    const localDateKey = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const parseDateValue = (value: any): Date | null => {
      if (!value) return null;
      if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
      }
      if (typeof value === 'number') {
        const parsed = new Date(value);
        return isNaN(parsed.getTime()) ? null : parsed;
      }

      const text = String(value).trim();
      if (!text) return null;

      // yyyy-mm-dd (with or without a time suffix)
      let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
      if (match) return new Date(+match[1], +match[2] - 1, +match[3]);

      // dd-mm-yyyy / dd/mm/yyyy (with or without a time suffix)
      match = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
      if (match) return new Date(+match[3], +match[2] - 1, +match[1]);

      const parsed = new Date(text);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    const extractDateFromMessage = (msg: string): Date | null => {
      if (!msg) return null;
      const text = String(msg).replace(/<[^>]*>/g, ' ');

      // dd-mm-yyyy / dd/mm/yyyy
      let match = text.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/);
      if (match) return new Date(+match[3], +match[2] - 1, +match[1]);

      // yyyy-mm-dd
      match = text.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
      if (match) return new Date(+match[1], +match[2] - 1, +match[3]);

      return null;
    };

    const resolveNotificationDate = (item: any): Date => {
      for (const field of DATE_FIELDS) {
        const parsed = parseDateValue(item?.[field]);
        if (parsed) return parsed;
      }
      const fromMessage = extractDateFromMessage(item?.msg);
      if (fromMessage) return fromMessage;
      return new Date();
    };

    const formatGroupDate = (key: string) => formatDate(key);

    const groupedNotifications = computed(() => {
      const now = new Date();
      const todayKey = localDateKey(now);
      const yesterdayKey = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));

      const groups = new Map<string, any[]>();
      for (const item of selectedItems.value as any[]) {
        const key = localDateKey(resolveNotificationDate(item));
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(item);
      }

      const keys = [...groups.keys()].sort((left, right) => {
        if (left === todayKey) return -1;
        if (right === todayKey) return 1;
        if (left === yesterdayKey) return -1;
        if (right === yesterdayKey) return 1;
        return right.localeCompare(left);
      });

      return keys.map((key) => {
        const items = groups.get(key)!;
        return {
          key,
          label: key === todayKey ? 'Today' : key === yesterdayKey ? 'Yesterday' : formatGroupDate(key),
          items,
          unreadCount: items.filter((item) => item.unread).length,
        };
      });
    });

    const persistItems = async () => {
      await storage.set('selectedItems', selectedItems.value);
    };

    /**
     * The message text is owned by the backend and stays as v-html. Severity is
     * only a read-only hint derived from that same text, never a rewrite of it.
     */
    const getSeverity = (msg: string) => {
      const text = String(msg || '').replace(/<[^>]*>/g, ' ');
      if (/\b(critical|emergency|sos|panic|theft|accident|collision)\b/i.test(text)) {
        return 'Critical';
      }
      if (/\b(alert|warning|overspeed|over speed|idle|geofence|low fuel|battery)\b/i.test(text)) {
        return 'Warning';
      }
      return 'Info';
    };

    const formatNotificationTime = (item: any) => {
      const storedDate = DATE_FIELDS
        .map((field) => parseDateValue(item?.[field]))
        .find((parsed) => parsed);
      const messageDate = extractDateFromMessage(item?.msg);
      const date = storedDate || messageDate;
      return date ? formatDateTime(date) : '';
    };

    const markAsRead = async (item: any) => {
      if (!item.unread) return;
      item.unread = false;
      await persistItems();
    };

    const normalizeVehicleNumber = (value: any) =>
      String(value ?? '').replace(/[^a-z0-9]/gi, '').toUpperCase();

    const vehicleIdOf = (vehicle: any) =>
      vehicle?.veh_id ?? vehicle?.veh_ID ?? vehicle?.vehid ?? vehicle?.vehicleId ?? vehicle?.vehicle_id ?? '';

    const vehicleNumberOf = (vehicle: any) =>
      vehicle?.veh_no ?? vehicle?.vehname ?? vehicle?.vehNo ?? vehicle?.vehicleNo ?? '';

    /**
     * Gather every vehicle we already know about (background group sync plus the
     * event/fuel/group caches) so a notification can be resolved even when the
     * group cache is the only thing populated.
     */
    const collectStoredVehicles = async () => {
      const [groupApi, groupApiV1, eventDetails, fuelDetails, groupVehicleDetails] =
        await Promise.all([
          storage.get(Constants.storageValue.Key_GroupAPI),
          storage.get(Constants.storageValue.Key_GroupAPI_v1),
          storage.get(Constants.storageValue.key_VehicleDetails),
          storage.get(Constants.storageValue.key_Fuel_VehicleDetails),
          storage.get(Constants.storageValue.key_VehicleDetails_v1),
        ]);

      const vehicles: any[] = [];
      const seen = new Set<string>();

      const add = (vehicle: any, groupName = '') => {
        if (!vehicle) return;

        const id = vehicleIdOf(vehicle);
        const number = vehicleNumberOf(vehicle);
        if (!id && !number) return;

        const key = `${id}-${normalizeVehicleNumber(number)}`;
        if (seen.has(key)) return;
        seen.add(key);

        vehicles.push({
          ...vehicle,
          veh_id: id,
          veh_no: number,
          groupname: vehicle.groupname ?? vehicle.group ?? groupName ?? '',
        });
      };

      const addGroups = (groups: any) => {
        if (!Array.isArray(groups)) return;

        for (const group of groups) {
          const groupName = group?.group ?? group?.name ?? group?.groupname ?? '';
          const groupVehicles = group?.veh_arr ?? group?.vehArr ?? group?.vehicles;

          if (Array.isArray(groupVehicles)) {
            for (const vehicle of groupVehicles) add(vehicle, groupName);
          } else {
            add(group, groupName);
          }
        }
      };

      addGroups(groupApi);
      addGroups(groupApiV1);
      if (Array.isArray(eventDetails)) eventDetails.forEach((vehicle) => add(vehicle));
      if (Array.isArray(fuelDetails)) fuelDetails.forEach((vehicle) => add(vehicle));
      addGroups(groupVehicleDetails?.veh_arr ? [groupVehicleDetails] : []);

      return vehicles;
    };

    /**
     * Cold starts (or a notification tapped before the background sync has
     * finished) may leave the caches empty. Resolve against the live fleet then.
     */
    const fetchVehiclesForResolution = async () => {
      try {
        const response = await fetchData(
          Constants.CONT.Mobile_Contro,
          Constants.CMD.req_all_veh,
          {},
          { showErrorToast: false, showEmptyToast: false }
        );

        if (response?.status !== 200) return [];

        const arrData = Array.isArray(response.data?.arr_data) ? response.data.arr_data : [];
        const vehicles: any[] = [];

        for (const group of arrData) {
          const groupName = group?.name ?? group?.group ?? '';
          const groupVehicles = Array.isArray(group?.veh_arr) ? group.veh_arr : [];

          for (const vehicle of groupVehicles) {
            vehicles.push({
              ...vehicle,
              veh_id: vehicleIdOf(vehicle),
              veh_no: vehicleNumberOf(vehicle),
              groupname: vehicle.groupname ?? vehicle.group ?? groupName,
            });
          }
        }

        return vehicles;
      } catch (error) {
        console.error('Vehicle lookup for notification failed:', error);
        return [];
      }
    };

    const extractVehicleNumber = (item: any) => {
      const direct = vehicleNumberOf(item);
      if (direct) return String(direct).trim();

      const text = String(item?.msg ?? '').replace(/<[^>]*>/g, ' ');

      // "Vehicle No: MH12AB1234", "Reg. Number - MH-12-AB-1234", etc.
      const labelled = text.match(
        /(?:veh(?:icle)?|reg(?:istration)?|plate)\s*(?:no|number|nbr)?\s*[:#=-]?\s*([A-Z0-9][A-Z0-9\s-]{2,24})/i
      );
      if (labelled) return labelled[1].trim();

      // Fall back to the first plate-like token anywhere in the message.
      // The second pattern covers notifications that omit the state prefix,
      // e.g. "Fuel 04 DB 4629" for the vehicle "MP 04 DB 4629".
      const plate =
        text.match(/\b[A-Z]{2,3}[\s-]?\d{2,4}[\s-]?[A-Z]{0,3}[\s-]?\d{3,5}\b/i) ||
        text.match(/\b\d{2,4}[\s-]?[A-Z]{1,3}[\s-]?\d{3,5}\b/i) ||
        text.match(/\bQATAR\s*\d{3,10}\b/i);
      return plate ? plate[0].trim() : '';
    };

    /**
     * Find the cached vehicle whose registration number appears in the
     * notification text. Notifications sometimes drop the state/prefix part
     * of the number ("04 DB 4629" instead of "MP 04 DB 4629"), so fall back to
     * matching the distinctive tail of each known number.
     */
    const findVehicleByMessageText = (normalizedText: string, vehicles: any[]) => {
      let best: any = null;
      let bestScore = 0;

      for (const vehicle of vehicles) {
        const number = normalizeVehicleNumber(vehicleNumberOf(vehicle));
        if (number.length < 6) continue;

        if (normalizedText.includes(number)) {
          if (number.length > bestScore) {
            best = vehicle;
            bestScore = number.length;
          }
          continue;
        }

        for (let length = Math.min(9, number.length); length >= 6; length--) {
          const suffix = number.slice(-length);
          if (!/\d/.test(suffix) || !/[A-Z]/.test(suffix)) continue;
          if (normalizedText.includes(suffix)) {
            if (length > bestScore) {
              best = vehicle;
              bestScore = length;
            }
            break;
          }
        }
      }

      return best;
    };

    const findVehicleForNotification = (item: any, vehicles: any[]) => {
      const rawMessage = String(item?.msg ?? '');
      // Some notification templates embed the id in the markup.
      const idFromMessage = rawMessage.match(
        /veh(?:icle)?[_-]?id\s*[=:]\s*["']?(\d{1,12})/i
      )?.[1];
      const directId = String(
        item?.veh_id ?? item?.veh_ID ?? item?.vehid ?? item?.vehicleId ?? item?.vehicle_id ?? idFromMessage ?? ''
      ).trim();
      const directNumber = normalizeVehicleNumber(vehicleNumberOf(item));
      const text = String(item?.msg ?? '').replace(/<[^>]*>/g, ' ');
      const normalizedText = normalizeVehicleNumber(text);
      const labelledNumber = normalizeVehicleNumber(extractVehicleNumber(item));

      if (directId) {
        const byId = vehicles.find((vehicle) => String(vehicleIdOf(vehicle)) === directId);
        if (byId) return byId;
      }

      if (directNumber) {
        const byNumber = vehicles.find(
          (vehicle) => normalizeVehicleNumber(vehicleNumberOf(vehicle)) === directNumber
        );
        if (byNumber) return byNumber;
      }

      if (labelledNumber) {
        const byLabel = vehicles.find((vehicle) => {
          const number = normalizeVehicleNumber(vehicleNumberOf(vehicle));
          return number.length >= 3 && labelledNumber.includes(number);
        });
        if (byLabel) return byLabel;
      }

      // Last resort: look for a known registration number inside the message.
      const byMessage = findVehicleByMessageText(normalizedText, vehicles);
      if (byMessage) return byMessage;

      // The notification itself may carry the id even if the caches are empty.
      if (directId) {
        return {
          veh_id: directId,
          veh_no: vehicleNumberOf(item) || extractVehicleNumber(item),
          groupname: '',
        };
      }

      return null;
    };

    const openNotification = async (item: any) => {
      await markAsRead(item);

      const cachedVehicles = await collectStoredVehicles();
      let vehicle = findVehicleForNotification(item, cachedVehicles);

      if (!vehicle || !vehicleIdOf(vehicle)) {
        // Caches can be empty before the first sync finishes; try the live
        // fleet before giving up.
        const freshVehicles = await fetchVehiclesForResolution();
        if (freshVehicles.length > 0) {
          vehicle = findVehicleForNotification(item, [...cachedVehicles, ...freshVehicles]);
        }
      }

      if (!vehicle || !vehicleIdOf(vehicle)) {
        await showToastMessage('Vehicle details are not available for this notification.', 'medium');
        return;
      }

      const vehicleId = String(vehicleIdOf(vehicle));
      const name =
        vehicleNumberOf(vehicle) || extractVehicleNumber(item) || vehicleId;
      const storedGroup = await storage.get('SelectGroup');
      const groupName =
        vehicle.groupname || vehicle.group || storedGroup || 'All Group';

      await storage.set(
        'selectedVeh',
        JSON.stringify({
          ...vehicle,
          veh_id: vehicleId,
          veh_ID: vehicleId,
          veh_no: name,
          groupname: groupName,
        })
      );
      await storage.set('SelectGroup', groupName);

      router.push(
        `/vehtabs/${encodeURIComponent(vehicleId)}/${encodeURIComponent(name)}/${encodeURIComponent(groupName)}/map`
      );
    };

    const loadItemsFromStorage = async () => {
      try {
        const storedItems = await storage.get('selectedItems');
        if (storedItems && storedItems.length > 0) {
          selectedItems.value = storedItems;
          // Cached notifications are already visible, so the refresh can stay silent.
          isFirstTimeDataCall = false;
        }
      } catch (error) {
        console.error('Error loading items from storage:', error);
      }
    };

    const fetchDataFromAPI = async () => {
      const loading = await loadingController.create({
        message: 'Loading...',
        backdropDismiss: true,
      });
      let loadingPresented = false;

      try {
        // Only block the screen while it is still blank and this is the first
        // request of the app session.
        if (isFirstTimeDataCall && selectedItems.value.length === 0) {
          await loading.present();
          loadingPresented = true;
        }

        const lastRecId = (await storage.get('last_rec_id')) || '0';
        const params = { lst_rec_id: lastRecId };

        // If notifications are already on screen, a 204 only means "no new
        // items"; don't pop "no data available" over the existing list.
        const hasVisibleNotifications = selectedItems.value.length > 0;

        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Noti, params, {
          showEmptyToast: !hasVisibleNotifications,
        });

        if (response.status === 200) {
          const responsejson = response.data;
          const arrData = Array.isArray(responsejson?.arr_data) ? responsejson.arr_data : [];
          const fetchedItems = arrData.map((item: any, index: number) => ({
            ...item,
            id: item.rec_id ?? `notification-${Date.now()}-${index}`,
            rec_id: item.rec_id,
            msg: item.msg,
            date: DATE_FIELDS.reduce((value, field) => value ?? item?.[field], null),
            unread: true,
            selected: false,
          }));

          if (fetchedItems.length > 0) {
            const lastRecId = arrData[0]?.rec_id;
            if (lastRecId) storage.set('last_rec_id', lastRecId);
            await storage.set('selectedItems', fetchedItems);
            await loadItemsFromStorage();
          }
        } else if (response.status === 204) {
          // No new notifications; keep existing cached notifications.
        }
      } finally {
        if (loadingPresented) {
          await loading.dismiss();
        }
        // The first request is done; later refreshes stay silent.
        isFirstTimeDataCall = false;
      }
    };

    const shareItem = async (item: any) => {
      try {
        await Share.share({
          title: 'Share Notification',
          text: `Check out this notification: ${item.msg}`,
          dialogTitle: 'Share Notification',
        });
        await markAsRead(item);
      } catch (error) {
        console.error('Error sharing:', error);
        showToastMessage('Unable to share this notification.', 'danger');
      }
    };


    const confirmDeleteAll = async () => {
      const count = selectedItems.value.length;
      const alert = await alertController.create({
        header: 'Delete all notifications?',
        message: `This will permanently delete ${count} notification${count === 1 ? '' : 's'}. This action cannot be undone.`,
        buttons: [
          {
            text: 'No',
            role: 'cancel',
          },
          {
            text: 'Yes',
            role: 'destructive',
            handler: () => {
              selectedItems.value = [];
              storage.set('selectedItems', []);
              showToastMessage('All notifications deleted.', 'primary');
            },
          },
        ],
      });
      await alert.present();
    };

    // Computed property to check if at least one item is selected
    const isAnyNotificationSelected = computed(() => {
      return selectedItems.value.some(item => item.selected);
    });

    const confirmDeleteSelected = async () => {
      const selectedCount = selectedItems.value.filter((item: any) => item.selected).length;

      if (!selectedCount) {
        const alert = await alertController.create({
          header: 'No notifications selected',
          message: 'Select at least one notification to delete.',
          buttons: ['OK'],
        });
        await alert.present();
        return;
      }

      const alert = await alertController.create({
        header: 'Delete selected notifications?',
        message: `This will permanently delete ${selectedCount} selected notification${selectedCount === 1 ? '' : 's'}. This action cannot be undone.`,
        buttons: [
          {
            text: 'No',
            role: 'cancel',
          },
          {
            text: 'Yes',
            role: 'destructive',
            handler: () => {
              selectedItems.value = selectedItems.value.filter((item: any) => !item.selected);
              storage.set('selectedItems', selectedItems.value);
              showToastMessage('Selected notifications deleted.', 'primary');
            },
          },
        ],
      });
      await alert.present();
    };

    onMounted(async () => {
    useBackButton(9999, async () => {
      const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');
            });

            // Load cached notifications first so the spinner only appears when
            // the screen is still blank.
            await loadItemsFromStorage();
            fetchDataFromAPI();

    });

    return {
      selectedItems,
      groupedNotifications,
      markAsRead,
      openNotification,
      fetchDataFromAPI,
      shareItem,
      confirmDeleteAll,
      confirmDeleteSelected,
      isAnyNotificationSelected,
      getSeverity,
      formatNotificationTime,
    };
  },
});
</script>


<style scoped>

/* Bottom fixed action bar */
.bottom-action-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 9px 12px calc(9px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--app-border);
  background: var(--app-surface);
  box-shadow: 0 -4px 16px rgba(19, 53, 36, 0.06);
  z-index: 100;
}

/* Control button width */
.footer-button {
  flex: 1;
  max-width: 220px;
  --border-radius: var(--app-radius-pill);
  --box-shadow: none;
  min-height: 42px;
  margin: 0;
  font-size: 0.82rem;
  font-weight: 650;
  text-transform: none;
  justify-content: center;
  align-items: center;
}

/* Delete Selected: filled app-theme action */
.delete-selected-button {
  --background: var(--app-brand-700);
  --background-hover: var(--ion-color-primary-tint);
  --color: #ffffff;
}

/* Delete All: outlined app-theme action, clearly separated */
.delete-all-button {
  --background: transparent;
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-color: var(--app-brand-700);
  --border-style: solid;
  --border-width: 1px;
  --color: var(--app-brand-700);
}

.action-divider {
  width: 1px;
  height: 26px;
  flex: 0 0 1px;
  background: var(--app-border);
}

.large-checkbox {
  display: inline-grid;
  width: 48px;
  height: 48px;
  place-items: center;
  --size: 22px;
  --checkbox-background-checked: var(--ion-color-primary);
  --border-color-checked: var(--ion-color-primary);
}

.notification-empty-state {
  min-height: 55vh;
}

/* ---- Day grouping ---- */
.notification-list {
  /* Reserve room for the fixed bottom action bar so the last card is not clipped. */
  padding: 2px 0 100px;
}

.notification-group {
  margin-bottom: 12px;
}

.day-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 18px 4px;
  position: sticky;
  top: 0;
  z-index: 5;
  background: var(--ion-background-color, #ffffff);
}

.day-header-title {
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ion-color-primary);
}

.day-header-unread {
  flex: 0 0 auto;
  padding: 3px 9px;
  border-radius: var(--app-radius-pill);
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--app-brand-700);
  font-size: 0.68rem;
  font-weight: 650;
}

.notification-card {
  width: auto;
  margin: 8px 14px;
}

.notification-card.selected {
  border-color: rgba(var(--ion-color-primary-rgb), 0.5);
  box-shadow: 0 0 0 2px rgba(var(--ion-color-primary-rgb), 0.08), var(--app-card-shadow-raised);
}

.notification-card ion-card-content {
  padding: 0;
}

.item-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  position: relative;
}

.text-row {
  display: flex;
  align-items: flex-start;
  width: 100%;
}

.text-block {
  flex: 1;
  min-width: 0;
  padding: 12px 14px 10px;
}

.notification-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.severity-chip {
  padding: 2px 8px;
  border-radius: var(--app-radius-pill);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.severity-critical {
  background: rgba(var(--ion-color-danger-rgb), 0.12);
  color: var(--ion-color-danger);
}

.severity-warning {
  background: rgba(var(--ion-color-warning-rgb), 0.18);
  color: var(--ion-color-warning-shade, #7a5a00);
}

.severity-info {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  color: var(--app-brand-700);
}

.notification-time {
  color: var(--app-text-muted, #68756f);
  font-size: 0.72rem;
  font-weight: 500;
}

.text {
  word-wrap: break-word;
  white-space: normal;
  color: var(--ion-text-color);
  font-size: 0.88rem;
  line-height: 1.45;
}

.separator {
  width: 100%;
  height: 1px;
  background-color: var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 2px 10px;
}

.share-button {
  --color: var(--ion-color-primary);
  --border-radius: var(--app-radius-12);
  --padding-start: 0;
  --padding-end: 0;
  width: 46px;
  height: 46px;
  margin: 0;
}

.share-button ion-icon {
  font-size: 25px;
}


ion-list {
  padding: 2px 0 100px;
  margin-bottom: 0 !important;
  background: transparent;
}

@media (max-width: 360px) {
  .footer-button {
    font-size: 0.74rem;
  }
}


</style>
