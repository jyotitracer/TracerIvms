<template>
  <ion-page>
    <ion-header>
        <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="#" @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Trip Summary</ion-title>
      </ion-toolbar>
      </ion-header>

      <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   


<ion-content fullscreen class="safe-bottom">
      <!-- Button group for filter -->
      <div class="button-group" role="group" aria-label="Trip date range">
        <ion-button
          v-for="(label, index) in labels"
          :key="index"
          class="trip-period-button"
          :class="{ selected: selectedLabel === label }"
          :aria-pressed="selectedLabel === label"
          @click="selectButton(label)"
        >
          {{ label }}
        </ion-button>
      </div>

      <section
        v-if="selectedItems.length > 0 && hasDataForSelectedLabel"
        class="summary-section"
        aria-label="Trip overview"
      >
        <div class="summary-heading">
          <h2>Trip overview</h2>
          <span>{{ selectedLabel }}</span>
        </div>
        <div class="grid-container">
          <div class="detail-right">
            <span class="Total-Lable">Total trips</span>
            <span class="Total_Values">{{ TotalCount }}</span>
          </div>
          <div class="detail-right">
            <span class="Total-Lable">Distance</span>
            <span class="Total_Values">{{ TotalDist }}</span>
          </div>
          <div class="detail-right">
            <span class="Total-Lable">Duration</span>
            <span class="Total_Values">{{ TotalDur }}</span>
          </div>
        </div>
      </section>

      <!-- Display for Today -->
      <div v-if="selectedLabel === 'Today'">
        <!-- Check if todayItems is empty -->
        <AppEmptyState
          v-if="todayItems.length === 0"
          icon="list-sharp"
          title="No trips recorded today"
          description="Try another date range to view recorded trips."
        />
        <div v-for="(item, index) in todayItems" :key="index" class="item" >
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance">{{ detail.distance }}</span>
                    <span class="detail-duration">{{ detail.tot_duration }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Display for Yesterday -->
      <div v-else-if="selectedLabel === 'Yesterday'">
        <!-- Check if yesterdayItems is empty -->
        <AppEmptyState
          v-if="yesterdayItems.length === 0"
          icon="list-sharp"
          title="No trips recorded yesterday"
          description="Try another date range to view recorded trips."
        />
        <div v-for="(item, index) in yesterdayItems" :key="index" class="item">
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance">{{ detail.distance }}</span>
                    <span class="detail-duration">{{ detail.tot_duration }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Display for Week -->
      <div v-else-if="selectedLabel === 'Week'">
        <!-- Check if weekItems is empty -->
        <AppEmptyState
          v-if="weekItems.length === 0"
          icon="list-sharp"
          title="No trips recorded this week"
          description="Try another date range to view recorded trips."
        />
        <div v-for="(item, index) in weekItems" :key="index" class="item">
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance">{{ detail.distance }}</span>
                    <span class="detail-duration">{{ detail.tot_duration }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Display for Month -->
      <div v-else-if="selectedLabel === 'Month'">
        <!-- Check if monthItems is empty -->
        <AppEmptyState
          v-if="monthItems.length === 0"
          icon="list-sharp"
          title="No trips recorded this month"
          description="Try another date range to view recorded trips."
        />
        <div v-for="(item, index) in monthItems" :key="index" class="item">
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance">{{ detail.distance }}</span>
                    <span class="detail-duration">{{ detail.tot_duration }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

    </ion-content>
  </ion-page>
</template>

<script>
import useNetwork from '@/services/networkService'; // Import the network service

import { ref, onMounted,computed } from 'vue';
import { IonButton, IonItemDivider, IonPage, IonHeader, IonContent, IonToolbar, IonIcon, loadingController,IonButtons,
    IonBackButton
 } from '@ionic/vue';
import { close } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import Constants from "@/common/constants";
import { fetchData } from "@/services/ApiService";
import { Network } from '@capacitor/network';
import { showToast,showToastMessage } from '@/services/toast'; // Import toast utility function
import router from '@/router/index'; // Assuming your router file is named router.js
    import storage from "@/services/storagefile";
import AppEmptyState from '@/components/AppEmptyState.vue';
import { formatDate, formatTime } from '@/utils/formatters';

addIcons({ close });

// Shared across mounts: show the spinner only for this page's first data
// request in the current app session, not every time the page is opened.
let isFirstTimeDataCall = true;

export default {
  name: 'DateFilterButtons',
  components: {
    IonButton,
    IonItemDivider,
    IonPage,
    IonHeader,
    IonContent,
    IonToolbar,
    loadingController,
    IonIcon,
    IonButtons,
    IonBackButton,
    AppEmptyState
  },
 
   setup(props) {

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    // Reactive data
    const labels = ['Today', 'Yesterday', 'Week', 'Month'];
    const selectedLabel = ref('Today');
    const closeIcon = close;
    let req_period_type = '1';
    const selectedItems = ref([]);  // Make selectedItems reactive



    // Reactive arrays
    const todayItems = ref([]);     // Make reactive
    const yesterdayItems = ref([]);
    const weekItems = ref([]);
    const monthItems = ref([]);

    const TotalCount = ref(0);
    const TotalDist = ref(0);
    const TotalDur = ref(0);

    const historyarray=ref([]);


  // Computed property to check if data exists for the selected label
  const hasDataForSelectedLabel = computed(() => {
    if (selectedLabel.value === 'Today') {
      return todayItems.value.length > 0;
    } else if (selectedLabel.value === 'Yesterday') {
      return yesterdayItems.value.length > 0;
    } else if (selectedLabel.value === 'Week') {
      return weekItems.value.length > 0;
    } else if (selectedLabel.value === 'Month') {
      return monthItems.value.length > 0;
    }
    return false;
  });

  const formatTripTime = (value) => formatTime(value) || String(value ?? '');

    // Method to select button and fetch data
    const selectButton = async (label) => {
      selectedLabel.value = label;
      const status = await Network.getStatus();
      if (status.connected) {
        CallAPIForData();
      } else {
        showToast();
      }
    };


    const CallTripPath = async (st_date_1, ed_date, veh_id) => {
      // Opening a trip path is a direct user action, so always show its own
      // spinner and always dismiss it. Tying it to the page's first-load flag
      // could leave it stuck when that flag changed in the meantime.
      let loading = null;
      let loadingPresented = false;

      try {
        loading = await loadingController.create({
          backdropDismiss: true // Makes the loading controller cancelable
        });
        await loading.present();
        loadingPresented = true;

        console.log(st_date_1 + " " + ed_date + " " + veh_id);

        const params = {
          veh_id: veh_id,
          fdate: st_date_1,
          edate: ed_date,
        };

        // Make the API call
        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_trip_path, params);
        const responsejson = response.data;

        if (response.status === 200) {

                    console.log("displayData",responsejson);
  // Odometer values
  const odometerLast = parseInt(responsejson.arr_data[responsejson.arr_data.length - 1].odometer);
              const odometerFirst = parseInt(responsejson.arr_data[0].odometer);
              const start_loc = responsejson.arr_data[0].location;
              const end_loc = responsejson.arr_data[responsejson.arr_data.length - 1].location;

              const distance = ((odometerLast - odometerFirst) / 1000).toFixed(1);

              // Dates and times
              const lastDate = `${responsejson.arr_data[responsejson.arr_data.length - 1].rtcdate} ${responsejson.arr_data[responsejson.arr_data.length - 1].rtctime}`;
              const firstDate = `${responsejson.arr_data[0].rtcdate} ${responsejson.arr_data[0].rtctime}`;

              const format = "yyyy-MM-dd HH:mm:ss"; // Date format


             

              // Calculate time difference
              const calculateDuration = (start, end) => {

                            console.log("dattime",start+" "+end);
            // Convert string dates to actual Date objects
            const startDate = new Date(start.split('-').reverse().join('-'));
              const endDate = new Date(end.split('-').reverse().join('-'));

              // Get the difference in milliseconds
              const diffMs = endDate - startDate;

                          
                // Calculate days, hours, minutes, and seconds
                const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

                // Format the result
                let result = '';

                if (days > 0) result += `${days} day${days > 1 ? 's' : ''}, `;
                if (hours > 0) result += `${hours} hour${hours > 1 ? 's' : ''}, `;

                if (minutes > 0) {
                  result += `${minutes} minute${minutes > 1 ? 's' : ''}`;
                } else if (seconds > 0) {
                  result += `${seconds} second${seconds > 1 ? 's' : ''}`;
                }

                return result;

              };

              // Calculate duration
              const duration = calculateDuration(firstDate, lastDate);


              const ConvertSecondToHHMMSSString=(nSecondTime)=>{
                 // Calculate hours, minutes, and seconds
              const h = Math.floor(nSecondTime / 3600);
              const m = Math.floor((nSecondTime % 3600) / 60);
              const s = nSecondTime % 60;

              // Format each part
              const sh = h > 0 ? `${h} h` : '';
              const sm = m > 0 ? `${h > 0 && s === 0 && m < 10 ? '0' : ''}${m} m` : '';
              const ss = s === 0 && (h > 0 || m > 0)
                  ? ''
                  : `${(s < 10 && (h > 0 || m > 0)) ? '0' : ''}${s} s`;

              // Combine the parts with appropriate spacing
              return `${sh}${h > 0 ? ' ' : ''}${sm}${m > 0 ? ' ' : ''}${ss}`.trim();
              };

                // Function to return event status message based on event type
                const getEventStatus = (event_type,status,speed,stoppage) => {

                 // console.log("vehicleJyo",event_type);

                  if (event_type === Constants.eventType.Event_Type_Moving) {
                    return `${status} at ${speed} Km/h`;
                  } else {
                    return `${status} for ${ConvertSecondToHHMMSSString(stoppage)}`;
                  }
                };

       
                  historyarray.value = responsejson.arr_data
                      .filter((item) => item.lat && item.lon) // Filter out invalid lat/lon
                      .map((item) => ({
                        recId: item.rec_id,
                        lat: parseFloat(item.lat),
                        lon: parseFloat(item.lon),
                        location: item.location,
                        speed: parseInt(item.speed, 10),
                        vehNo: item.veh_no,
                        rtcDate: item.rtcdate,
                        rtcTime: item.rtctime,
                        driverName: item.driver_name,
                        distance: distance,
                        duration: duration,
                        start_loc: start_loc,
                        end_loc: end_loc,
                        driver_name: item.driver_name,
                        event_type: item.event_type,
                        label: item.label,
                        stoppage: item.stoppage_dur,
                        event_status: getEventStatus(item.event_type, item.label, parseInt(item.speed, 10), item.stoppage_dur),
                      }));
                    
            


                      router.replace({
                      name: 'map',  // Parent page route name
                      params: { vehLat: 0, vehLon: 0,arrayData:JSON.stringify(historyarray.value) }  // Passing the selected lat/lon as query parameters
                    });  
                
                     
        } else if (response.status === 401) {
          console.error('Unauthorized:', responsejson.message);
          showToastMessage('Your session has expired. Please sign in again.', 'danger');
        } else {
          console.error('Empty response data');
          showToastMessage('No trip path available for this trip.', 'medium');
        }
      } catch (error) {
        console.error('Error:', error);
        showToastMessage('Unable to load the trip path. Please try again.', 'danger');
      } finally {
        if (loadingPresented && loading) {
          await loading.dismiss();
        }
      }
    };

        
    const openSection = (itemDetails) => {
      

      CallTripPath(itemDetails.st_date_1,itemDetails.ed_date,itemDetails.veh_id);

    };

    const closeSection = () => {
    };

    // API call logic
    const CallAPIForData = async () => {
      const storedVehicle = await storage.get('showtripselectpage');
      const vehicle = JSON.parse(storedVehicle);

      let loading = null;
      let loadingPresented = false;
      let req_period_type = '';

      try {
        loading = await loadingController.create({
          message: "Loading...",
          backdropDismiss: true // Makes the loading controller cancelable
        });

        // Only block the screen for the first trip-summary load of the session.
        if (isFirstTimeDataCall) {
          await loading.present();
          loadingPresented = true;
        }

        if (selectedLabel.value === "Today") req_period_type = '1';
        else if (selectedLabel.value === "Yesterday") req_period_type = '2';
        else if (selectedLabel.value === "Week") req_period_type = '3';
        else if (selectedLabel.value === "Month") req_period_type = '4';

        const params = {
          element_id: vehicle.vehicleId,
          rpt_type: "1",
          is_smry: "0",
          req_period: req_period_type,
        };

        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Vehi_trip, params);
        const responsejson = response.data;

        if (response.status === 200) {
          const arrData = responsejson.arr_data;
          todayItems.value = [];  // Clear previous data reactively
          yesterdayItems.value = [];
          weekItems.value = [];
          monthItems.value = [];
          TotalCount.value = 0;
          TotalDist.value = 0;
          TotalDur.value = 0;
          selectedItems.value = [];

          if (arrData) {
            arrData.arr_trip.forEach(trip => {
              Object.keys(trip).forEach(timestamp => {
                const details = trip[timestamp];
                const date = new Date(timestamp * 1000);
                const dateString = formatDate(date);

                // Organize items based on selected period
                if (req_period_type === '1') {
                  todayItems.value.push({ dateString, details });
                  selectedItems.value = todayItems.value;
                } else if (req_period_type === '2') {
                  yesterdayItems.value.push({ dateString, details });
                  selectedItems.value = yesterdayItems.value;
                } else if (req_period_type === '3') {
                  weekItems.value.push({ dateString, details });
                  selectedItems.value = weekItems.value;
                } else if (req_period_type === '4') {
                  monthItems.value.push({ dateString, details });
                  selectedItems.value = monthItems.value;
                }
              });
            });

            TotalCount.value = arrData.smry.trip_count;
            TotalDist.value = arrData.smry.smry_dist;
            TotalDur.value = arrData.smry.smry_dur;
          }
        } else if (response.status === 204) {
          // ApiService already surfaced "No data available." for this response.
          todayItems.value = [];
          yesterdayItems.value = [];
          weekItems.value = [];
          monthItems.value = [];
          TotalCount.value = 0;
          TotalDist.value = 0;
          TotalDur.value = 0;
          selectedItems.value = [];
        } else if (response.status === 401) {
          console.error('Session expired:', responsejson?.message);
          await showToastMessage(responsejson?.message || 'Your session has expired. Please sign in again.', 'danger');
        } else {
          console.error("Error: ", response.status, responsejson);
          await showToastMessage('Unable to load trip details. Please try again.', 'danger');
        }
      } catch (error) {
        console.error("API Error: ", error);
        showToastMessage('Unable to load trip details. Please check your connection.', 'danger');
      } finally {
        // First request is done; later refreshes stay silent.
        isFirstTimeDataCall = false;
        if (loadingPresented && loading) {
          await loading.dismiss();
        }
      }
    };

    const goBack = () => {
      // Navigate to the selected page
      router.back();
    };  
    onMounted(async () => {

      initNetworkListener();

      const status = await Network.getStatus();
      if (status.connected) {
        CallAPIForData();
      } else {
        showToast();
      }
    });

    return {
      historyarray,
      isConnected, showReconnectedMessage, initNetworkListener,
      goBack,
      labels,
      selectedLabel,
      closeIcon,
      TotalCount,
      TotalDist,
      TotalDur,
      todayItems,
      yesterdayItems,
      weekItems,
      monthItems,
      selectedItems,
      selectButton,
      openSection,
      closeSection,
      hasDataForSelectedLabel,
      formatTripTime
    };
  },

};
</script>

<style scoped>
.custom-divider {
  margin: 0; /* Remove margin */
  padding: 0; /* Remove padding */
  height: 0px; /* Control the height of the divider */
  min-height: 5px;
}

.button-group {
  display: flex;
  position: sticky;
  top: 0;
  z-index: 20;
  gap: 4px;
  margin: 0 0 10px;
  padding: 8px 4px 4px;
  border: 0;
  border-bottom: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-radius: 0 0 16px 16px;
  background: var(--app-surface, #ffffff);
  box-shadow: none;
}

.button-group::before,
.button-group::after {
  content: "";
  flex: 1;
  max-width: 10px;
}

.trip-period-button {
  --background: transparent;
  --background-activated: rgba(var(--ion-color-primary-rgb), 0.12);
  --background-focused: rgba(var(--ion-color-primary-rgb), 0.08);
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--app-text-muted, var(--ion-color-primary));
  --padding-bottom: 0;
  --padding-top: 0;
  min-height: 42px;
  margin: 0;
  flex: 1;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}

.trip-period-button.selected {
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --background-focused: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --box-shadow: none;
  --color: #ffffff;
}

.summary-section {
  margin: 14px 14px 18px;
}

.summary-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 2px 9px;
}

.summary-heading h2 {
  margin: 0;
  color: var(--ion-text-color);
  font-size: 1rem;
  font-weight: 700;
}

.summary-heading > span {
  padding: 5px 9px;
  border-radius: var(--app-radius-pill);
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--ion-color-primary);
  font-size: 0.7rem;
  font-weight: 700;
}

