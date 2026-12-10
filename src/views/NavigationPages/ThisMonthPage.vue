<template>
  
<ion-content fullscreen class="safe-bottom dashboard-content" :scroll-y="false">
  <div class="dashboard-layout month-dashboard">
      <div class="month-below1">
        <div  class="month-total date" @click="clickForDatePage">{{monthFromDate}} to {{monthToDate}}</div>
        <div class="right-group" @click="openGroup">
          <div class="month-total">Group</div>
             <img src="/right-arrow.png" alt="" class="icon-arrow" @click="callnextPage" />
          </div>  
        </div>
      <div class="page-heading">
        <h1>Monthly overview</h1>
        <p>Fleet activity and distance for the selected period</p>
      </div>
        <div class="custom-card">
          <div class="chart-heading">
            <span class="chart-title">Fleet status overview</span>
            <span class="chart-subtitle">Vehicle activity by date</span>
          </div>

        <div class="custom-legend ">
          
        <div class="legend-item">
          <span class="legend-box" :style="{ backgroundColor: moving_color ,border:moving_color}"></span> Moving
        </div>
        <div class="legend-item">
          <span class="legend-box" :style="{ backgroundColor: idle_color ,border: idle_color}"></span> Idle
        </div>
        <div class="legend-item">
          <span class="legend-box" :style="{ backgroundColor: stopped_color ,border: stopped_color }"></span> Stopped
        </div>
        <div class="legend-item">
          <span class="legend-box" :style="{ backgroundColor: offline_color , border: offline_color }"></span> Offline
        </div>
      </div>

        

        <div class="chart-wrapper">
    <div class="chart-scroll">
        <canvas ref="barChart"></canvas>
    </div>
</div>


        </div>
<!-- 
      <div class="month-below">
        <div class="month-total">Fleet Total - </div>
        <div class="today-total">(Per Vehicle Average)</div>
      </div> -->
      <div class="dashboard-metrics">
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


<script>
import { ref, onMounted, nextTick } from 'vue';
import { Chart, registerables } from 'chart.js';
import { timeOutline, warningOutline, waterOutline } from 'ionicons/icons';
import { distanceRouteIcon } from "@/common/customIcons";
import {   IonContent,IonIcon,IonCol,IonRow,IonItem,IonList,IonGrid,  loadingController, 
  IonCard,IonCardContent,
} from '@ionic/vue';
import router from '@/router/index'; // Assuming your router file is named router.js
import { fetchData } from "@/services/ApiService";
import Constants from "@/common/constants";
import storage from "@/services/storagefile";
import { getStatusColorPalette } from '@/services/statusColors';
import zoomPlugin from 'chartjs-plugin-zoom';
import ChartDataLabels from 'chartjs-plugin-datalabels'; // Import the datalabels plugin
import { checkTimeDifference } from "@/services/dateTimeUtils"; // Make sure this path is correct
import { Network } from '@capacitor/network';
import { showToast } from '@/services/toast'; // Import the toast utility function
import { formatDate as formatDisplayDate } from '@/utils/formatters';
import useNetwork from '@/services/networkService';
import { useBackButton } from '@ionic/vue';
import {  selectedPage } from '@/services/userstate'; // Import the global state


Chart.register(...registerables,zoomPlugin,ChartDataLabels);
let isPeriodChange = false;


   
// Show the loading overlay only for the first data request of the session,
// not every time this page is opened.
let isFirstTimeDataCall = true;

