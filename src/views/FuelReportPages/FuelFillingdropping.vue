
<template>
  <ion-page>
    <ion-header>
        <ion-toolbar>
        <ion-buttons slot="start">
        <ion-back-button default-href="#" @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Fuel Filling and Dropping</ion-title>

        </ion-toolbar>
    </ion-header>

    <!-- <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>    -->



    
<ion-content fullscreen class="safe-bottom">
      <div class="button-group">
        <ion-button
          v-for="(label, index) in labels"
          :key="index"
          :class="{'selected': selectedLabel === label}"
          @click="selectButton(label)"
          fill="clear"
        >
          {{ label }}
        </ion-button>    
      </div>

      
      <!-- Display the selected content based on the label -->
      <div v-if="selectedLabel === 'Both'">
        <AppEmptyState
          v-if="FillDropItem.length === 0"
          icon="speedometer-outline"
          title="No fuel events"
          description="Fill and drop events will appear here."
        />

        <li v-for="(detail, idx) in FillDropItem" :key="idx" class="detail-row" @click="openSection">
        <ion-row class="row-with-icon" style="padding: 0px;">
          <ion-col size="12" class="location">
            <img :src="getFuelIcon(detail.event_type)" alt="location icon" class="icon-img" />
            <span style="margin-right: 10px;">{{ detail.sfl }} {{ fuelUnit }} to {{ detail.efl }} {{ fuelUnit }}</span>

            <div class="icon-container" @click="callnextPage(detail.sdt,detail.edt)">
              <span class="span_grid1" style="padding-right: 20px;">{{ detail.fl_drp_val }} {{ fuelUnit }}</span>

              <img src="\ic_chart_fuel.png" alt="star icon" class="star-icon" />
            </div>
            
          </ion-col>
        </ion-row >
          <ion-row style="margin-left: 20px; padding: 0px;">
            <ion-col>
              <span class="span_grid">{{ formatEventTime(detail.sdt) }} to {{ formatEventTime(detail.edt) }}</span>
              
            </ion-col>
            <ion-col size="6">
              <span class="span_grid1" >{{ detail.dur }}</span>
            </ion-col>
          </ion-row>
        <ion-row style="padding: 0px;">
          <ion-col size="12" class="location">
            <ion-icon :icon="locationSharp" style="font-size: 24px; min-width: 24px; flex-shrink: 0; color: var(--ion-color-primary); margin-right: 8px;"></ion-icon>
            <span>{{ detail.loc }}</span>
          </ion-col>
        </ion-row>
        <ion-item-divider v-if="idx < FillDropItem.length - 1" class="custom-divider"></ion-item-divider>
        </li>

      </div>

      <div v-else-if="selectedLabel === 'Fuel Filling'">
        <AppEmptyState
          v-if="FillItem.length === 0"
          icon="speedometer-outline"
          title="No fuel fill-ups"
          description="Fuel fill-up events will appear here."
        />

        <li v-for="(detail, idx) in FillItem" :key="idx" class="detail-row" @click="openSection">
      <ion-row class="row-with-icon">
        <ion-col size="12" class="location">
          <img :src="getFuelIcon(detail.event_type)" alt="location icon" class="icon-img" />
          <span style="margin-right: 10px;">{{ detail.sfl }} {{ fuelUnit }} to {{ detail.efl }} {{ fuelUnit }}</span>

          <div class="icon-container" @click="callnextPage(detail.sdt,detail.edt)">
            <span class="span_grid1" style="padding-right: 20px;">{{ detail.fl_drp_val }}  {{ fuelUnit }}</span>

            <img src="\ic_chart_fuel.png" alt="star icon" class="star-icon" />
          </div>
          
        </ion-col>
      </ion-row>
      <ion-row style="margin-left: 20px; padding: 0px;">
            <ion-col>
              <span class="span_grid">{{ formatEventTime(detail.sdt) }} to {{ formatEventTime(detail.edt) }}</span>
              
            </ion-col>
            <ion-col size="6">
              <span class="span_grid1" >{{ detail.dur }}</span>
            </ion-col>
          </ion-row>
        <ion-row style="padding: 0px;">
          <ion-col size="12" class="location">
            <ion-icon :icon="locationSharp" style="font-size: 24px; min-width: 24px; flex-shrink: 0; color: var(--ion-color-primary); margin-right: 8px;"></ion-icon>
            <span>{{ detail.loc }}</span>
          </ion-col>
        </ion-row>
      <ion-item-divider v-if="idx < FillItem.length - 1" class="custom-divider"></ion-item-divider>
        </li>
      </div>

      <div v-else-if="selectedLabel === 'Fuel Dropping'">

        <AppEmptyState
          v-if="DropItem.length === 0"
          icon="speedometer-outline"
          title="No fuel drops"
          description="Fuel drop events will appear here."
        />

        <li v-for="(detail, idx) in DropItem" :key="idx" class="detail-row" @click="openSection">
      <ion-row class="row-with-icon">
        <ion-col size="12" class="location">
          <img :src="getFuelIcon(detail.event_type)" alt="location icon" class="icon-img" />
          <span style="margin-right: 10px;">{{ detail.sfl }} {{ fuelUnit }} to {{ detail.efl }}  {{ fuelUnit }}</span>

          <div class="icon-container" @click="callnextPage(detail.sdt,detail.edt)">
            <span class="span_grid1" style="padding-right: 20px;">{{ detail.fl_drp_val }} {{ fuelUnit }}</span>

            <img src="\ic_chart_fuel.png" alt="star icon" class="star-icon" />
          </div>
        </ion-col>
      </ion-row>
      <ion-row style="margin-left: 20px; padding: 0px;">
            <ion-col>
              <span class="span_grid">{{ formatEventTime(detail.sdt) }} to {{ formatEventTime(detail.edt) }}</span>
              
            </ion-col>
            <ion-col size="6">
              <span class="span_grid1" >{{ detail.dur }}</span>
            </ion-col>
          </ion-row>
        <ion-row style="padding: 0px;">
          <ion-col size="12" class="location">
            <ion-icon :icon="locationSharp" style="font-size: 24px; min-width: 24px; flex-shrink: 0; color: var(--ion-color-primary); margin-right: 8px;"></ion-icon>
            <span>{{ detail.loc }}</span>
          </ion-col>
        </ion-row>
      <ion-item-divider v-if="idx < DropItem.length - 1" class="custom-divider"></ion-item-divider>
        </li>
      </div>


    </ion-content>
  </ion-page>
