<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/group"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ groupname }}</ion-title>

         <!-- 🔥 RIGHT FILTER BUTTON -->
    <ion-buttons slot="end">
      <ion-button
        type="button"
        fill="clear"
        class="filter-button"
        aria-label="Filter vehicles by status"
        @click="openFilter"
      >
        <ion-icon :icon="filterOutline" style="color: var(--ion-color-primary); height: 24px; width: 24px;"></ion-icon>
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
      <ion-searchbar 
        placeholder="Search Vehicle"
        v-model="searchQuery"
      ></ion-searchbar>

      <AppEmptyState
        v-if="filteredItems.length === 0"
        icon="car-outline"
        :title="emptyStateTitle"
        :description="emptyStateDescription"
      />

    <ion-list v-else>

  <div
    v-for="(vehicle, index) in filteredItems"
    :key="vehicle.veh_id"
    class="custom-item"
  >

    <VehicleItem
      :vehicle="vehicle"
      :groupname="groupname"
      :isFavorite="isFavorite(vehicle)"
      v-long-press="() => openActionSheet(vehicle)"
      @favorite="openActionSheet(vehicle)"
    />

  </div>

</ion-list>

<!-- 🔥 EMPTY MESSAGE -->


      <ion-action-sheet
        v-if="showActionSheet"
        :is-open="showActionSheet"
        :buttons="actionSheetButtons"
        @did-dismiss="showActionSheet = false"
      />
    </ion-content>

    <!-- Status filter sheet: always mounted so is-open transitions reliably. -->
    <ion-modal
      :is-open="isFilterOpen"
      @did-dismiss="isFilterOpen = false"
      :breakpoints="[0, 0.6]"
      :initialBreakpoint="0.6"
    >
      <ion-content class="ion-padding">
        <div class="filter-header">
          <h4>Select Status</h4>
          <ion-button fill="clear" class="filter-close" aria-label="Close filter" @click="isFilterOpen = false">
            <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>

        <div class="filter-list">
          <div
            v-for="item in filterOptions"
            :key="item"
            class="filter-item"
            :class="{ selected: selectedFilter === item }"
            @click="selectFilter(item)"
          >
            <span class="filter-status">
              <span
                v-if="item !== 'All'"
                class="status-dot"
                :style="{ background: getFilterStatusColor(item) }"
                aria-hidden="true"
              ></span>
              <span>{{ item }}</span>
            </span>
            <ion-icon
              v-if="selectedFilter === item"
              :icon="checkmarkDone"
              class="check-icon"
            ></ion-icon>
          </div>
        </div>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script lang="ts">
import { ref, defineComponent, computed, onMounted,onUnmounted, watch } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonBackButton,
  IonButtons,
  IonItemDivider,
  IonSearchbar,
  IonActionSheet,  loadingController,IonButton,IonIcon, IonModal,

  alertController
} from '@ionic/vue';
import VehicleItem from '@/components/VehicleCustomeItem.vue';
import AppEmptyState from '@/components/AppEmptyState.vue';
import { useRoute,useRouter } from 'vue-router';
import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import { Share } from '@capacitor/share';
import useNetwork from '@/services/networkService'; // Import the network service
import { showToast,showToastMessage } from '@/services/toast'; // Custom toast utility
import { App } from '@capacitor/app';
import {  onIonViewWillLeave } from '@ionic/vue';
import { fetchData } from '@/services/ApiService';
import { formatDateTime, formatRegistrationNumber, getVehicleStatusLabel } from '@/utils/formatters';
import {
  getStatusColorPalette,
  getStatusColorsFromRows,
  resolveStatusColor,
  type StatusColorPalette,
} from '@/services/statusColors';
import { useBackButton } from '@ionic/vue';
import { filterOutline, closeOutline, checkmarkOutline, checkmarkDone, checkmarkCircleSharp } from 'ionicons/icons';

// Show the loading overlay only for the first data request of the session,
// not every time this page is opened.
let isFirstTimeDataCall = true;