.item {
  margin: 12px 14px;
  border: 1px solid var(--app-border, rgba(22, 75, 50, 0.09));
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
  overflow: hidden;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 40px;
  padding: 9px 13px;
  border-bottom: 1px solid var(--app-border, rgba(22, 75, 50, 0.08));
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.06));
  color: var(--ion-color-primary);
  font-size: 0.88rem;
  font-weight: 700;
}

.item-header::before {
  content: "";
  width: 7px;
  height: 7px;
  margin-right: 9px;
  border-radius: 50%;
  background: var(--ion-color-primary);
  box-shadow: 0 0 0 4px rgba(var(--ion-color-primary-rgb), 0.1);
}

.item-details {
  padding: 3px 9px;
  background: var(--app-surface, #ffffff);
}

.item-details ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.detail-row {
  display: block;
  padding: 4px 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.detail-row:active .detail-container {
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.06));
}

.detail-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  flex: 0 0 94px;
  text-align: right;
}

.detail-container {
  display: flex;
  gap: 8px;
  width: 100%;
  align-items: center;
  min-height: 56px;
  padding: 7px;
  border-radius: var(--app-radius-12);
  transition: background-color 0.15s ease;
}

.detail-time {
  flex: 0 0 48px;
  padding: 6px 4px;
  border-radius: var(--app-radius-8);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary);
  font-size: 0.76rem;
  font-weight: 700;
  text-align: center;
}

