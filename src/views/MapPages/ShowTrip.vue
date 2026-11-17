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
            <span class="vehicle-name">{{ page.vehicleName }}</span>
            <span class="vehicle-meta">
              <span class="status-indicator" :style="{ backgroundColor: page.vehicleColor || 'var(--ion-color-primary)' }"></span>
              <span class="vehicle-status">{{ page.sts_str || 'Status unavailable' }}</span>
            </span>
            <span v-if="page.loc_str" class="vehicle-location">
              <ion-icon :icon="locationOutline" aria-hidden="true"></ion-icon>
              {{ page.loc_str }}
            </span>
          </ion-label>
          <ion-icon :icon="chevronForwardOutline" class="vehicle-chevron" aria-hidden="true"></ion-icon>
        </ion-item>
      </ion-list>
      <div v-else class="empty-state">
        <div class="empty-icon" aria-hidden="true">
          <ion-icon :icon="searchOutline"></ion-icon>
        </div>
        <h2>{{ searchQuery ? 'No vehicles found' : 'No vehicles available' }}</h2>
        <p>{{ searchQuery ? 'Try another vehicle number.' : 'Vehicles will appear here when available.' }}</p>
      </div>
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
import { chevronForwardOutline, locationOutline, searchOutline } from 'ionicons/icons';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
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
    IonIcon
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
      searchOutline,
      selectVehicle,
      goBack,
      isConnected, showReconnectedMessage, initNetworkListener

    };
  }
});
</script>

<style scoped>
.search-toggle-container {
  padding: 18px 16px 8px;
}

.empty-icon {
  display: grid;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 15px;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  color: var(--ion-color-primary);
}

.vehicle-search {
  --background: var(--app-surface, #ffffff);
  --border-radius: 14px;
  --box-shadow: 0 4px 14px rgba(20, 54, 38, 0.07);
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
  --border-radius: 15px;
  --inner-padding-end: 12px;
  --padding-start: 0;
  --min-height: 74px;
  margin: 8px 0;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: 15px;
  box-shadow: 0 4px 13px rgba(20, 54, 38, 0.055);
  overflow: hidden;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.vehicle-item:active {
  transform: scale(0.99);
  box-shadow: 0 2px 7px rgba(20, 54, 38, 0.08);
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

.empty-state {
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 18px 16px;
  padding: 28px 20px;
  border: 1px dashed var(--app-border, rgba(var(--ion-color-primary-rgb), 0.2));
  border-radius: 18px;
  background: var(--app-surface, #ffffff);
  text-align: center;
}

.empty-icon {
  flex-basis: 44px;
  width: 44px;
  height: 44px;
  border-radius: 14px;
}

.empty-icon ion-icon {
  font-size: 21px;
}

.empty-state h2 {
  margin: 13px 0 0;
  color: var(--ion-text-color);
  font-size: 0.95rem;
  font-weight: 700;
}

.empty-state p {
  margin: 5px 0 0;
  color: var(--app-text-muted, #66736b);
  font-size: 0.8rem;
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