export default defineComponent({
  name: 'DetailVehicle',
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    VehicleItem,
    IonBackButton,
    IonButtons,
    IonItemDivider,
    IonSearchbar,
    IonActionSheet,
    alertController,IonButton,IonIcon,IonModal,
    AppEmptyState,
  },

  
  setup() {
   
let hasMounted = false;

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    const route = useRoute(); // Access the current route
    const router = useRouter();

    const groupname=ref('');
        const groupid=ref('');
        const groupVehCount=ref(0);

    const items = ref([]);

     const isFilterOpen = ref(false)

// const filterOptions = computed(() => {
//   const statuses = items.value
//     .map(v => v.sts_str)
//     .filter(Boolean); // remove null/undefined

//   const uniqueStatuses = [...new Set(statuses)];

//   return ['All', ...uniqueStatuses];
// });

// Status colours advertised by the req_sts_clr (reqcolor) API, loaded from the
// cache written by storeStatusColorsFromApi. Only the colours are used here;
// the filter options themselves come from the vehicles currently in the list.
const apiStatusColors = ref<Record<string, string>>({});
const statusPalette = ref<StatusColorPalette | null>(null);

const loadStatusOptions = async () => {
  statusPalette.value = await getStatusColorPalette();
  const rows = await storage.get('VehicleStatusColor');
  apiStatusColors.value = getStatusColorsFromRows(rows);
};

// Canonical order for the fixed set of base statuses the app understands.
const STATUS_ORDER = ['Moving', 'Idle', 'Stopped', 'Towing', 'Offline'];

const filterOptions = computed(() => {
  // Build the filter from the statuses actually reported by the vehicles in
  // this list. Every status is reduced to its base label ("Moving at 104
  // Km/h" -> "Moving", "IGN ON No GPS" -> "Offline"), so telemetry or
  // ignition text never appears as a filter option. Because the list is the
  // source of truth, API-only statuses that no vehicle currently has (for
  // example the ignition/no-GPS variants) are not listed.
  const seen = new Set<string>();
  const statuses: string[] = [];

  for (const item of items.value as any[]) {
    const label = getVehicleStatusLabel(item);
    if (!label || label === 'Status unavailable') continue;

    const key = label.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    statuses.push(label);
  }

  statuses.sort((a, b) => {
    const aIndex = STATUS_ORDER.indexOf(a);
    const bIndex = STATUS_ORDER.indexOf(b);
    if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });

  return ['All', ...statuses];
});

const getFilterStatusColor = (label: string): string => {
  const apiColor = apiStatusColors.value[label];
  if (apiColor) return apiColor;
  if (!statusPalette.value) return 'var(--app-text-muted)';
  return resolveStatusColor(statusPalette.value, label);
};

const selectedFilter = ref('All');

const hasVehiclesForFilter = (label: string): boolean => {
  if (label === 'All') return true;
  return items.value.some(
    (item: any) => getVehicleStatusLabel(item).toLowerCase() === label.toLowerCase(),
  );
};

const emptyStateTitle = computed(() =>
  selectedFilter.value === 'All'
    ? 'Vehicles not available'
    : `No ${selectedFilter.value} vehicles`,
);

const emptyStateDescription = computed(() => {
  if (selectedFilter.value === 'All') {
    return 'Try another search or change the status filter.';
  }
  return `There are no vehicles with status "${selectedFilter.value}" right now.`;
});

const selectFilter = (item: string) => {
  selectedFilter.value = item;
  isFilterOpen.value = false;

  // Friendly feedback when the API exposes a status but no vehicle is in it.
  if (!hasVehiclesForFilter(item)) {
    showToastMessage(`No vehicles available for "${item}"`, 'medium');
  }
};

const openFilter = () => {
  isFilterOpen.value = true;
};

watch(filterOptions, (newVal) => {
  if (newVal.length === 0) return;
  if (!newVal.includes(selectedFilter.value)) {
    selectedFilter.value = 'All';
  }
});

const intervalId = ref<number | null>(null);  
  const searchQuery = ref('');
    const showActionSheet = ref(false);
    const actionSheetButtons = ref([]);
    const favorites = ref([]);
    let i=1;
    let backButtonListener;

     

    // Function to add a new item to the favorites array
    const addToFavorites = async (newItem,groupname) => {
  try {
    let storedFavorites = await storage.get(Constants.storageValue.Key_Fav_data);
    if (!storedFavorites) {
      storedFavorites = []; // Initialize as an empty array if there's nothing in storage
    }

    // Check if the vehicle is already in favorites
    const isAlreadyFavorite = storedFavorites.some(fav => fav.veh_id === newItem.veh_id);

    if (isAlreadyFavorite) {
      const alert = await alertController.create({
        message: 'This vehicle is already in your favourites.',
        buttons: ['OK']
      });
      await alert.present();
    } else {

      const itemWithGroup = {
        ...newItem, // Copy all properties from newItem
        groupname: groupname // Add the groupname field
      };

      console.log(itemWithGroup);
        // Add the new item to the array
      storedFavorites.push(itemWithGroup);


      // Save the updated array back to storage
      await storage.set(Constants.storageValue.Key_Fav_data, storedFavorites);
      //await storage.set(Constants.storageValue.Key_Fav_data_group, groupname.value);


      // Reload favorites after adding
      loadFavorites(2);

      //console.log('Added to Favorites', newItem);
      const alert = await alertController.create({
        message: 'Added to favourites',
        buttons: ['OK']
      });
      await alert.present();
    }
  } catch (error) {
    console.error('Error saving to favorites:', error);
  }
};

    // Function to retrieve the favorites array
    const loadFavorites = async (number) => {
      favorites.value = await storage.get(Constants.storageValue.Key_Fav_data) || [];
      console.log('Favorites loaded:', "number="+number+" "+favorites.value); // Debugging

    };

     // Fetch updated data from storage
    
async function DisplayStoredData() {
  
          const storedValues = await storage.get(Constants.storageValue.key_VehicleDetails_v1);
          console.log("storagefile",storedValues);
          // Group ids can arrive as either strings or numbers depending on the
          // route/API payload, so compare them as strings.
          if (
            storedValues &&
            String(storedValues.id) === String(groupid.value)
          ) {
            console.log("displaydata");
            items.value = storedValues.veh_arr || [];
            isFirstTimeDataCall=false;

          }
        
}



  const CallAPIForVehicleDetails = async () => {
  const params = {
    gp_id: groupid.value,
  };

  let loading: any = null;
  let loadingPresented = false;

  try {
    loading = await loadingController.create({
      message: 'Loading ...',
      backdropDismiss: true, // Makes the loading controller cancelable
    });

    // Show the spinner only while the screen is still blank. Once cached data
    // (or the first API response) has filled the list, background refreshes
    // stay silent.
    if (isFirstTimeDataCall) {
      await loading.present();
      loadingPresented = true;
    }

    const response = await fetchData(
      Constants.CONT.Mobile_Contro,
      Constants.CMD.req_group_vehicle,
      params
    );
    const responsejson = response.data;

    if (response.status === 200) {
      items.value = [];

      if (groupid.value == "all") {
        const allVehicles = responsejson.arr_data.flatMap(obj => obj.veh_arr);

        const saveData = {
          id: "all",
          name: "All Group",
          total_count: allVehicles.length,
          veh_arr: allVehicles
        };

        items.value = allVehicles;

        await storage.set(
          Constants.storageValue.key_VehicleDetails_v1,
          saveData
        );
      } else {
        const arrData = responsejson.arr_data[0];
        const dataValue = arrData.veh_arr.map(v => ({ ...v }));
        items.value = dataValue;
        console.log("DisplayResponse", dataValue);

        // ⭐ Save vehicle data to storage
        await storage.set(
          Constants.storageValue.key_VehicleDetails_v1,
          arrData
        );
      }

    } else if (response.status === 401) {
      console.error('Unauthorized:', responsejson.message);
    } else {
      console.error('Empty response data');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    // The very first attempt is done, so later automatic refreshes must never
    // bring the blocking spinner back.
    isFirstTimeDataCall = false;

    if (loadingPresented && loading) {
      await loading.dismiss();
    }
  }
};
  
// const filteredItems = computed(() => {
//   return items.value.filter((item) => {


//     console.log("item.sts_str",item.sts_str);
//     // 🔍 Search
//     const matchesSearch = item.veh_no
//       .toLowerCase()
//       .includes(searchQuery.value.toLowerCase());

//     // 🎯 Dynamic status filter
//     const matchesStatus =
//       selectedFilter.value === 'All' ||
//       item.sts_str === selectedFilter.value;

//     return matchesSearch && matchesStatus;
//   });
// });


const filteredItems = computed(() => {

  return items.value.filter((item: any) => {

    // 🔍 Search
    const matchesSearch = String(item?.veh_no ?? '')
      .toLowerCase()
      .includes(searchQuery.value.toLowerCase());

    // 🎯 Status Filter – compare canonical labels so "Moving" also matches
    // "Active", "Running" and numeric status 1, regardless of telemetry text.
    const matchesStatus =
      selectedFilter.value === 'All' ||
      getVehicleStatusLabel(item).toLowerCase() === selectedFilter.value.toLowerCase();

    return matchesSearch && matchesStatus;
  });

});


    onMounted(async () => {
  if (hasMounted) return;  // Prevent double call in dev
  hasMounted = true;


const groupData = route.query.group ? JSON.parse(route.query.group as string) : null;
if (groupData) 
{
  groupname.value = groupData.group;
groupid.value=groupData.group_id;
groupVehCount.value=groupData.total_count;
}


      initNetworkListener();

      await loadStatusOptions();
      
      await loadFavorites(1); // Load favorites when the component is mounted
      // First load
   

      // Load any cached vehicles first (so the spinner can stay hidden when the
      // list already has content), then refresh once and continue polling in
      // the background without blocking the UI.
      await DisplayStoredData();
      await CallAPIForVehicleDetails();

      const intervalTime = (groupid.value === 'all' ||
       Number(groupVehCount.value) > 80) ? 60000 : 30000;
       
      intervalId.value = setInterval(CallAPIForVehicleDetails, intervalTime);




    });
onUnmounted(() => {
  // Start interval
  

  if (intervalId.value) {
    clearInterval(intervalId.value);
  }

  if (backButtonListener) {
    backButtonListener.remove();
  }

});

onIonViewWillLeave(async () => {
  
                    if (showActionSheet.value) {
                          // Close ActionSheet if open
                          showActionSheet.value = false;
                          return; // Stop further back navigation
                        }
                
});


    const navigateToPage = async (vehicle,veh_id, veh_no,group) => {
      //console.log("displayData",JSON.stringify(vehicle));
     await storage.set('selectedVeh',JSON.stringify(vehicle));
      await storage.set('SelectGroup',group);

      // router.push({ 
      //   name: 'VehcileMapInfoTripPage', 
      //   params: { vehicleId: veh_id, vehicleName: veh_no,groupname:groupname.value} ,

      // });

      router.push(`/vehtabs/${veh_id}/${veh_no}/${groupname.value}/map`);

    };

    const isFavorite = (vehicle) => {
  const favExists = favorites.value && favorites.value.some(fav => fav.veh_id === vehicle.veh_id);
  //console.log('Checking if favorite:', vehicle.veh_id, '->', favExists); // Log the vehicle ID and favorite status
  return favExists;
};

    const goBack = () => {
       // ✅ If the ActionSheet is open, close it first
  if (showActionSheet.value) {
    showActionSheet.value = false;
    return; // stop here, don’t navigate back yet
  }
      router.back();
    };

    const openActionSheet = (vehicle) => {
      actionSheetButtons.value = [
        {
          text: 'Add to favourites',
          handler: async () => {
            const alert = await alertController.create({
              header: 'Add to favourites?',
              message: 'Do you want to add this vehicle to your favourites?',
              buttons: [
                {
                  text: 'No',
                  role: 'cancel',
                  handler: () => {
                    // console.log('Cancelled');
                  }
                },
                {
                  text: 'Yes',
                  handler: async () => {
                    addToFavorites(vehicle,groupname.value);
                    console.log('Add to Favorites', groupname+" "+vehicle);
                    loadFavorites(); // Reload favorites after adding
                    console.log("Favorites Array", favorites.value);
                  }
                }
              ]
            });
            await alert.present();
          }
        },
        {
          text: 'Share Location',
          handler: async () => {
            console.log('Share Location', vehicle);
            const uri = `http://maps.google.com/maps?q=${vehicle.lat},${vehicle.lon}`;
            const vehicle_no = `Vehicle Number: ${formatRegistrationNumber(vehicle.veh_no)}`;
            const current_sts = `Vehicle Current Status: ${vehicle.sts_str}`;
            const vehicle_date_time = `Date and Time: ${formatDateTime(vehicle.rec_dt)}`;
            const subj = `\n${vehicle_no}\n${current_sts}\n${vehicle_date_time}`;
            const finalUri = uri + subj;

            try {
              await Share.share({
                title: 'Share via',
                text: finalUri,
                dialogTitle: 'Share via',
              });
            } catch (error) {
              console.error('Error sharing', error);
            }
          }
        },
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ];
      showActionSheet.value = true;
    };

   

    return {
      navigateToPage,
      isFavorite,
      goBack,
      groupname,groupid,groupVehCount,
      items,
      searchQuery,
      filteredItems,
      showActionSheet,
      actionSheetButtons,
      openActionSheet,
      favorites,
      addToFavorites,
        loadFavorites,
    // 🔥 ADD THESE
    isFilterOpen,
    openFilter,
    filterOptions,
    selectedFilter,
    selectFilter,filterOutline,closeOutline, checkmarkOutline,checkmarkDone,checkmarkCircleSharp,
    getFilterStatusColor,
    emptyStateTitle,
    emptyStateDescription,
      isConnected, showReconnectedMessage, initNetworkListener,intervalId,

    };
  },
});
</script>

