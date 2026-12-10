<template>
  <!-- <div v-if="!isConnected" class="network-status-bar">
       No Network Connection
     </div>
     <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
       Connected to Network
     </div> -->
<ion-content fullscreen class="safe-bottom padding-class dashboard-content" :scroll-y="false">
 <div class="dashboard-layout today-dashboard">
   <div class="month-below1">
     <div class="month-total date" @click="clickForDatePage">
       {{ formattedCurrentDate }}
     </div>
     <div class="right-group" @click="openGroup">
       <div class="month-total">Group</div>
       <img
         src="/right-arrow.png"
         alt="event icon"
         class="icon-arrow"
       />
     </div>
   </div>

   <div class="overview-header">
  <div class="overview-title">Fleet status</div>
  <div class="overview-time">
    Updated {{ lastUpdatedText }}
  </div>
</div>

  <div class="custom-card">

  <!-- Chart -->
  <div class="chart-wrapper">
    <canvas ref="pieChartRef"></canvas>

    <!-- CENTER TEXT -->
    <div class="center-text">
      <span class="center-label">TOTAL VEHICLES</span>
      <span class="center-value">{{ totalCount }}</span>
    </div>
  </div>

  <!-- STATUS -->
  <div class="status-row">

    <div class="status-box">
      <div class="dot active"></div>
     
      <span class="status-value">{{ chartData.moving }}</span>
       <span class="status-label">Moving</span>
    </div>

    <div class="status-box">
      <div class="dot idle"></div>

      <span class="status-value">{{ chartData.idle }}</span>
       <span class="status-label">Idle</span>
    </div>

    <div class="status-box">
      <div class="dot stopped"></div>
     
      <span class="status-value">{{ chartData.stopped }}</span>
       <span class="status-label">Stopped</span>
    </div>

    <div class="status-box">
      <div class="dot offline"></div>
     
      <span class="status-value">{{ chartData.offline }}</span>
       <span class="status-label">Offline</span>
    </div>

  </div>

</div>

   <!-- <div class="month-below">
     <div class="month-total">Fleet Total - </div>
     <div class="today-total">(Per Vehicle Average)</div>
   </div> -->

  <!-- Distance -->
   <div class="below_cust_part dashboard-metrics">

<ion-card class="custom-metric-card">
  <ion-card-content>
    <div class="card-row">

      <div class="left-section">
        <div class="icon-box">
          <ion-icon :icon="distanceIcon" style="font-size: 30px;" />
        </div>

        <div class="text-container">
          <p class="text1">Distance travelled</p>
          <div class="value-row">
            <p class="text2">{{ Distance_tot }}</p>
            <p class="text3">({{ Distance_per }})</p>
          </div>
        </div>
      </div>


    </div>
  </ion-card-content>
</ion-card>


<!-- Moving Duration -->
<ion-card class="custom-metric-card">
  <ion-card-content>
    <div class="card-row">

      <div class="left-section">
        <div class="icon-box">
           <ion-icon :icon="durationIcon" style="font-size: 30px;" />
        </div>

        <div class="text-container">
          <p class="text1">Moving Duration</p>
          <div class="value-row">
            <p class="text2">{{ movingDuration1 }}</p>
            <p class="text3">({{ movingDuration2 }})</p>
          </div>
        </div>
      </div>


    </div>
  </ion-card-content>
</ion-card>


<!-- Violation -->
<ion-card class="custom-metric-card">
  <ion-card-content>
    <div class="card-row">

      <div class="left-section">
        <div class="icon-box">
          <ion-icon :icon="violationIcon" style="font-size: 30px;" />
        </div>

        <div class="text-container">
          <p class="text1">Violation Count</p>
          <div class="value-row">
            <p class="text2">{{ violation1 }}</p>
            <p class="text3">({{ violation2 }})</p>
          </div>
        </div>
      </div>

     

    </div>
  </ion-card-content>
</ion-card>