export default {
  name: 'Dashboard',
  components:{IonContent,IonIcon,IonIcon,IonCol,IonRow,IonItem,IonList,IonGrid,IonCard,IonCardContent},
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

     const { isConnected } = useNetwork();
 const IsFuelEnable=ref(true);
    

  // Variables to hold the values from the API
  const Distance_tot = ref(0);
  const Distance_per = ref(0);
  const movingDuration1 = ref(0);
  const movingDuration2 = ref(0);
  const violation1 = ref(0);
  const violation2 = ref(0);
  const fuelCons1 = ref(0);
  const fuelCons2 = ref(0);

  const barChart = ref(null); // Reference for the chart canvas
    let chartInstance = null; // Variable to track the current chart instance



  function getFormattedDate(date) {
    return formatDisplayDate(date);
  }

  function get_Date_API(date) {
    const day = String(date.getDate()).padStart(2, "0"); // Ensure 2-digit format
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }

  const getCurrentMonthDates = () => {
    // Get the current date
    const currentDate = new Date();

    // Get the start date of the current month
    const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    // Get the end date of the current month
    const endDate = currentDate;

    return {
      startFrom: startDate,
      endTo: endDate
    };
  };

  const { startFrom, endTo } = getCurrentMonthDates();

  const processData = (arrData) => {
    const labels = [];
    const activeData = [];
    const idleData = [];
    const stoppedData = [];
    const offlineData = [];

    // Iterate over the response data
    for (const [date, counts] of Object.entries(arrData.grph_arr[0])) {
      // Extract the date in 'DD' format
      labels.push(date.slice(-2));
      // Extract the counts
      activeData.push(Math.max(0, parseInt(counts.act_cnt, 10)));
      const idleCount = counts.idle_cnt ?? counts.idl_cnt ?? counts.idle ?? counts.iv_cnt ?? 0;
      idleData.push(Math.max(0, parseInt(idleCount, 10) || 0));
      stoppedData.push(Math.max(0, parseInt(counts.stopped_cnt, 10)));
      offlineData.push(Math.max(0, parseInt(counts.oflne_cnt, 10)));
    }

    return { labels, activeData, idleData, stoppedData, offlineData ,isConnected};
  };

  async function DisplayStoreData() {
    const arrData = await storage.get(Constants.storageValue.Key_Month);

    if (arrData && arrData.length > 0) {
      const { labels, activeData, idleData, stoppedData, offlineData } = processData(arrData[0]);

      Distance_tot.value = arrData[0].t_d;
      Distance_per.value = arrData[0].a_d_pd;
      movingDuration1.value = arrData[0].t_dd;
      movingDuration2.value = arrData[0].a_dd_pd;
      violation1.value = arrData[0].t_vc;
      violation2.value = arrData[0].a_vc_pd;
      fuelCons1.value = arrData[0].t_f;
      fuelCons2.value = arrData[0].a_f_pd;

     await createChart(labels, activeData, idleData, stoppedData, offlineData);
                   isFirstTimeDataCall=false;

    }


  }

 const CallAPIForTodayData = async () => {
  let loadingPresented = false;

  const params = {
    fdate: FromdateAPI.value,
    tdate: TodateAPI.value,
    req_period: "5",
    is_smry: "1",
    period_type: "1",
    day_avg: "1",
    grp_type: "1"
  };

                       // Show loading controller
                       loadingController.create({
    message: "Loading...",
    backdropDismiss: true // Makes the loading controller cancelable

  }).then(async loading => {
     if(isFirstTimeDataCall){
         await loading.present();
         loadingPresented = true;
    }




  // Return a promise to maintain the same behavior
  return fetchData(
    Constants.CONT.Mobile_Contro,
    Constants.CMD.Req_Dash_All,
    params
  )
    .then(async(response) => {
      const responsejson = response.data;

      if (response.status === 200) {
        // Handle success
        const currentDateTime = new Date();
        await storage.set('APIcalledMonthDate', currentDateTime + "");

        const arrData = responsejson.arr_data;

        if (arrData && arrData.length > 0) {
          return storage.set(Constants.storageValue.Key_Month, arrData)
            .then(() => {
              const { labels, activeData, idleData, stoppedData, offlineData } = processData(arrData[0]);

              Distance_tot.value = arrData[0].t_d;
              Distance_per.value = arrData[0].a_d_pd;
              movingDuration1.value = arrData[0].t_dd;
              movingDuration2.value = arrData[0].a_dd_pd;
              violation1.value = arrData[0].t_vc;
              violation2.value = arrData[0].a_vc_pd;
              fuelCons1.value = arrData[0].t_f;
              fuelCons2.value = arrData[0].a_f_pd;

              createChart(labels, activeData, idleData, stoppedData, offlineData);
            });
        }
      } else if (response.status === 401) {
        // Handle unauthorized access
        this.toastMessage = responsejson.message;
      } else {
        console.error("Empty response data");
        // Handle empty response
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
           // The first request has finished, so later refreshes stay silent.
           isFirstTimeDataCall = false;

          // Dismiss the loading controller after the API call completes
          return ; 
         
        });
    })
    .catch(error => {
      console.error("Error creating loading:", error);
    });
};


  const monthFromDate = ref(null);
  const monthToDate = ref(null);
  const receivedFromDate = ref(null);
  const receivedToDate = ref(null);
  const FromdateAPI = ref(null);
  const TodateAPI = ref(null);

  if (receivedFromDate.value !== null && receivedToDate.value !== null) {
    monthFromDate.value = getFormattedDate(receivedFromDate.value);
    monthToDate.value = getFormattedDate(receivedToDate.value);

    FromdateAPI.value = get_Date_API(receivedFromDate.value);
    TodateAPI.value = get_Date_API(receivedToDate.value);
  } else {
    monthFromDate.value = getFormattedDate(startFrom);
    monthToDate.value = getFormattedDate(endTo);

    FromdateAPI.value = get_Date_API(startFrom);
    TodateAPI.value = get_Date_API(endTo);
  }

  const openGroup = () => {
    router.push({
      name: "groupmonth",
      params: {
        fromdate: monthFromDate.value,
        todate: monthToDate.value
      }
    });
  };

  // Methods to open specific pages
  const clickForDatePage = () => {
    router.push({
      name: "Periodmonth",
      params: {
        fromdate: monthFromDate.value,
        todate: monthToDate.value
      }
    });

    
    //router.push("/dashPeriodmonth");
  };


 const createChart = async (labels, activeData, idleData, stoppedData, offlineData) => {

  const statusColors = await getStatusColorPalette();
  const moving_color = statusColors.moving;
  const idle_color = statusColors.idle;
  const stopped_color = statusColors.stopped;
  const offline_color = statusColors.offline;

  await nextTick();

const canvas = barChart.value;
const chartScroll = canvas.parentElement;
const availableHeight = Math.max(130, Math.floor(chartScroll?.clientHeight || 0) || 160);
const chartWidth = Math.max(labels.length * 20, 400);

canvas.width = chartWidth;
canvas.height = availableHeight;
canvas.style.width = chartWidth + 'px';
canvas.style.height = availableHeight + 'px';


  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(barChart.value, {
    type: 'bar',
    data: {
      labels: labels,
datasets: [
  {
    label: 'Moving',
    data: activeData,
    backgroundColor: moving_color,
    borderWidth: 1,
    borderColor: '#f3faff',
    stack: 'fleet',

    barThickness: 8,      // <-- Make bar thinner
    maxBarThickness: 8
  },
  {
    label: 'Idle',
    data: idleData,
    backgroundColor: idle_color,
    borderWidth: 1,
    borderColor: '#f3faff',
    stack: 'fleet',

    barThickness: 8,
    maxBarThickness: 8
  },
  {
    label: 'Stopped',
    data: stoppedData,
    backgroundColor: stopped_color,
    borderWidth: 1,
    borderColor: '#f3faff',
    stack: 'fleet',

    barThickness: 8,
    maxBarThickness: 8
  },
  {
    label: 'Offline',
    data: offlineData,
    backgroundColor: offline_color,
    borderWidth: 1,
    borderColor: '#f3faff',
    stack: 'fleet',

    barThickness: 8,
    maxBarThickness: 8
  }
]
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      layout: {
        padding: { top: 4, right: 4, bottom: 4, left: 0 }
      },

      scales: {
        x: {
          stacked: true,   // ✅ KEY LINE
          ticks: {
             autoSkip: false,
             maxRotation: 0,
             minRotation: 0,
             padding: 4
          },
          grid: {
            display: false
          }
        },
        
        y: {
           stacked: true,
  beginAtZero: true,
  grace: '10%',      // Adds some space above the tallest bar

  ticks: {
    precision: 0
  }

        }
      },

      plugins: {
        legend: {
          display: false
        },

        datalabels: {
          display: false
        },

        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.raw}`;
            }
          }
        }
      }
    }
  });
};

  onMounted(async () => {

     const loginResponse = await storage.get('login_data');
                  const loginisfuel = loginResponse.isFuel;
                  IsFuelEnable.value = loginisfuel === 1 ? true : false;

    useBackButton(9999, async () => {

            const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');

          });
            
    const FromDate = await storage.get('savedMonthFromDate');
    const ToDate =await storage.get('savedMonthToDate');


    if(FromDate)

    if (FromDate && ToDate) {
      receivedFromDate.value = FromDate;
      receivedToDate.value = ToDate;
    } else {
      receivedFromDate.value = startFrom;
      receivedToDate.value = endTo;
    }


    if (receivedFromDate.value !== null && receivedToDate.value !== null) {
      const datafromdate = new Date(receivedFromDate.value);
      const datatodate = new Date(receivedToDate.value);
      
    

     

      monthFromDate.value = getFormattedDate(datafromdate);
      monthToDate.value = getFormattedDate(datatodate);

      FromdateAPI.value = get_Date_API(datafromdate);
      TodateAPI.value = get_Date_API(datatodate);

    }


    const ApiCalledDate = await storage.get('APIcalledMonthDate');

    if (ApiCalledDate !== null) {
      const isMinDoneOrNot = checkTimeDifference(ApiCalledDate);
    //  console.log("isMinDoneOrNot", isMinDoneOrNot);

      if (isMinDoneOrNot) {
        const status = await Network.getStatus();
        if (status.connected) {
          await DisplayStoreData();
          await CallAPIForTodayData();
        } else {
          showToast();
          await DisplayStoreData();
        }
      } else {
        if(isPeriodChange)
      {
        await CallAPIForTodayData();

      }else{
        await DisplayStoreData();
      }
      }
    } else {
      const status = await Network.getStatus();
      if (status.connected) {
        await DisplayStoreData();
        await CallAPIForTodayData();
      } else {
        showToast();
      }
    }

  });

  return {
    receivedFromDate,
    receivedToDate,
    monthFromDate,
    monthToDate,
    barChart,
    clickForDatePage,
    openGroup,
    distanceIcon: distanceRouteIcon,
    durationIcon: timeOutline,
    violationIcon: warningOutline,
    fuelIcon: waterOutline,
    Distance_tot,
    Distance_per,
    movingDuration1,
    movingDuration2,
    violation1,
    violation2,
    fuelCons1,
    fuelCons2,IsFuelEnable,
    CallAPIForTodayData,
  };
},


   async beforeRouteEnter(to, from, next) {
    // Log the navigation for debugging
    
    isPeriodChange=false;

    // Check if we are coming back from Page 2
    if (from.name === 'Periodmonth') {

      let isChangeDate =await storage.get('isChangeDate');
      // Perform your task here

      if (isChangeDate) {
        
      isPeriodChange=true;
    }


  }
    next(); // Proceed with route navigation
  },
 
  



};
</script>

<style scoped>

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 14px 20px 10px;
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


/* layout */
.card-row {
  display: flex;
  align-items: center;
}

/* left side */
.left-section {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 0;
}

/* icon box */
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
  min-height: 0;
  padding: 9px 15px 10px;
  margin: 4px 18px;
  box-shadow: 0 6px 20px rgba(19, 53, 36, 0.07);
  display: flex;
  flex-direction: column;
  align-items: stretch;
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

.custom-legend {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: 7px;
  margin-bottom: 4px;
}

.legend-item {
  display: flex;
  align-items: center;
  font-size: 0.72rem;
  color: var(--app-text-muted);
}

.legend-box {
   width: 10px;              /* smaller = premium look */
  height: 10px;
  margin-right: 6px;
  border-radius: 50%;      /* 🔥 makes it circle */
}

.chart-container {
  white-space: nowrap; /* Prevent chart from wrapping */
  height: 200px;
}

.chart-wrapper {
    width: 100%;
    flex: 1 1 0;
    min-height: 120px;
    overflow-x: auto;
    overflow-y: hidden;
    border-radius: var(--app-radius-12);
}

.chart-scroll {
    height: 100%;
    min-height: 120px;
}

.chart-scroll canvas {
    display: block;
}

.date-range {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f1f1f1;
  color:#00875A;
}
.fleet-info {
  padding: 16px;
}
.info-item {
  display: flex;
  align-items: center;
  margin: 8px 0;
}
.info-item ion-icon {
  margin-right: 8px;
}
.month-below1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 38px;
  padding: 4px 20px;
  margin-top: 0;
  font-family: 'Manrope', sans-serif;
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
  padding: 0 12px;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  box-shadow: 0 3px 12px rgba(19, 53, 36, 0.06);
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
  padding: 0 10px;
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
.month-below {
  display: flex;
  background-color: var(--app-brand-50);
  padding: 10px;
  align-content: center;
  flex-direction: inherit;
  justify-content: center;
}
.month-total {
  font-size: 1rem;
  text-align: center;
}
.today-total {
  font-size: 11px;
  align-content: center;
}
.text-container {
  display: flex;
  flex-direction: column;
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

.chart-heading {
   display: flex;
   flex-direction: column;
   gap: 4px;
}

.chart-title {
   color: var(--ion-text-color);
   font-family: 'Manrope', sans-serif;
   font-size: 1rem;
   font-weight: 700;
   letter-spacing: -0.02em;
}

.chart-subtitle {
   color: var(--app-text-muted);
   font-size: 0.78rem;
}

.dashboard-content::part(scroll) {
  overflow: hidden;
  margin-bottom: 0 !important;
}

.dashboard-layout {
  width: 100%;
  max-width: 900px;
  height: 100%;
  min-height: 0;
  margin: 0 auto;
  box-sizing: border-box;
  display: grid;
}

.month-dashboard {
  grid-template-rows: auto auto clamp(150px, 34vh, 250px) minmax(0, 1fr);
  align-content: start;
  padding: 4px 0 max(4px, env(safe-area-inset-bottom));
}

.month-dashboard .page-heading {
  padding: 4px 20px 5px;
  color: var(--ion-text-color);
}

.month-dashboard .page-heading h1 {
  margin: 0;
  font-family: 'Manrope', sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.month-dashboard .page-heading p {
  margin: 3px 0 0;
  color: var(--app-text-muted);
  font-size: 0.74rem;
}

.month-dashboard .custom-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(19, 53, 36, 0.07);
}

.month-dashboard .chart-heading {
  flex: 0 0 auto;
  gap: 2px;
}

.month-dashboard .chart-title {
  font-size: 0.9rem;
}

.month-dashboard .chart-subtitle {
  font-size: 0.68rem;
}

.month-dashboard .custom-legend {
  flex: 0 0 auto;
}

.month-dashboard .chart-wrapper {
  flex: 1;
  min-height: 0;
  border-radius: var(--app-radius-12);
}

.month-dashboard .chart-scroll {
  max-height: 100%;
}

.month-dashboard > .dashboard-metrics {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(4, minmax(0, 1fr));
  gap: 7px;
  margin: 7px 18px 8px;
  min-height: 0;
  min-width: 0;
}

.month-dashboard .custom-metric-card {
  min-width: 0;
  min-height: 0;
}

.month-dashboard .custom-metric-card ion-card-content {
  height: 100%;
  padding: 6px 11px;
  display: flex;
  align-items: center;
}

.month-dashboard .text-container {
  min-width: 0;
}

.month-dashboard .text1 {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.month-dashboard .text2 {
  font-size: 0.9rem;
  font-weight: 700;
}

.month-dashboard .text3 {
  font-size: 0.66rem;
}

@media (max-height: 680px) {
  .month-dashboard {
    grid-template-rows: auto auto 220px minmax(0, 1fr);
  }

  .month-dashboard .custom-card {
    padding: 5px 12px;
  }

  .month-dashboard .custom-legend {
    margin: 3px 0;
  }

  .month-dashboard > .dashboard-metrics {
    gap: 5px;
  }
}

@media (max-width: 360px) {
  .month-dashboard .icon-box {
    width: 34px;
    height: 34px;
    flex-basis: 34px;
  }
}


</style>
