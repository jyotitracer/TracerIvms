<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="#" @click="goBack"></ion-back-button>
        </ion-buttons>

        <!-- Conditionally display the title or search input -->
        <ion-title v-if="!isSearching">Search Vehicle</ion-title>
        <ion-searchbar 
          v-if="isSearching" 
          class="vehicle-searchbar"
          placeholder="Search Vehicle" 
          v-model="searchQuery" 
          debounce="500" 
          @ionClear="clearSearch"
        ></ion-searchbar>

        <ion-buttons slot="end">
          <!-- Search icon to toggle search mode -->
          <ion-button class="search-toggle-button" @click="toggleSearch">
            <ion-icon :icon="isSearching ? closeOutline : searchOutline" class="search-toggle-icon" aria-hidden="true"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   
<ion-content fullscreen class="safe-bottom">
      <!-- Button Group to filter vehicle status -->
      <div class="button-group">
        <ion-button
          v-for="(label, index) in labels"
          :key="index"
          class="status-filter"
          :class="{'selected': selectedLabel === label}"
          @click="selectButton(label)"
          fill="clear"
        >
          <span class="filter-content">
            <span>{{ label }}</span>
            <span class="filter-count">{{ getStatusCount(label) }}</span>
          </span>
        </ion-button>
      </div>

      <!-- Display for the selected section (Moving, Stopped, Idle, All) -->
      <div v-if="selectedLabel === 'Moving'">
        <AppEmptyState
          v-if="movingItems.length === 0"
          icon="map-outline"
          title="No moving vehicles"
          description="Vehicles that are currently moving will appear here."
        />
        <ion-list v-else>
          <template v-for="(vehicle, index) in movingItems" :key="vehicle.vehid">
            <VehicleItem 
              :vehicle="vehicle" 
              @click="navigateToPage(vehicle)"
            />
            <!-- <ion-item-divider 
              v-if="index < movingItems.length - 1" 
              class="custom-divider">
            </ion-item-divider> -->
          </template>
        </ion-list>
      </div>

      <div v-else-if="selectedLabel === 'Stopped'">
        <AppEmptyState
          v-if="stoppedItems.length === 0"
          icon="map-outline"
          title="No stopped vehicles"
          description="Vehicles that are currently stopped will appear here."
        />
        <ion-list v-else>
          <template v-for="(vehicle, index) in stoppedItems" :key="vehicle.vehid">
            <VehicleItem 
              :vehicle="vehicle" 
              @click="navigateToPage(vehicle)"
            />
            <!-- <ion-item-divider 
              v-if="index < stoppedItems.length - 1" 
              class="custom-divider">
            </ion-item-divider> -->
          </template>
        </ion-list>
      </div>

      <div v-else-if="selectedLabel === 'Idle'">
        <AppEmptyState
          v-if="idleItems.length === 0"
          icon="map-outline"
          title="No idle vehicles"
          description="Vehicles that are currently idle will appear here."
        />
        <ion-list v-else>
          <template v-for="(vehicle, index) in idleItems" :key="vehicle.vehid">
            <VehicleItem 
              :vehicle="vehicle" 
              @click="navigateToPage(vehicle)"
            />
            <!-- <ion-item-divider 
              v-if="index < idleItems.length - 1" 
              class="custom-divider">
            </ion-item-divider> -->
          </template>
        </ion-list>
      </div>

      <div v-else-if="selectedLabel === 'All'">
        <AppEmptyState
          v-if="allItems.length === 0"
          icon="map-outline"
          title="No vehicles available"
          description="Vehicles will appear here once they are available."
        />
        <ion-list v-else>
          <template v-for="(vehicle, index) in allItems" :key="vehicle.vehid">
            <VehicleItem 
              :vehicle="vehicle" 
              @click="navigateToPage(vehicle)"
            />
            <!-- <ion-item-divider 
              v-if="index < allItems.length - 1" 
              class="custom-divider">
            </ion-item-divider> -->
          </template>
        </ion-list>
      </div>

    </ion-content>
  </ion-page>
</template>


<script>
import useNetwork from '@/services/networkService'; // Import the network service

import { ref, defineComponent, computed, onMounted } from 'vue';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonBackButton,
  IonButtons,
  IonSearchbar,
  IonButton,
  IonIcon,IonItemDivider,IonList,
} from '@ionic/vue';
import VehicleItem from '@/components/VehicleItem.vue';
import AppEmptyState from '@/components/AppEmptyState.vue';
import router from '@/router/index';
import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import { closeOutline, searchOutline } from 'ionicons/icons';