<style scoped>

ion-content {
  --background: var(--ion-background-color);
}

.custom-item {
  border-radius: var(--app-radius-16);
  background: var(--app-surface);
  margin: 10px 16px;
  padding: 5px 8px;
  border: none;
  box-shadow:
    0 0 0 1px rgba(var(--ion-color-primary-rgb), 0.09),
    0 8px 24px rgba(19, 53, 36, 0.08);
  transition: box-shadow 0.18s ease;
}

.custom-item:active {
  box-shadow:
    0 0 0 1px rgba(var(--ion-color-primary-rgb), 0.2),
    0 10px 28px rgba(19, 53, 36, 0.12);
}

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
  background: transparent;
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
.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.filter-header h4 {
  margin: 0;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1.1rem;
}

.filter-button {
  width: 44px;
  min-width: 44px;
  height: 44px;
  min-height: 44px;
  margin: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  --box-shadow: none;
}

.filter-close {
  width: 32px;
  min-width: 32px;
  height: 32px;
  min-height: 32px;
  margin: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  --background: transparent;
  --background-hover: transparent;
  --background-activated: transparent;
  --color: var(--app-text-muted);
  --box-shadow: none;
  font-size: 20px;
}

.filter-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-16);
  background: var(--app-surface-muted);
  color: var(--ion-text-color);
  font-weight: 500;
}

.filter-item:active {
  background: rgba(var(--ion-color-primary-rgb), 0.12);
}

.filter-status {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-dot {
  width: 12px;
  height: 12px;
  flex: 0 0 12px;
  border-radius: 50%;
  background: var(--app-text-muted);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.06);
}

.filter-item.selected {
  border-color: rgba(var(--ion-color-primary-rgb), 0.42);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary);
  font-weight: 600;
}

.check-icon {
  color: var(--ion-color-primary);
  font-weight: bolder;
  font-size: 24px;
}
</style>