<!-- Fuel -->
<ion-card class="custom-metric-card" v-if="IsFuelEnable">
  <ion-card-content>
    <div class="card-row">

      <div class="left-section">
        <div class="icon-box">
           <ion-icon :icon="fuelIcon" style="font-size: 30px;" />
        </div>

        <div class="text-container">
          <p class="text1">Fuel Consumed</p>
          <div class="value-row">
            <p class="text2">{{ fuelCons1 }}</p>
            <p class="text3">({{ fuelCons2 }})</p>
          </div>
        </div>
      </div>

      

    </div>
  </ion-card-content>
</ion-card>

   </div>
 </div>
 </ion-content>
</template>



<style scoped>

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 8px 20px 7px;
}

.overview-title {
  font-family: 'Manrope', sans-serif;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ion-text-color);
  letter-spacing: -0.02em;
}


.overview-time {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--app-text-muted);
}

.below_cust_part{
  margin: 7px 18px 8px;
}

.custom-metric-card {
  margin: 0;
  border-radius: var(--app-radius-16);
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  box-shadow: 0 4px 14px rgba(19, 53, 36, 0.06);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.custom-metric-card:hover {
  border-color: rgba(var(--ion-color-primary-rgb), 0.28);
  box-shadow: 0 6px 18px rgba(19, 53, 36, 0.09);
}

.card-row {
  display: flex;
  align-items: center;
  min-height: 50px;
}

.left-section {
  display: flex;
  align-items: center;
  gap: 11px;
}

.icon-box {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
}

.icon-box ion-icon {
  font-size: 21px;
  color: var(--ion-color-primary);
}

/* text */
.label-text {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: #6b787f;
  margin: 0;
}

.value-text {
  font-size: 22px;
  font-weight: 800;
  margin: 0;
  color: #021f29;
}

.unit-text {
  font-size: 14px;
  color: #6b787f;
  font-weight: 500;
}

/* right icon */
.right-icon {
  font-size: 22px;
  color: #9aa6ad;
  transition: 0.3s;
}



.item-inner {
    margin-left: 0;
    margin-right: 0;
    margin-top: 0;
    margin-bottom: 0;
    padding-top: var(--inner-padding-top);
    padding-bottom: var(--inner-padding-bottom);
    padding-right: 0px;
    padding-left: 0px;
    display: -ms-flexbox;
    display: flex;
    position: relative;
    -ms-flex: 1;
    flex: 1;
    -ms-flex-direction: inherit;
    flex-direction: inherit;
    -ms-flex-align: inherit;
    align-items: inherit;
    -ms-flex-item-align: stretch;
    align-self: stretch;
    min-height: inherit;
    border-width: var(--inner-border-width);
    border-style: var(--border-style);
    border-color: var(--border-color);
    -webkit-box-shadow: var(--inner-box-shadow);
    box-shadow: var(--inner-box-shadow);
    overflow: inherit;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
}
/* 🔥 CARD STYLE */
.custom-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-16);
  padding: 9px 15px 10px;
  margin: 4px 18px;
  box-shadow: 0 6px 20px rgba(19, 53, 36, 0.07);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.padding-class{
  --padding-bottom: 0;
}

/* CHART */
.chart-wrapper {
  position: relative;
  width: clamp(104px, 19vh, 142px);
  height: clamp(104px, 19vh, 142px);
  margin-top: 3px;
}

/* CENTER TEXT */
.center-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.center-text span {
  display: block;
}

.center-label {
  color: var(--app-text-muted);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.055em;
}

.center-value {
  margin-top: 3px;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1;
}

/* STATUS ROW */
.status-row {
  display: flex;
  justify-content: space-between;
  width: 100%;
  flex: 0 0 auto;
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid var(--app-border);
}

/* EACH STATUS */
.status-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

/* OPTIONAL CENTER DIVIDER */
.status-box.mid {
  border-left: 1px solid rgba(189, 202, 192, 0.2);
  border-right: 1px solid rgba(189, 202, 192, 0.2);
}

/* DOT */
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-bottom: 5px;
}

/* COLORS */
.dot.active {
  background: v-bind(moving_color);
}

.dot.idle {
  background: v-bind(idle_color);
}

.dot.stopped {
  background: v-bind(stopped_color);
}

.dot.offline {
  background: v-bind(offline_color);
}

/* TEXT */
.status-label {
  display: block;
  margin-top: 1px;
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  color: var(--app-text-muted);
}
.dot.active, .dot.idle, .dot.offline , .dot.stopped{
      width: 8px;
    height: 8px;
    border-radius: 50%;

}