export default defineComponent({
  name: 'SearchVeh',
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    VehicleItem,
    IonBackButton,
    IonButtons,
    IonSearchbar,
    IonButton,
    IonIcon,
IonItemDivider,IonList,
AppEmptyState,
  },
  setup() {
    let isFirstTimeDataCall = true;

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    const items = ref([]); // Vehicle items
    const searchQuery = ref(''); // Search query bound to the search bar
    const isSearching = ref(false); // Flag to toggle search view
    const selectedLabel = ref('Moving'); // Track selected filter

    const labels = ['Moving', 'Stopped', 'Idle','All']; // Filter labels
    const getStatusCount = (label) => {
      if (label === 'All') return items.value.length;
      const statusByLabel = { Moving: '1', Idle: '2', Stopped: '3' };
      return items.value.filter(item => item.status === statusByLabel[label]).length;
    };

    // Load vehicle details from Key_GroupAPI
    const loadVehicleDetails = async () => {
      const storedGroupData = await storage.get(Constants.storageValue.Key_GroupAPI);
      console.log("display",storedGroupData);

      if (storedGroupData && storedGroupData.length > 0) {
        // Collect all vehicles from all groups
        items.value = storedGroupData.flatMap((group) =>
          group.veh_arr.map((veh) => ({
            vehid: veh.veh_id,
            vehname: veh.veh_no,
            vehstatus: veh.veh_sts, // status for filtering
            vehColor: veh.sts_colr,
            lat: veh.lat,
            lon: veh.lon,
            status: veh.status,
            loc_str: veh.loc_str
          }))
        );
      }
    };


    // Toggle search bar visibility
    const toggleSearch = () => {
      isSearching.value = !isSearching.value;
    };

    // Clear search input and exit search mode
    const clearSearch = () => {
      searchQuery.value = '';
      isSearching.value = false;
    };

    // Filter items based on selected label
    const filteredItems = computed(() => {
      const query = searchQuery.value.toLowerCase();
      const filtered = items.value.filter(item => 
        item.vehname.toLowerCase().includes(query)
      );

      // Filter by vehicle status
      if (selectedLabel.value === 'Moving') {
        return filtered.filter(item => item.status === '1');
      } else if (selectedLabel.value === 'Stopped') {
        return filtered.filter(item => item.status === '3');
      } else if (selectedLabel.value === 'Idle') {
        return filtered.filter(item => item.status === '2');
      }
      return filtered;
    });

    // Arrays to store vehicles by status
    const movingItems = computed(() => filteredItems.value.filter(item => item.status === '1'));
    const stoppedItems = computed(() => filteredItems.value.filter(item => item.status === '3'));
    const idleItems = computed(() => filteredItems.value.filter(item => item.status === '2'));
    const allItems = computed(() => filteredItems.value);

    // Select button for the filter
    const selectButton = (label) => {
      selectedLabel.value = label;
    };

    onMounted(async () => {
      initNetworkListener();

      await loadVehicleDetails(); // Load vehicle data from storage
      console.log("displaylost",items.value);

    });

    const navigateToPage = (veh) => {
     // console.log("displaydata",veh);
      router.replace({
        name: 'map',  // Parent page route name
        params: { vehLat: veh.lat, vehLon: veh.lon,arrayData: JSON.stringify([]), // Example array
        }  // Passing the selected lat/lon as query parameters
      });      
      goBack();
    };

    const goBack = () => {
      router.back();
    };

    const openSection = (item) => {
      // Logic to open detailed section for a specific item
      console.log("Opening section for", item);
    };

    return {
      goBack,
      navigateToPage,
      items,
      searchQuery,
      filteredItems,
      isSearching,
      toggleSearch,
      clearSearch,
      labels,
      getStatusCount,
      closeOutline,
      searchOutline,
      selectedLabel,
      selectButton,
      movingItems,
      stoppedItems,
      idleItems,
      allItems,
      openSection,
      isConnected, showReconnectedMessage, initNetworkListener

    };
  },
});
</script>
<style scoped>
.custom-divider {
  margin: 0;
  padding: 0;
  height: 0px;
  min-height: auto;
}

ion-item {
  --inner-padding-top: 0;
  --inner-padding-bottom: 0;
}

ion-list {
  padding: 0;
}


.button-group {
  display: flex;
  gap: 6px;
  margin: 10px 14px 12px;
  padding: 0;
}
.button-group .status-filter {
  --border-radius: var(--app-radius-12);
  --border-width: 1px;
  --border-style: solid;
  --border-color: var(--app-border);
  --color: var(--app-text-muted);
  --background: var(--app-surface);
  --padding-start: 8px;
  --padding-end: 8px;
  min-height: 42px;
  flex: 1;
  margin: 0;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0;
}

.button-group .status-filter.selected {
  --background: var(--ion-color-primary);
  --border-color: var(--ion-color-primary);
  --color: #fff;
  box-shadow: none;
}

.filter-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
  line-height: 1;
}

.filter-count {
  min-width: 17px;
  padding: 3px 4px;
  border-radius: var(--app-radius-pill);
  background: rgba(100, 115, 106, 0.12);
  color: inherit;
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1;
  text-align: center;
}

.status-filter.selected .filter-count {
  background: rgba(255, 255, 255, 0.2);
}

.vehicle-searchbar {
  min-width: 0;
  padding: 0 4px;
  --background: var(--app-surface-muted);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--ion-text-color);
  --icon-color: var(--ion-color-primary);
  --clear-button-color: var(--ion-color-primary);
  --placeholder-color: #536159;
  --placeholder-opacity: 1;
}

.search-toggle-button {
  --background: transparent;
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--ion-color-primary);
}

.search-toggle-icon {
  width: 21px;
  height: 21px;
  color: var(--ion-color-primary);
}

.item {
  margin-bottom: 10px;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--ion-background-color);
  padding: 5px 10px;
  border: 1px solid var(--app-border);
}

.item-details {
  padding: 5px 10px;
  border: 1px solid var(--app-border);
  background-color: #ffffff;
  align-items: center;
}

.network-status-bar {
  background-color:#00875A;
  color: white;
  text-align: center;
  padding: 5px;
  font-size: 14px;
}


.network-status-bar.connected {
  background-color: green;
}

</style>
