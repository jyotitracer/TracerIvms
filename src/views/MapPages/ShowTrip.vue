<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Show Trip</ion-title>
      </ion-toolbar>
    </ion-header>

    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   


<ion-content fullscreen class="safe-bottom">
      <div class="search-toggle-container">
        <ion-searchbar
          v-model="searchQuery"
          class="vehicle-search"
          placeholder="Search by vehicle number"
          show-clear-button="focus"
        ></ion-searchbar>
      </div>

      <ion-list v-if="filteredItems.length" class="vehicle-list" lines="none">
        <ion-item
          v-for="(page, index) in filteredItems"
          :key="index"
          button
          detail="false"
          class="vehicle-item"
          @click="selectVehicle(page)"
        >
          <div
            class="status-bar"
            :style="{ backgroundColor: page.vehicleColor || 'var(--ion-color-primary)' }"
            aria-hidden="true"
          ></div>
          <ion-label class="vehicle-label">
            <span class="vehicle-name">{{ formatRegistrationNumber(page.vehicleName) }}</span>
            <span class="vehicle-meta">
              <span class="status-indicator" :style="{ backgroundColor: page.vehicleColor || 'var(--ion-color-primary)' }"></span>
              <span class="vehicle-status">{{ normalizeStatusLabel(page.sts_str) }}</span>
            </span>
            <span v-if="page.loc_str" class="vehicle-location">
              <ion-icon :icon="locationOutline" aria-hidden="true"></ion-icon>
              {{ page.loc_str }}
            </span>
          </ion-label>
          <ion-icon :icon="chevronForwardOutline" class="vehicle-chevron" aria-hidden="true"></ion-icon>
        </ion-item>
      </ion-list>
      <AppEmptyState
        v-else
        icon="map-outline"
        :title="searchQuery ? 'No vehicles found' : 'No vehicles available'"
        :description="searchQuery ? 'Try another vehicle number.' : 'Vehicles will appear here when available.'"
      />
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import useNetwork from '@/services/networkService'; // Import the network service

import { defineComponent, onMounted, ref, computed } from 'vue';
import {
  IonButtons,
  IonBackButton,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonItem,
  IonList,
  IonSearchbar,
  IonLabel,
  IonIcon
} from '@ionic/vue';
import { chevronForwardOutline, locationOutline } from 'ionicons/icons';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
import AppEmptyState from '@/components/AppEmptyState.vue';
import { formatRegistrationNumber, normalizeStatusLabel } from '@/utils/formatters';
import router from '@/router/index'; // Assuming your router file is named router.js


export default defineComponent({
  components: {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonItem,
    IonList,
    IonSearchbar,
    IonLabel,
    IonIcon,
    AppEmptyState
  },

  setup() {
    let isFirstTimeDataCall = true;   const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    const selectedItems = ref([]);
    const searchQuery = ref('');

    const collectResponse = async () => {

      const storedGroupData = await storage.get(Constants.storageValue.Key_GroupAPI);
      
      if (storedGroupData && storedGroupData.length > 0) {
        // Collect all vehicles from all groups
        selectedItems.value = storedGroupData.flatMap((group) =>
          group.veh_arr.map((veh) => ({
            vehicleId: veh.veh_id,
            vehicleName: veh.veh_no,
            vehicleStatus: veh.veh_sts, // status for filtering
            vehicleColor: veh.sts_colr,
            lat: veh.lat,
            lon: veh.lon,
            sts_str: veh.sts_str,
            loc_str: veh.loc_str,
            status: veh.status,

          }))
        );
      }
     
    };

    onMounted(async () => {
      initNetworkListener();

      await collectResponse();
    });

    const filteredItems = computed(() => {
      const items = selectedItems.value;

      // Filter based on search query if it exists
      if (searchQuery.value) {
        return items.filter(item =>
          item.vehicleName.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
      }

      return items;
    });

    const selectVehicle = (vehicle) => {
      // Store the selected vehicle details in localStorage
      storage.set('showtripselectpage', JSON.stringify(vehicle));
      router.push('/tripvehiwise');
    };

    const goBack = () => {
      window.history.back(); // Or this.$router.back();
    };

    return {
      selectedItems,
      searchQuery,
      filteredItems,
      chevronForwardOutline,
      locationOutline,
      selectVehicle,
      goBack,
      formatRegistrationNumber,
      normalizeStatusLabel,
      isConnected, showReconnectedMessage, initNetworkListener

    };
  }
});
</script>

<style scoped>
.search-toggle-container {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px 6px;
}

.vehicle-search {
  flex: 1;
  min-width: 0;
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--ion-text-color);
  --icon-color: var(--ion-color-primary);
  --placeholder-color: var(--app-text-muted, #66736b);
  --placeholder-opacity: 1;
  padding: 0;
}

.vehicle-list {
  padding: 0 14px 14px;
  background: transparent;
}

.vehicle-item {
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-16);
  --inner-padding-end: 12px;
  --padding-start: 0;
  --min-height: 74px;
  margin: 8px 0;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: var(--app-radius-16);
  box-shadow: none;
  overflow: hidden;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.vehicle-item:active {
  transform: scale(0.99);
  box-shadow: none;
}

.vehicle-item ion-label {
  margin: 11px 0 11px 12px;
}

.vehicle-label {
  min-width: 0;
}

.vehicle-name {
  display: block;
  overflow: hidden;
  color: var(--ion-text-color);
  font-size: 0.92rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 5px;
}

.status-indicator {
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
}

.vehicle-status {
  overflow: hidden;
  color: var(--app-text-muted, #66736b);
  font-size: 0.73rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-location {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 5px;
  overflow: hidden;
  color: var(--app-text-muted, #66736b);
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-location ion-icon {
  flex: 0 0 13px;
  color: var(--ion-color-primary);
  font-size: 13px;
}

.vehicle-chevron {
  flex: 0 0 18px;
  color: var(--app-text-muted, #829087);
  font-size: 18px;
}

.status-bar {
  align-self: stretch;
  width: 4px;
  flex: 0 0 4px;
  border-radius: 0 3px 3px 0;
}

.network-status-bar {
  background-color: var(--ion-color-primary);
  color: white;
  text-align: center;
  padding: 5px;
  font-size: 14px;
}

.network-status-bar.connected {
  background-color: var(--ion-color-success);
}

@media (prefers-reduced-motion: reduce) {
  .vehicle-item {
    transition: none;
  }
}
</style>
