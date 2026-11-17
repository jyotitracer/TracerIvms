<!-- This Page is menu Event Report Page. -->

<template>

<ion-content fullscreen class="safe-bottom report-content">
      <div class="page-heading">
        <h1>Event report</h1>
        <p>Review vehicle events by date, group, and vehicle</p>
      </div>
      <div class="filter-panel">
      <div class="filter-panel-title">Report filters</div>
      <div class="report-filter-grid">
        <ion-button class="button_other" fill="outline" @click="navigationPage('1')">
          {{ selectEventLabel }}
        </ion-button>
        <ion-button class="button_other" fill="outline" @click="navigationPage('2')">
          {{ selectDateLabel }}
        </ion-button>
        <ion-button class="button_other" fill="outline" @click="navigationPage('3')">
          {{ selectGroupLabel }}
        </ion-button>
        <ion-button class="button_other" fill="outline" @click="navigationPage('4')">
          {{ selectVehicleLabel }}
        </ion-button>
        <ion-button class="button_submit" @click="handleSubmit">Submit</ion-button>
      </div>
      </div>

         <!-- IonAlert component -->
         <ion-alert
          :is-open="showAlert"
          :message="alertMessage"
          :buttons="alertButtons"
          @didDismiss="showAlert = false"
        ></ion-alert>

    <div v-if="items.length" class="report-results">
      <div v-for="(group, groupIndex) in items" :key="groupIndex" class="group">
        <div class="group-header">
          <span>{{ group.group }}</span>
          <span class="group-count">{{ group.dates.length }} {{ group.dates.length === 1 ? 'date' : 'dates' }}</span>
        </div>
        <div v-for="(date, dateIndex) in group.dates" :key="dateIndex" class="date">
          <div class="date-header">
            <span class="date-display">{{ date.date }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(vehicle, detailIndex) in date.details" :key="detailIndex" class="detail-row event-card">
                <ion-grid>
                 
                 <ion-row class="event-status-row">
                  <div class="circle" :style="{ backgroundColor: vehicle.circle_color }">
                        <span class="circle-text">{{vehicle.label}}</span>
                      </div>
                  <span class="text-item custom_back">{{vehicle.lastStatusUpdate}}</span>

                      </ion-row>

                  <ion-row class="circle-and-rows">
                    
                    <ion-col style="padding: 0px;">
                      <div class="text-rows">
                        <div class="text-row">
                          <span class="text-item1">{{vehicle.vehno}}</span>
                          <span class="text-item">({{vehicle.driver}})</span>
                        </div>
                        <div class="text-row" style="margin-top: 5px;">
                          <span class="text-item1">{{ vehicle.eventstring }}</span>
                        </div>
                       
                        <div class="location" style="margin-top: 5px;">
                          
                          <ion-icon :icon="locationSharp" style="font-size: 24px; min-width: 24px; flex-shrink: 0; color: #4CAF50; margin-right: 8px;"></ion-icon>
                          <span class="text-item" style="color: black;">{{ vehicle.location }}</span>

                        </div>
                        <div v-if="vehicle.eotherdet" class="text-row" style="margin-top: 5px;">
                          <span class="text-item2">{{vehicle.eotherdet }}</span>
                          </div>
                      </div>
                    </ion-col>
                  </ion-row>
                 
                  <ion-row class="text-row" style="margin-top: 10px;">
                          <ion-col class="text-item2" style="font-size: 14px;"> {{vehicle.datestring }} </ion-col>
                          <ion-col size="4" class="text-item3"> {{vehicle.duration }}</ion-col>

                        </ion-row>
                </ion-grid>
                <ion-item-divider v-if="detailIndex < date.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>

      </div>
      </div>
      <div v-else class="empty-results">
        <div class="empty-icon">!</div>
        <h2>No event results yet</h2>
        <p>Select the filters above and submit to view matching vehicle events.</p>
      </div>
    </ion-content>
  
</template>

<script>
import {
  IonButton,
  IonItemDivider,
  IonPage,
  IonHeader,
  IonContent,
  IonToolbar,
  IonIcon,
  IonAlert,
  IonRow,
  IonCol,
  IonGrid,
  loadingController,
  useBackButton,
} from '@ionic/vue';

import { close, locationSharp } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { onMounted, onUnmounted, ref } from 'vue';
import router from '@/router/index'; // Assuming your router file is named router.js
import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import { fetchData } from '@/services/ApiService';
import { Network } from '@capacitor/network';
import { showToast } from '@/services/toast'; // Import the toast utility function
import {  selectedPage } from '@/services/userstate'; // Import the global state

addIcons({ close });

export default {
  name: 'EventReport',
  components: {
    IonButton,
    IonItemDivider,
    IonPage,
    IonHeader,
    IonContent,
    IonToolbar,
    IonAlert,
    IonRow,
    IonCol,
    IonGrid,
    loadingController,
  },

  setup() {
    let isFirstTimeDataCall = true;

    // Alert data
    const showAlert = ref(false);
    const alertMessage = ref('');

    // Date and other variables
    let savedToDate = ref('');
    let savedFromDate = ref('');
    let FromDateAPI = ref('');
    let ToDateAPI = ref('');
    let selectDateLabel = ref('Select Date');
    let selectEventLabel = ref('Select Event');
    let selectGroupLabel = ref('Select Group');
    let selectVehicleLabel = ref('Select Vehicle');

    // Record limits and ids
    let recLimit = ref(150);
    let lastRecNo = ref(0);
    let startRecordId = ref(0);
    let endRecordId = ref(0);

    // Selected IDs
const selectedEventIds = ref('all');
const selectedGroupIds = ref('all');
const selectedVehicleId = ref('all');

    // Items list
    const items = ref([]);

    // Alert buttons
    const alertButtons = [
      {
        text: 'OK',
        role: 'cancel',
        handler: () => {
          console.log('Alert dismissed');
        },
      },
    ];

    // API call logic
    const CallAPIForData = () => {
  let loading;

  loadingController.create({
    message: 'Loading...',
    backdropDismiss: true // Makes the loading controller cancelable

  }).then((createdLoading) => {
    loading = createdLoading;
    return ; if(isFirstTimeDataCall){
         loading.present();
    }
  }).then(() => {
    const params = {
      evnt_arr: selectedEventIds.value === 'all' 
    ? 'all' 
    : Array.isArray(selectedEventIds.value) 
      ? selectedEventIds.value 
      : [selectedEventIds.value],
  
      grp_arr: selectedGroupIds.value === 'all' 
        ? 'all' 
        : Array.isArray(selectedGroupIds.value) 
          ? selectedGroupIds.value 
          : [selectedGroupIds.value],
          
      veh_id: selectedVehicleId.value,
      rec_lmt: recLimit.value,
      last_rec_no: lastRecNo.value,
      fdate: FromDateAPI.value,
      tdate: ToDateAPI.value,
      st_rec_id: startRecordId.value,
      ed_rec_id: endRecordId.value,
    };

    return fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Event_Report, params);
  }).then(async (response) => {
    const responsejson = response.data;

    if (response.status === 200) {
      const arrData = responsejson.arr_data;
      if (arrData && Object.keys(arrData).length > 0) {
        const items1 = [];
        startRecordId.value = arrData.st_rec_id;
        endRecordId.value = arrData.ed_rec_id;
        lastRecNo.value = lastRecNo.value + recLimit.value;

        for (const [groupName, dates] of Object.entries(arrData.grp_arr)) {
          const group = {
            group: groupName,
            dates: [],
          };

          for (const [date, details] of Object.entries(dates)) {
            const dateObj = {
              date: date,
              details: details.map((detail) => ({
                id: detail.eoccr_id,
                vehno: detail.vehno,
                eventstring: detail.e_name,
                label: detail.e_sname,
                circle_color:detail.e_sname_clr,
                driver: detail.drv_name || 'Driver not available',
                datestring: `${detail.sdt}${detail.edt ? ` to ${detail.edt}` : ''}`,
                duration: detail.dur,
                lastStatusUpdate: detail.ests_str,
                location: detail.loc,
                eotherdet: detail.eotherdet,
              })),
            };

            group.dates.push(dateObj);
          }

          items1.push(group);
        }

        items.value = items1;
        console.log('Data:', items.value);
        await storage.set('eventReport',items1);
      }
    } else if (response.status === 401) {
      this.toastMessage = responsejson.message;
    } else {
      console.error('Empty response data');
    }
  }).catch((error) => {
    console.error('Error:', error);
  }).finally(() => {
     if(isFirstTimeDataCall){
loading.dismiss();    }
  });
};

    // Storage check and label setup
    const checkStorageAndSetLabels = async () => {
      const storedEventItems = await storage.get('eventItems');
      const storedGroups = await storage.get(Constants.storageValue.key_GroupWithStatus);
      const savedFromDate = await storage.get('savedEventReportFromDate');
      const savedToDate = await storage.get('savedEventReportToDate');
      const selectedVehicle = await storage.get('selectedVehicle');

        
      // Set date labels
      if (savedFromDate && savedToDate) {

        const formatDate = (dateStr) => {
          const date = new Date(dateStr);
          return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          }).format(date);
        };

        const get_Date_API = (dateStr) => {
          const date = new Date(dateStr);
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const year = date.getFullYear();
          return `${day}-${month}-${year}`;
        };

        FromDateAPI.value = get_Date_API(savedFromDate);
        ToDateAPI.value = get_Date_API(savedToDate);

        selectDateLabel.value = `${formatDate(savedFromDate)} to ${formatDate(savedToDate)}`;
      }else{
        


        // Use the current date if savedFromDate and savedToDate are not available
          const now = new Date();
          const formatDate = (dateStr) => {
            return new Intl.DateTimeFormat('en-US', {
              month: 'short',
              day: '2-digit',
              year: 'numeric',
            }).format(dateStr);
          };

          const get_Date_API = (date) => {
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}-${month}-${year}`;
          };

          FromDateAPI.value = get_Date_API(now);
          ToDateAPI.value = get_Date_API(now);

          selectDateLabel.value = `${formatDate(now)} to ${formatDate(now)}`;
              console.log("selectDateLabel.value",selectDateLabel.value);


      }


         // Set group label
      if (storedGroups && storedGroups.length > 0) {
        const selectedGroups = storedGroups.filter((group) => group.checked);
        selectedGroupIds.value = selectedGroups.map((group) => group.groupId);
        selectGroupLabel.value =
          selectedGroups.length === storedGroups.length
            ? 'All Groups'
            : `${selectedGroups[0].group} +${selectedGroups.length - 1}`;
      }

      // Set vehicle label
      if (selectedVehicle) {
        const vehicle = JSON.parse(selectedVehicle);
        selectedVehicleId.value = vehicle.vehicleId;
        selectVehicleLabel.value = vehicle.vehicleName;

        console.log("selectedVehicle");

      }else{
        selectVehicleLabel.value='All Vehicles';
        selectedVehicleId.value='all';
        console.log("selectedVehicle else");

      }
let selectedEvents;

      // Set event label
      if(storedEventItems!=null){
         selectedEvents = storedEventItems.filter((item) => item.checked);
      }
        console.log("selectedEvents",selectedEvents);
        
      if (selectedEvents && selectedEvents.length > 0) {

                selectedEventIds.value = selectedEvents.map((item) => item.eventid);


        selectEventLabel.value =
          selectedEvents.length === storedEventItems.length
            ? 'All Events'
            : `${selectedEvents[0].eventname} +${selectedEvents.length - 1}`;
      }else{
        selectedEventIds.value ='all';
        selectEventLabel.value='All Events';
      }

   isFirstTimeDataCall=false;
    };
    // Navigation logic
    const navigationPage = (pageName) => {
      if (pageName === '1') router.push('/selectevent');
      else if (pageName === '2') router.push('/selectperiod');
      else if (pageName === '3') router.push('/selectgroup');
      else if (pageName === '4') router.push('/selectvehicle');
    };

    // Handle submit logic
    const handleSubmit = async () => {
      if (selectedEventIds.value.length === 0) {
        alertMessage.value = 'Please select at least one event';
        showAlert.value = true;
        return;
      }
      if (selectedGroupIds.value.length === 0) {
        alertMessage.value = 'Please select at least one group';
        showAlert.value = true;
        return;
      }
      if (!selectedVehicleId.value) {
        alertMessage.value = 'Please select a vehicle';
        showAlert.value = true;
        return;
      }
      if (!FromDateAPI.value || !ToDateAPI.value) {
        alertMessage.value = 'Please select a period';
        showAlert.value = true;
        return;
      }

       await storage.remove('eventReport');
       items.value=[];

      const status = await Network.getStatus();
      if (status.connected) {
        CallAPIForData();
      } else {
        showToast();
      }
    };

    onMounted(async () => {
      useBackButton(9999, async () => {
        const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');
            });
            
      checkStorageAndSetLabels();
      const eventData= await storage.get('eventReport');
      if(eventData)
       {
         items.value=eventData;
       }
    });

    return {
      navigationPage,
      handleSubmit,
      showAlert,
      alertMessage,
      alertButtons,
      savedFromDate,
      savedToDate,
      selectDateLabel,
      selectEventLabel,
      selectGroupLabel,
      selectVehicleLabel,
      FromDateAPI,
      ToDateAPI,
      items,
      locationSharp,
    };
  },
};
</script>

<style scoped>

.custom_back{
  font-weight: bold; font-size: 14px;
  background-color:var( --ion-background-color);
padding-top: 5px;
padding-bottom: 5px;
padding-left: 10px;
padding-right: 10px;
border-radius: 12px;
border: 1px solid transparent;
color: var(--ion-color-primary);

}


ion-grid{
      -webkit-padding-start: var(--ion-grid-padding-xs, var(--ion-grid-padding, 0px));
    padding-inline-start: var(--ion-grid-padding-xs, var(--ion-grid-padding, 0px)); 
    -webkit-padding-end: var(--ion-grid-padding-xs, var(--ion-grid-padding, 0px));
    padding-inline-end: var(--ion-grid-padding-xs, var(--ion-grid-padding, 0px));
    padding-top: var(--ion-grid-padding-xs, var(--ion-grid-padding, 0px));
     padding-bottom: var(--ion-grid-padding-xs, var(--ion-grid-padding, 0px));


}
.button_other{
font-size: 12px;
text-align: left;
text-transform: none;
color: var(--ion-color-primary);
}

.button_submit {
  font-size: 11px;
  text-transform: none;
  padding: 0px;
  width: 70px;
  color: white;
  --background: var(--ion-color-primary); /* Change the background color to blue */
  --border-radius: 20px; box-shadow: 0 2px 6px rgba(0, 104, 55, 0.2); font-weight: 600; /* Set custom border radius */
  --height: 30px; /* Set custom height */
  height: 30px; /* Ensure height is applied as fallback */
  min-height: unset; /* Remove default min-height */
}
.custom-divider {
margin: 0; /* Remove margin */
padding: 0; /* Remove padding */
height: 0px; /* Control the height of the divider */
min-height: 5px;
}

.group {
margin-bottom: 20px;
}


.group-header {
background-color: var(--ion-color-primary);
padding: 10px;
font-weight: bold;
color: white;
font-size: 14px;
}


.date {
margin-bottom: 2px;
margin: 20px;
}

.date-header {
display: flex;

align-items: center;
background-color:white;
padding: 10px 5px 10px 10px;
border: 1px solid var(--ion-color-primary);
}
.date-display{
font-size: 14px;
color:#00875A;
font-weight: bold;
}

.item-details {
padding: 0px 5px;
border: 1px solid var(--ion-color-primary);
background-color: #ffffff;
align-items: center;
}

.item-details ul {
list-style-type: none;
padding: 0px;
margin: 0px;
}


.location {
  display: flex;
  align-items: center;
  margin: 1px 0; /* Add some spacing between the rows */
  align-items: center;
  
}

.location .icon-img {
  margin-right: 10px;
  height: 30px;
}

.detail-row {
justify-content: space-between;
align-items: center;
align-content: center;
padding-left: 10px;
}

.detail-right {
display: flex;
flex-direction: column;
align-items: center;
text-align: center;
}

.detail-container {
display: flex;
width: 100%;
align-items: center;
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

.circle {
width: 40px;
height: 40px;
background-color: #006837; /* Green background color */
border-radius: 50%;
display: flex;
justify-content: center;
align-items: center;
}

.circle-text {
color: white;
font-size: 12px;
text-align: center;
font-weight: bold;
}

.circle-and-rows {
display: flex;
align-items: center; /* Center the rows vertically with the circle */
margin: 10px 0px 0px 0px;

}

.icon-img {
  margin-right: 10px;
  height: 30px;
  align-items: center;

}

.text-rows {
display: flex;
flex-direction: column;
justify-content: space-around; /* Space the rows evenly */
}



.text-row {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 🔥 pushes right item to end */
  width: 100%;
}
.text-item
{
font-size: 13px;
margin-right: 5px;
align-self: top;
color: #626161;

}
.text-item1
{
font-size: 15px;
font-weight: bold;
margin-right: 5px;
color: #000;

}

.text-item3
{
font-size: 14px;
font-weight: bold;
margin-right: 5px;
color: #000;

}

.text-item2
{
font-size: 14px;
margin-right: 5px;
align-self: top;
color: #626161;

}

.scrollable-list{
  padding-bottom: 16px;
}

.report-content {
  --background: var(--ion-background-color);
  --padding-bottom: 24px;
}

.page-heading {
  padding: 18px 20px 10px;
}

.page-heading h1 {
  margin: 0;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1.45rem;
  font-weight: 700;
}

.page-heading p {
  margin: 5px 0 0;
  color: var(--app-text-muted);
  font-size: 0.85rem;
}

.filter-panel {
  margin: 4px 16px 18px;
  padding: 14px 12px 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-card);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.filter-panel-title {
  padding: 0 4px 8px;
  color: var(--app-text-muted);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.report-filter-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.button_other {
  width: 100%;
  min-width: 0;
  min-height: 46px;
  height: auto;
  margin: 0;
  padding: 0;
  --padding-start: 8px;
  --padding-end: 8px;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --background: var(--app-surface-muted);
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-color: var(--app-border);
  --border-radius: 12px;
  --border-width: 1px;
  --color: var(--ion-text-color);
  font-size: 0.72rem;
  font-weight: 600;
  text-align: center;
  text-transform: none;
}

.button_other::part(native) {
  min-width: 0;
  white-space: normal;
  line-height: 1.2;
}

.button_submit {
  grid-column: 1 / -1;
  width: 100%;
  min-width: 0;
  min-height: 44px;
  margin: 0;
  padding: 0;
  --background: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --border-radius: 12px;
  --color: var(--ion-color-primary-contrast);
  font-size: 0.78rem;
  font-weight: 700;
}

.report-results {
  padding: 0 16px 12px;
}

.group {
  margin: 0 0 16px;
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-card);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 52px;
  padding: 12px 16px;
  background: var(--app-surface);
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.group-count {
  flex: 0 0 auto;
  padding: 5px 9px;
  border-radius: 999px;
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--ion-color-primary);
  font-family: 'Inter', sans-serif;
  font-size: 0.68rem;
  font-weight: 600;
}

.date {
  margin: 0;
  padding: 0 12px 12px;
}

.date-header {
  padding: 9px 12px;
  border: 0;
  border-radius: 12px;
  background: var(--app-surface-muted);
}

.date-display {
  color: var(--ion-color-primary);
  font-size: 0.8rem;
}

.item-details {
  padding: 8px 0 0;
  border: 0;
  background: transparent;
}

.detail-row.event-card {
  display: block;
  margin: 0 0 10px;
  padding: 8px 12px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: var(--app-surface);
}

.detail-row.event-card:last-child {
  margin-bottom: 0;
}

.detail-row.event-card ion-grid {
  padding: 0;
}

.detail-row.event-card .event-status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  margin-top: 2px;
}

.detail-row.event-card .event-status-row .circle {
  flex: 0 0 40px;
}

.detail-row.event-card .event-status-row .custom_back {
  max-width: calc(100% - 50px);
  margin-left: auto;
  text-align: right;
}

.detail-row.event-card .text-item1 {
  color: var(--ion-text-color);
}

.detail-row.event-card .text-item,
.detail-row.event-card .text-item2 {
  color: var(--app-text-muted);
  overflow-wrap: anywhere;
}

.detail-row.event-card .location {
  align-items: flex-start;
  color: var(--ion-text-color);
  font-size: 0.82rem;
  line-height: 1.4;
}

.detail-row.event-card .location ion-icon {
  color: var(--ion-color-primary) !important;
}

.detail-row.event-card .text-item3 {
  color: var(--ion-color-primary);
  text-align: end;
}

.detail-row.event-card .custom_back {
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary) !important;
  font-size: 0.72rem;
}

.empty-results {
  display: flex;
  min-height: 30vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 18px 20px;
  padding: 26px 22px;
  border: 1px dashed var(--app-border);
  border-radius: var(--app-radius-card);
  background: var(--app-surface);
  text-align: center;
}

.empty-icon {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 16px;
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--ion-color-primary);
  font-size: 1.5rem;
  font-weight: 700;
}

.empty-results h2 {
  margin: 12px 0 5px;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1rem;
}

.empty-results p {
  max-width: 300px;
  margin: 0;
  color: var(--app-text-muted);
  font-size: 0.82rem;
  line-height: 1.5;
}

@media (max-width: 360px) {
  .filter-panel {
    margin-inline: 12px;
  }

  .report-results {
    padding-inline: 12px;
  }

  .button_other {
    font-size: 0.68rem;
  }
}

</style>