.status-value {
  font-weight: 700;
  font-family: 'Manrope', sans-serif;
  font-size: 1.05rem;
  color: var(--ion-text-color);
  line-height: 1.1;
}

.custom-item {
 display: flex;
 align-items: center;
 flex-direction: column;
 margin: 10px;


}

#chart-container {
 width: 150px;
 height: 180px;
 margin-right: 10px;
 top: 20px; /* Distance from the top of the screen */
 left: 50%; /* Center horizontally */
}
.item-content {
 flex: 1;
 
}
.group-name {
 font-weight: bold;
 margin-bottom: 10px;
 margin-left: 5px;
}
.status {
 display: flex;
 flex-direction: column;
}
.status-item {
 display: flex;
 align-items: center;
 justify-content: space-between; /* Add this to space the label and value */
 margin-bottom: 15px;
 border-radius: var(--app-radius-16);
 padding: 5px 10px;
 font-size: 0.9em;
 background-color: white; /* White background for all status items */
 border: 1px solid; /* Set a border for all status items */
}

.moving {
 color: v-bind(moving_color); /* Dynamic text color */
}

.idle {
 color: v-bind(idle_color); /* Dynamic text color */
}

.stopped {
 color: v-bind(stopped_color); /* Dynamic text color */
}

.offline {
 color: v-bind(offline_color); /* Dynamic text color */
}



.month-below {
 display: flex;
 padding: 10px;
 align-content: center;
 flex-direction: inherit;
 justify-content: center;
}
.month-total {
 font-size: 16px;
 text-align: center;
}
.today-total {
 font-size: 11px;
 align-content: center;
}
.text-container {
 /* display: flex;
 flex-direction: column; */
 justify-content: center;
}

.text1 {
 margin: 0;
 padding: 0;
 font-size: 0.78rem;
 color: var(--app-text-muted);
 font-weight: 500;
 line-height: 1.25;
}
.value-row {
 display: flex;
 align-items: baseline;
 flex-wrap: wrap;
 gap: 5px;
 margin-top: 3px;
}
.text2 {
 margin: 0;
 padding: 0;
 font-family: 'Manrope', sans-serif;
 font-size: 1.02rem;
 color: var(--ion-text-color);
 font-weight: 700;
 line-height: 1.25;
}
.text3 {
 margin: 0;
 padding: 2px 6px;
 border-radius: var(--app-radius-pill);
 background: rgba(var(--ion-color-primary-rgb), 0.09);
 color: var(--ion-color-primary);
 font-size: 0.68rem;
 font-weight: 600;
 line-height: 1.2;
}


.month-below1 {
 display: flex;
 align-items: center;
 justify-content: space-between;
 gap: 8px;
 min-height: 38px;
 padding: 4px 20px;
 margin-top: 0;
 font-size: 0.875rem;
}

.month-total.date {
 display: flex;
 box-sizing: border-box;
 max-width: calc(100% - 88px);
 height: 34px;
 min-height: 34px;
 align-items: center;
 justify-content: center;
 overflow: hidden;
 color: var(--ion-text-color);
 font-size: 0.72rem;
 font-weight: 600;
 line-height: 1.1;
 text-align: center;
 text-overflow: ellipsis;
 white-space: nowrap;
 padding: 0 13px;
 border-radius: var(--app-radius-pill);
 background: var(--app-surface);
 box-shadow: 0 3px 12px rgba(19, 53, 36, 0.07);
}

.right-group {
 display: flex;
 box-sizing: border-box;
 height: 34px;
 min-height: 34px;
 align-items: center;
 color: var(--ion-text-color);

 flex: 0 0 auto;
 font-size: 0.72rem;
 font-weight: 600;
 line-height: 1.1;
 padding: 0 11px;
 border-radius: var(--app-radius-pill);
 background: rgba(var(--ion-color-primary-rgb), 0.08);
}

.right-group .month-total {
 color: var(--ion-text-color);
 font-size: 0.72rem;
 font-weight: 600;
 line-height: 1.1;
}

