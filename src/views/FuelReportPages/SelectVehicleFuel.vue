<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Select Vehicle</ion-title>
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
        <ion-searchbar v-model="searchQuery" placeholder="Search Vehicle"></ion-searchbar>
      </div>
      <ion-list>
        <ion-item v-for="(page, index) in filteredItems" :key="index" @click="selectVehicle(page)">
          <!-- Vertical Bar with dynamic color -->
          <div class="status-bar" :style="{ backgroundColor: page.vehicleColor }"></div>
          <ion-label>{{ formatRegistrationNumber(page.vehicleName) }}</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import useNetwork from '@/services/networkService'; // Import the network service

import { defineComponent, onMounted, ref, computed } from 'vue';
import { IonButtons, IonBackButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonItem, IonList, IonSearchbar, IonLabel } from '@ionic/vue';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
import { loadVehicleDirectory } from '@/services/vehicleDirectory';
import { notifyReportFiltersChanged } from '@/services/reportFilterSync';
import { formatRegistrationNumber } from '@/utils/formatters';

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
    IonLabel
  },

  setup() {


    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    const selectedItems = ref([]);
    const searchQuery = ref('');

    const collectResponse = async () => {
      const vehicleDetails = await loadVehicleDirectory(
        Constants.storageValue.key_Fuel_VehicleDetails
      );

      selectedItems.value = vehicleDetails.map(veh => ({
        vehicleName: veh.vehname,
        vehicleId: veh.vehid,
        vehicleStatus: veh.vehstatus,
        status: veh.status,
        vehicleColor: veh.vehColor, // Include vehicleColor
        checked: String(veh.status) === '1' // Set `checked` based on `status`
      }));
    };

    onMounted(async () => {
      initNetworkListener();

      await collectResponse();
    });

    // const filteredItems = computed(() => {
    //   if (searchQuery.value) {
    //     return selectedItems.value.filter(item =>
    //       item.vehicleName.toLowerCase().includes(searchQuery.value.toLowerCase())
    //     );
    //   }
    //   return selectedItems.value;
    // });

    const filteredItems = computed(() => {
  const items = selectedItems.value;
  
  // Add "All Vehicles" item at the beginning
  const allVehiclesItem = {
    vehicleName: "All Vehicles",
    vehicleId: "all",
    vehicleStatus: null,
    status: null,
    vehicleColor: "#fff", // Default color for "All Vehicles"
    checked: false
  };

  // Filter based on search query if it exists
  if (searchQuery.value) {
    const filtered = items.filter(item =>
      item.vehicleName.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
    return [allVehiclesItem, ...filtered];
  }

  return [allVehiclesItem, ...items];
});

const selectVehicle = async (vehicle) => {
      // Persist the choice before navigating back so the report page reads the
      // new vehicle when it re-enters.
      try {
        await storage.set('selectedFuelVehicle', JSON.stringify(vehicle));
        notifyReportFiltersChanged();
      } catch (error) {
        console.error('Could not save the selected fuel vehicle:', error);
      }
      console.log('Selected vehicle saved:', vehicle);
      goBack();
    };
    const goBack = () => {
      window.history.back(); // Or this.$router.back();
    };

    return {
      selectedItems,
      searchQuery,
      filteredItems,
      selectVehicle,
      formatRegistrationNumber,
      isConnected, showReconnectedMessage, initNetworkListener,

      goBack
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

.search-toggle-container ion-searchbar {
  flex: 1;
  min-width: 0;
  padding: 0;
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--ion-text-color);
  --icon-color: var(--ion-color-primary);
  --placeholder-color: var(--app-text-muted, #66736b);
  --placeholder-opacity: 1;
}

ion-list {
  padding: 2px 14px 16px;
  background: transparent;
}

ion-list ion-item {
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-12);
  --padding-start: 0;
  --inner-padding-end: 14px;
  --min-height: 58px;
  margin: 7px 0;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: var(--app-radius-12);
  box-shadow: none;
  color: var(--ion-text-color);
  font-size: 0.86rem;
  font-weight: 650;
}

.status-bar {
  align-self: stretch;
  width: 4px;
  flex: 0 0 4px;
  margin-right: 12px;
  border-radius: var(--app-radius-8) 0 0 var(--app-radius-8);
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
</style>