</template>

<script>
import useNetwork from '@/services/networkService'; // Import the network service

import { IonButton,IonButtons,IonBackButton, IonItemDivider, IonPage, IonHeader, IonContent, IonToolbar, IonIcon,IonGrid,IonRow,
  IonTitle,IonCol,loadingController } from '@ionic/vue';
import { close, locationSharp } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import router from '@/router/index'; // Assuming your router file is named router.js
import { useRoute } from 'vue-router';
import { fetchData } from "@/services/ApiService";
import Constants from "@/common/constants";
import {ref,computed,onMounted} from 'vue';
import { Network } from '@capacitor/network';
import { showToast } from '@/services/toast'; // Import the toast utility function
import AppEmptyState from '@/components/AppEmptyState.vue';
import { formatDateTime } from '@/utils/formatters';


addIcons({ close });

// Shared across mounts: show the spinner only for this page's first data
// request in the current app session, not every time the page is opened.
let isFirstTimeDataCall = true;


export default {
  name: 'fuelFillingDropping',
  components: {
    IonButton, IonItemDivider, IonPage, IonHeader, IonContent, IonToolbar,IonButtons,IonBackButton,IonGrid,IonRow,
    IonTitle,IonCol,loadingController,AppEmptyState
  },
   setup(){

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service


      const route = useRoute();
      const FromDate = route.params.fromdate;
      const ToDate = route.params.todate;
      const Vehicleid = route.params.vehid;

         const fuelUnit = ref('');
    const FillDropItem = ref([]);
    const FillItem = ref([]);
    const DropItem = ref([]);


    const CallAPIForData = () => {
  loadingController.create({
    message: 'Loading...',
    backdropDismiss: true // Makes the loading controller cancelable

  })
    .then(async loading => {
       let loadingPresented = false;
       if(isFirstTimeDataCall){
         await loading.present();
         loadingPresented = true;
    }

      const params = {
        allPath: "1",
        veh_id: Vehicleid,
        fdate: FromDate,
        tdate: ToDate,
      };

      return fetchData(
        Constants.CONT.Mobile_Contro,
        Constants.CMD.Req_Fill_Drop,
        params
      )
        .then(response => {
          const responsejson = response.data;

          if (response.status === 200) {
            // Parse the JSON data
            fuelUnit.value = responsejson.fuel_unit;
            FillDropItem.value = responsejson.arr_data;

            FillItem.value = [];
            DropItem.value = [];

            // Iterate over the arrayData and sort items into fillItem and dropItem
            FillDropItem.value.forEach(item => {
                if (item.event_type === 1) {
                  FillItem.value.push(item);
                } else {
                  DropItem.value.push(item);
                }
              });

          } else if (response.status === 401) {
            toastMessage.value = responsejson.message;
          } else {
            console.error("Empty response data");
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
        });
    })
    .catch(error => {
      console.error("Error creating loading:", error);
    });
};


                 onMounted(async () => {
                  initNetworkListener();

                  const status = await Network.getStatus();
                  if (status.connected) {
                    await CallAPIForData();
                  } else {
                    showToast();
                  }
                });


                 const getFuelIcon = (event_type) => {
                    return event_type === 1 ? "/ic_fuel_fill.png" : "/ic_fuel_drop.png";
                  };

                  const formatEventTime = (value) =>
                     formatDateTime(value) || String(value ?? '');

                   function formatDate(displayData) {
                  // Parse the input date string
                  const [datePart] = displayData.split(' '); // Extracts only the date part (02/11/2024)
                  const [day, month, year] = datePart.split('/'); // Splits into [02, 11, 2024]

                  // Return the formatted date with dashes
                  return `${day}-${month}-${year}`;
                };


                  const callnextPage= (fromDate,toDate) =>{   

                    let formattedFromDate = formatDate(fromDate);
                    let formattedToDate = formatDate(toDate);


                    console.log("displayData",fromDate+" "+toDate);

                    router.push({ name: "fuelChart", params:{fromdate: formattedFromDate,
                      todate: formattedToDate,vehid: Vehicleid}});

              }
      return{
        FromDate,
        ToDate,
        Vehicleid,
        fuelUnit,
        FillDropItem,
        FillItem,
        DropItem,
      getFuelIcon,
      formatEventTime,
      callnextPage,
      locationSharp,
      isConnected, showReconnectedMessage, initNetworkListener

      }

 },
 computed:{
  getFuel(event_type){
      if (event_type=== 1) {
        return "/ic_fuel_fill.png";
      } else {
        return "/ic_fuel_drop.png";

      }
 },
},

  data() {
    return {
      labels: ['Both', 'Fuel Filling', 'Fuel Dropping'],
      selectedLabel: 'Both',
      showSection: false,
      closeIcon: close,
    
    };
  },
  methods: {


    selectButton(label) {
      this.selectedLabel = label;
    },

    openSection() {
      this.showSection = true;
    },
    closeSection() {
      this.showSection = false;
    },
     goBack()
            {
                   // Navigate back to the previous page
                router.back();
            },
          
      
      

  }
};
</script>

<style scoped>
.custom-divider {
  display: none;
}

.button-group {
  display: flex;
  gap: 5px;
  margin: 10px 14px 14px;
  padding: 4px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.14));
  border-radius: var(--app-radius-16);
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.06));
}