.icon-arrow {
  width: 14px;
  height: 14px;
  margin-left: 3px;

  filter: invert(34%) sepia(91%) saturate(400%) hue-rotate(120deg);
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
.custom-item-card {
  --background: var(--app-brand-50);
  --border-width: 0px;   /* remove default line */
  --inner-border-width: 0px;

  border-radius: var(--app-radius-8);
  margin: 10px 20px 20px 20px;

  /* soft elevation */
  box-shadow: 0px 4px 12px rgba(2, 31, 41, 0.04);
}

/* REMOVE LIST LINES */
ion-list {
  background: transparent;
}

.dashboard-content::part(scroll) {
  overflow: hidden;
  margin-bottom: 0 !important;
}

.dashboard-layout {
  width: 100%;
  max-width: 820px;
  height: 100%;
  min-height: 0;
  margin: 0 auto;
  box-sizing: border-box;
  display: grid;
}

.today-dashboard {
  grid-template-rows: auto auto clamp(220px, 34vh, 260px) minmax(0, 1fr);
  align-content: start;
  padding: 4px 0 max(4px, env(safe-area-inset-bottom));
}

.today-dashboard > .custom-card {
  min-height: 0;
  overflow: hidden;
}

.dashboard-metrics {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(4, minmax(0, 1fr));
  gap: 7px;
  min-height: 0;
}

.dashboard-metrics .custom-metric-card {
  min-width: 0;
  min-height: 0;
}

.dashboard-metrics .custom-metric-card ion-card-content {
  height: 100%;
  padding: 6px 11px;
  display: flex;
  align-items: center;
}

.dashboard-metrics .left-section {
  min-width: 0;
  gap: 8px;
}

.dashboard-metrics .text-container {
  min-width: 0;
}

.dashboard-metrics .text1 {
  font-size: 0.73rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.dashboard-metrics .text2 {
  font-size: 0.98rem;
}

.dashboard-metrics .text3 {
  font-size: 0.66rem;
}

@media (max-height: 680px) {
  .today-dashboard .custom-card {
    padding: 5px 12px;
  }

  .today-dashboard .chart-wrapper {
    width: clamp(92px, 16vh, 118px);
    height: clamp(92px, 16vh, 118px);
  }

  .today-dashboard .below_cust_part {
    gap: 5px;
  }

  .today-dashboard {
    grid-template-rows: auto auto 220px minmax(0, 1fr);
  }
}

@media (max-width: 360px) {
  .dashboard-metrics .icon-box {
    width: 34px;
    height: 34px;
    flex-basis: 34px;
  }

  .dashboard-metrics .left-section {
    gap: 7px;
  }
}
</style>

<script>
import {
 defineComponent,
 ref,
 onMounted,
 watch,
 onBeforeUnmount,
 nextTick,
 computed,
} from "vue";
import {
 IonContent,
 IonIcon,
 IonCol,
 IonRow,
 IonItem,
 IonList,
 IonGrid,
 loadingController,IonCard,IonCardContent,
} from "@ionic/vue";
import { checkTimeDifference } from "@/services/dateTimeUtils"; // Make sure this path is correct

import { Chart, registerables } from "chart.js";
import { timeOutline, warningOutline, waterOutline, checkboxSharp } from "ionicons/icons";
import { distanceRouteIcon } from "@/common/customIcons";
import router from "@/router/index"; // Assuming your router file is named router.js
import { fetchData } from "@/services/ApiService";
import Constants from "@/common/constants";
import storage from "@/services/storagefile";
import { getStatusColorPalette } from '@/services/statusColors';
import { Network } from '@capacitor/network';
import { showToast } from '@/services/toast'; // Import the toast utility function
import { formatDate as formatDisplayDate, formatTime } from '@/utils/formatters';
import { onIonViewWillEnter } from '@ionic/vue';
import { useBackButton } from '@ionic/vue';
import { showToastMessage } from '@/services/toast'; 

const savedTodaysData = ref("");
    let isFirstTimeDataCall = true;

    let updateTimer;

Chart.register(...registerables);

let isPeriodChange=false;

export default defineComponent({
 name: "PieChartView",
 components: { IonContent, IonIcon, IonCol, IonRow, IonItem, IonList,IonGrid,IonCard,IonCardContent},

 data() {
    return {
      moving_color: '',  // To store the dynamic color
      stopped_color: '',
      offline_color: '',
      idle_color:'',
    };
  },
  async created() {
    const statusColors = await getStatusColorPalette();

    this.moving_color = statusColors.moving;
    this.stopped_color = statusColors.stopped;
    this.offline_color = statusColors.offline;
    this.idle_color = statusColors.idle;
  },
 setup() {

  // Set the colors from constants or directly in your code

    let lastBackPressed = 0;

  
   const isConnected = ref(true);
   const showReconnectedMessage = ref(false);
   let reconnectTimeout = null;
   const IsFuelEnable=ref(true);

const lastUpdatedTime = ref('');
const lastUpdatedText = ref("Just now");

   const formatUpdatedTime = (date) => formatTime(date);


const updateLastUpdatedText = (apiDate) => {
  const now = new Date();
  const diff = Math.floor((now.getTime() - apiDate.getTime()) / 1000);

  if (diff < 60) {
    lastUpdatedText.value = "Just now";
  } else if (diff < 3600) {
    const mins = Math.floor(diff / 60);
    lastUpdatedText.value = `${mins} min${mins > 1 ? "s" : ""} ago`;
  } else if (diff < 86400) {
    const hrs = Math.floor(diff / 3600);
    lastUpdatedText.value = `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  } else {
    const days = Math.floor(diff / 86400);
    lastUpdatedText.value = `${days} day${days > 1 ? "s" : ""} ago`;
  }
};

const getIdleValue = (item) => {
  const raw = item?.t_iv ?? item?.t_idle ?? item?.idle_cnt ?? item?.idle ?? 0;
  return Math.max(0, Number(raw) || 0);
};

const toCount = (value) => Math.max(0, Number(value) || 0);


const checkNetworkStatus = async () => {
 const status = await Network.getStatus();
 isConnected.value = status.connected;
};


const totalCount = computed(() => {
  return Number(chartData.value.moving || 0) +
         Number(chartData.value.idle || 0) +
         Number(chartData.value.stopped || 0) +
         Number(chartData.value.offline || 0);
});
const listenToNetworkChanges = () => {
     Network.addListener('networkStatusChange', (status) => {
       isConnected.value = status.connected;

       if (status.connected) {
         // Show "Connected" message for 3 seconds when network reconnects
         showReconnectedMessage.value = true;
         if (reconnectTimeout) clearTimeout(reconnectTimeout);
         
         reconnectTimeout = setTimeout(() => {
           showReconnectedMessage.value = false;
         }, 10000); // Show for 3 seconds
       }
     });
 
};



         function getFormattedDate(date) {
               return formatDisplayDate(date);
         }

// Function to get the date in "day-mm-yyyy" format (e.g., "14-08-2024")
         function get_Date_API(date) {
           const day = String(date.getDate()).padStart(2, "0"); // Ensure 2-digit format
           const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based
           const year = date.getFullYear();

           return `${day}-${month}-${year}`;
         }
           
           const receivedDate = ref(null);
           const formattedCurrentDate=ref(null);
           const dateAPI=ref(null);

         if(receivedDate.value!==null)
           {
               formattedCurrentDate.value = getFormattedDate(receivedDate.value);
               dateAPI.value = get_Date_API(receivedDate.value);
           }else {
               // Example usage:
               const today = new Date();

               formattedCurrentDate.value = getFormattedDate(today);
               dateAPI.value = get_Date_API(today);
           }

          
                   
                   



           async function DisplayStoredData(){
             const arrData = await storage.get(Constants.storageValue.Key_Todays);

                       if (arrData && arrData.length > 0) {
                         // Access t_av from the first item
                         todaysData.value.t_av = toCount(arrData[0].t_av);
                         todaysData.value.t_iv = getIdleValue(arrData[0]);

                         // Assign other values if needed
                         todaysData.value.t_sv = toCount(arrData[0].t_sv); // Replace with actual key
                         todaysData.value.t_ov = toCount(arrData[0].t_ov); // Replace with actual key

                         Distance_tot.value = arrData[0].t_d;
                         Distance_per.value = arrData[0].a_d_pav;
                         movingDuration1.value = arrData[0].t_dd;
                         movingDuration2.value = arrData[0].a_dd_pav;
                         violation1.value = arrData[0].t_vc;
                         violation2.value = arrData[0].a_vc_pav;
                         fuelCons1.value = arrData[0].t_f;
                         fuelCons2.value = arrData[0].a_f_pav;
                         isFirstTimeDataCall=false;


                         // Update chart data
                         updateChartData();

                       }


           }
           
           async function CallAPIForTodayData() {
            console.log("calledAPi");
                     const DateTime = dateAPI.value;
                     let loadingPresented = false;

                     const params = {
                       req_period: "5",
                       is_smry: "1",
                       fdate: DateTime,
                       rpt_type: "1",
                       tdate: DateTime,
                     };

                                               // Show loading controller
                                               loadingController.create({
                                           message: "Loading...",
                                           backdropDismiss: true // Makes the loading controller cancelable

                                         }).then(async loading => {
                                            if(isFirstTimeDataCall)
                                            {
                                            await loading.present();
                                            loadingPresented = true;
                                                }


                     // Call the API using the fetchData promise
                     fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Dash_All, params)
                       .then(async response => {
                         const responsejson = response.data;

                         if (response.status === 200) {
                           // Handle success
                           const arrData = responsejson.arr_data;
                           console.log("Received data");

                           const currentDateTime = new Date();
                          await storage.set('APIcalledTodaysDate', currentDateTime);
                            updateLastUpdatedText(currentDateTime);


                           if (arrData && arrData.length > 0) {
                             console.log("displayerror", arrData[0]);

                             // Store today's data and update UI values
                             return await storage.set(Constants.storageValue.Key_Todays, arrData)
                               .then(() => {
                                 todaysData.value.t_av = toCount(arrData[0].t_av);
                                 todaysData.value.t_iv = getIdleValue(arrData[0]);
                                 todaysData.value.t_sv = toCount(arrData[0].t_sv);
                                 todaysData.value.t_ov = toCount(arrData[0].t_ov);

                                 Distance_tot.value = arrData[0].t_d;
                                 Distance_per.value = arrData[0].a_d_pav;
                                 movingDuration1.value = arrData[0].t_dd;
                                 movingDuration2.value = arrData[0].a_dd_pav;
                                 violation1.value = arrData[0].t_vc;
                                 violation2.value = arrData[0].a_vc_pav;
                                 fuelCons1.value = arrData[0].t_f;
                                 fuelCons2.value = arrData[0].a_f_pav;

                                 // Update chart data after setting values
                                 updateChartData();
                               });
                           }
                         } else if (response.status === 401) {
                           this.toastMessage = responsejson.message;
                           return Promise.reject(new Error(responsejson.message));
                         } else {
                           console.error("Empty response data");
                           return Promise.reject(new Error("Empty response data"));
                         }

                       })
                       .catch(error => {
         console.error("Error:", error);
       })
       .finally(async () => {
        if(loadingPresented){
            await loading.dismiss();   
            loadingPresented = false;
 }
        // The first request has finished; later refreshes stay silent.
        isFirstTimeDataCall = false;
         return ; 
       });
   })
   .catch(error => {
     console.error("Error creating loading:", error);
   });
};


               const pieChartRef = ref(null);
               let chartInstance = null;

               const todaysData = ref({
                 t_av: 0,
                 t_iv: 0,
                 t_sv: 0,
                 t_ov: 0,
                 total_dis: 0,
                 dist_per: 0,
                 moving_dis: 0,
                 moving_per: 0,
                 violation_count: 0,
                 violation_per: 0,
                 fuel_cons: 0,
                 fuel_per: 0,
               });

               // Icon reference
                 const distanceIcon = ref(distanceRouteIcon);
                 const durationIcon = ref(timeOutline);
                 const violationIcon = ref(warningOutline);
                 const fuelIcon = ref(waterOutline);

                 // Variables to hold the values from the API
                 const Distance_tot = ref(0);
                 const Distance_per = ref(0);
                 const movingDuration1 = ref(0);
                 const movingDuration2 = ref(0);
                 const violation1 = ref(0);
                 const violation2 = ref(0);
                 const fuelCons1 = ref(0);
                 const fuelCons2 = ref(0);

                 // Methods to open specific pages
                 const clickForDatePage = () => {
                   console.log(formattedCurrentDate.value);
                   // router.push("/dashPeriodtoday");
                   router.push({ name: "Periodtoday", params:{currentDate: formattedCurrentDate.value } });

                 };

                 const openGroup = () => {
                   router.push({ name: "grouptoday", params:{currentDate: formattedCurrentDate.value} });
                 };

               

                 
               


                 const updateChartData = () => {

                       chartData.value.moving = toCount(todaysData.value.t_av);
                       chartData.value.idle = toCount(todaysData.value.t_iv);
                       chartData.value.stopped = toCount(todaysData.value.t_sv);
                       chartData.value.offline = toCount(todaysData.value.t_ov);

                       // Recreate chart with new data
                       if (chartInstance) {
                         chartInstance.destroy();
                       }
                       createChart();
                        
                 };

                 const chartData = ref({
                   moving: 0,
                   idle: 0,
                   stopped: 0,
                   offline: 0,
                 });

                 const createChart = async () => {

                  
                      await nextTick();

                 
              const statusColors = await getStatusColorPalette();


            


              const moving_color = statusColors.moving;
              const stopped_color = statusColors.stopped;
              const offline_color = statusColors.offline;
              const idle_color = statusColors.idle;

              if (chartInstance) {
                     chartInstance.destroy();
                   }
              
                   if (pieChartRef.value) {
                   const ctx = pieChartRef.value.getContext("2d");
                   const total = Number(chartData.value.moving) + Number(chartData.value.idle) + Number(chartData.value.stopped) + Number(chartData.value.offline);
                   chartInstance = new Chart(ctx, {
                     type: "doughnut",
                     data: {
                       datasets: [
                         {
                           label: "Today Status",
                           data: [chartData.value.moving, chartData.value.idle, chartData.value.stopped, chartData.value.offline],

                           backgroundColor: [moving_color, idle_color, stopped_color, offline_color],
                           borderWidth: 0, // Remove white space by setting borderWidth to 0

                         },
                       ],
                     },
                     options: {
                       responsive: true,
                       maintainAspectRatio: false,
                       cutout: "65%",

                       plugins: {
                         legend: {
                           display: false,
                         },
                         datalabels: {
                             display: false,
                           },

                       },
                       tooltip: {
                             callbacks: {
                               label: function (context) {
                                 let label = context.label || "";
                                 if (label) {
                                   label += ": ";
                                 }
                                 if (context.raw !== null) {
                                   label += context.raw;
                                 }
                                 return label;
                               },
                             },
                           },
                           datalabels: {
                             display: false,
                           },
                     },
                     plugins: [
                        //  {
                        //    id: "centerText",
                        //    beforeDraw: (chart) => {
                        //      const width = chart.width;
                        //      const height = chart.height;
                        //      const ctx = chart.ctx;
                        //      ctx.restore();
                        //      const fontSize = (height / 150).toFixed(2);
                        //      ctx.font = `${fontSize}em sans-serif`;
                        //      ctx.textBaseline = "middle";
                        //      ctx.fillStyle = "#000";

                        //      // const text = total.toString();
                        //      // const textX = Math.round((width - ctx.measureText(text).width) / 2);
                        //      // const textY = height / 2;
                        //      // ctx.fillText(text, textX, textY);
                        //      // ctx.save();

                        //      // Custom text
                        //  const text1 = "Total";
                        //  const text2 = "Count";
                        //  const text3 = total.toString();

                        //  // Calculate positions
                        //  const textX1 = Math.round((width - ctx.measureText(text1).width) / 2);
                        //  const textX2 = Math.round((width - ctx.measureText(text2).width) / 2);
                        //  const textX3 = Math.round((width - ctx.measureText(text3).width) / 2);

                        //  const textY1 = height / 2 - 20;
                        //  const textY2 = height / 2;
                        //  const textY3 = height / 2 + 20;

                        //  // Draw text
                        //  ctx.fillText(text1, textX1, textY1);
                        //  ctx.fillText(text2, textX2, textY2);
                        //  ctx.fillText(text3, textX3, textY3);

                        //  ctx.save();
                        //    },
                        //  },
                       ],
                   });
                 }
                 };


              
                 onBeforeUnmount(() => {
                   // Optionally remove listeners if needed
                   Network.removeAllListeners();
                   if (reconnectTimeout) clearTimeout(reconnectTimeout);

                 });

                 onMounted(async () => {

                  const loginResponse = await storage.get('login_data');
                  const loginisfuel = loginResponse.isFuel;
                  IsFuelEnable.value = loginisfuel === 1 ? true : false;

                  
                  useBackButton(9999, async () => {
                    console.log("displayionview","today");

                        const currentTime = new Date().getTime();

                    if (currentTime - lastBackPressed < 2000) {
                      // Exit the app if back button is pressed twice within 2 seconds
                      navigator.app.exitApp();
                    } else {
                      lastBackPressed = currentTime;

                      await showToastMessage("Press again to exit the app");
                    }
            });

                   await checkNetworkStatus();
                   // Start listening to network changes
                   listenToNetworkChanges();

                     const savedDate = await storage.get('savedTodaysDate');

                     if (savedDate) {
                       receivedDate.value = savedDate;
                     
                     }else{

                       const today = new Date();

                       receivedDate.value = today;

                     }
                     

                     console.log('Selected date11:', receivedDate.value);

                     if(receivedDate.value!==null)
                       {
                         const datatoday = new Date(receivedDate.value);

                         formattedCurrentDate.value = getFormattedDate(datatoday);
                          dateAPI.value = get_Date_API(datatoday);
                       }

                      const ApiCalledDate= await storage.get('APIcalledTodaysDate');

                        if (ApiCalledDate) {
                                  updateLastUpdatedText(new Date(ApiCalledDate));

                                  if (updateTimer) clearInterval(updateTimer);

                                  updateTimer = setInterval(() => {
                                    updateLastUpdatedText(new Date(ApiCalledDate));
                                  }, 60000); // refresh every minute
                                }

                      if(ApiCalledDate!==null)
                      {
                         const isMinDoneOrNot= checkTimeDifference(ApiCalledDate);
                         console.log("isMinDoneOrNot",isMinDoneOrNot);

                         if(isMinDoneOrNot)
                         {
                           const status = await Network.getStatus();
                           if (status.connected) {
                             await DisplayStoredData();
                             await CallAPIForTodayData();
                           }else{
                               showToast();
                               await DisplayStoredData();
                           }
                         }else {
                             if(isPeriodChange)
                             {
                               await CallAPIForTodayData();

                             }else{
                               await DisplayStoredData();
                             }
                         }
                     }else{
                       const status = await Network.getStatus();
                       if (status.connected) {
                         await DisplayStoredData();
                         await CallAPIForTodayData();
                       }else{
                         showToast();
                       }

                     }

                       createChart();
                 });

             

                 onBeforeUnmount(() => {
                   if (chartInstance) {
                     chartInstance.destroy();
                   }

                   if (updateTimer) {
                    clearInterval(updateTimer);
                  }
                 });

                 return {
                   totalCount,
                   formattedCurrentDate,
                   receivedDate,
                   pieChartRef,
                   todaysData,
                   Distance_tot,
                   Distance_per,
                   movingDuration1,
                   movingDuration2,
                   violation1,
                   violation2,
                   fuelCons1,
                   fuelCons2,
                   distanceIcon,
                   durationIcon,
                   violationIcon,
                   fuelIcon,
                   chartData,
                   clickForDatePage,
                   openGroup,
                   IsFuelEnable,
                   isConnected,
                   showReconnectedMessage,lastUpdatedTime,  lastUpdatedText


                 };
               },


               async beforeRouteEnter(to, from, next) {
                // Log the navigation for debugging
                
                isPeriodChange=false;

                // Check if we are coming back from Page 2
                if (from.name === 'Periodtoday') {

                  let isChangeDate = await storage.get('isChangeDateToday');
                  // Perform your task here

                  if (isChangeDate) {    
                      isPeriodChange=true;

                  }
                  }
                    next(); // Proceed with route navigation
                  },

  });
</script>