.detail-location {
  flex: 1;
  min-width: 0;
  color: var(--ion-text-color);
  font-size: 0.8rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.detail-distance,
.detail-duration {
  max-width: 100%;
  color: var(--ion-text-color);
  font-size: 0.72rem;
  line-height: 1.3;
}

.detail-distance {
  padding: 4px 7px;
  border-radius: var(--app-radius-8);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary);
  font-weight: 700;
}

.Total-Lable {
  color: var(--app-text-muted, #66736b);
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1.3;
}

.Total_Values {
  margin-top: 4px;
  color: var(--ion-color-primary);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  align-items: stretch;
}

.grid-container > .detail-right {
  min-width: 0;
  min-height: 82px;
  align-items: flex-start;
  justify-content: center;
  padding: 11px 9px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-top: 3px solid var(--ion-color-primary);
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
  text-align: left;
}





.detail-time {
  width: 40px;
  text-align: left;
  margin-right: 10px;
  font-size: 13px;
}

.detail-location {
  flex-grow: 1;
  text-align: left;
  font-size: 13px;

}

.detail-distance,
.detail-duration {
  width: 100px;
  text-align: left;
  font-size: 13px;

  margin-left: 10px;
}

.new-section {
  width: 100%;
  height: 200px;
  background-color: #e0e0e0; /* Change this to any color or add more styles as needed */
  margin-bottom: 10px; /* Optional: Add some margin below the section */
  position: relative;

  
}

.close-icon {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 24px;
  cursor: pointer;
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

@media (max-width: 380px) {
  .item {
    margin-right: 10px;
    margin-left: 10px;
  }

  .detail-container {
    gap: 6px;
    padding: 7px 5px;
  }

  .detail-right {
    flex-basis: 78px;
  }

  .detail-time {
    flex-basis: 42px;
    font-size: 0.7rem;
  }

  .detail-location {
    font-size: 0.75rem;
  }

  .detail-distance,
  .detail-duration {
    font-size: 0.67rem;
  }

  .grid-container {
    gap: 5px;
  }

  .grid-container > .detail-right {
    min-height: 76px;
    padding: 9px 7px;
  }

  .Total-Lable {
    font-size: 0.64rem;
  }

  .Total_Values {
    font-size: 0.86rem;
  }
}


</style>