.button-group ion-button {
  --background: transparent;
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--app-text-muted, var(--ion-color-primary));
  min-height: 40px;
  margin: 0;
  flex: 1;
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0;
  text-transform: none;
}

.button-group ion-button.selected {
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --color: #ffffff;
  --box-shadow: none;
}

.detail-row {
  display: block;
  margin: 9px 14px;
  padding: 11px 12px 8px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.11));
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
  list-style: none;
}

li {
  list-style: none;
}

.row-with-icon {
  align-items: center;
  padding: 0;
}

.location {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
  color: var(--ion-text-color);
  font-size: 0.8rem;
}

.location > span {
  min-width: 0;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.location ion-icon {
  flex: 0 0 20px;
  color: var(--ion-color-primary) !important;
  font-size: 20px !important;
}

.detail-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.detail-container {
  display: flex;
  width: 100%;
  align-items: center;
}

.span_grid {
  color: var(--app-text-muted, #66736b);
  font-size: 0.72rem;
  line-height: 1.35;
}

.span_grid1 {
  color: var(--ion-color-primary);
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.3;
}

.grid-container {
  padding: 0;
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

.icon-img {
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  object-fit: contain;
}

.chart_img {
  width: 28px;
  height: 28px;
  margin: 4px;
  object-fit: contain;
}

.total_ltrs{
  align-items: center;
  justify-items: end;
}

.icon-container {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  padding: 4px 7px;
  border-radius: var(--app-radius-12);
  background: rgba(var(--ion-color-primary-rgb), 0.07);
}

.star-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

</style>
