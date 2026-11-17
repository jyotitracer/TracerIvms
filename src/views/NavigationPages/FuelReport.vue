<!-- This Page is menu Fuel Report Page. -->

<template>
    
<ion-content fullscreen class="safe-bottom report-content">
      <div class="page-heading">
        <h1>Fuel report</h1>
        <p>Track fuel efficiency, fill-ups, and drops</p>
      </div>
      <div class="filter-panel">
      <div class="filter-panel-title">Report filters</div>
      <div class="report-filter-grid">
        <ion-item class="report-type-item">
          <ion-select v-model="selectedOption" interface="popover" class="selection_dropdown" justify="start">
            <ion-select-option value="point1">Efficiency Report</ion-select-option>
            <ion-select-option value="point2">Fill Drop Report</ion-select-option>
          </ion-select>
        </ion-item>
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
      <!-- Conditionally render rows based on the selected option -->
      <ion-grid v-if="showEfficiencyReport" class="report-results">
  <!-- Efficiency Report -->
          <div v-for="(group, groupIndex) in items" :key="groupIndex" class="group">
            <div class="group-header">{{ group.group }}</div>
            <div class="item-details">
              <ul>
                <li v-for="(vehicle, detailIndex) in group.details" :key="detailIndex" class="detail-row fuel-vehicle-card">
                  <ion-grid>
                    <ion-row>
                      <ion-col>
                        <div class="text-rows">
                          <div class="text-row">
                            <span class="text-item1">{{ vehicle.vehNo }}</span>
                            <span class="text-item">({{ vehicle.drvName }})</span>
                          </div>
                          <ion-row class="icon-row-container efficiency-metrics">
                            <ion-col size="4" class="icon">
                              <img src="/ic_fuel_distance.png" alt="Distance icon" class="icon-img" />
                              <div class="icon-text-container">
                                <span class="image_text">{{ vehicle.distance }}</span>
                                <span class="image_text unit">{{ group.dist_unit }}</span>
                              </div>
                            </ion-col>
                            <ion-col size="4" class="icon">
                              <img src="/ic_fuel_fuel.png" alt="Fuel icon" class="icon-img" />
                              <div class="icon-text-container">
                                <span class="image_text">{{ vehicle.fuelLevel }}</span>
                                <span class="image_text unit">{{ group.fuel_unit }}</span>
                              </div>
                            </ion-col>
                            <ion-col size="4" class="icon">
                              <img src="/ic_mileage.png" alt="Efficiency icon" class="icon-img" />
                              <div class="icon-text-container">
                                <span class="image_text">{{ vehicle.efficiency }}</span>
                                <span class="image_text unit">{{ group.effi_unit }}</span>
                              </div>
                            </ion-col>
                          </ion-row>
                        </div>
                      </ion-col>
                    </ion-row>
                  </ion-grid>
                  <ion-item-divider v-if="detailIndex < group.details.length - 1" class="custom-divider"></ion-item-divider>
                </li>
              </ul>
            </div>
          </div>
        </ion-grid>
      <ion-grid v-if="showFillDropReport" class="report-results">
            <!-- Fill Drop Report -->
            <div v-for="(group, groupIndex) in items" :key="groupIndex" class="group">
              <div class="group-header">{{ group.group }}</div>
              <div class="item-details">
                <ul>
                  <li v-for="(vehicle, detailIndex) in group.details" :key="detailIndex" class="detail-row fuel-vehicle-card">
                    <ion-grid>
                      <ion-row>
                        <ion-col>
                          <div class="text-rows">
                            <div class="text-row">
                              <span class="text-item1">{{ vehicle.vehNo }}</span>
                            <span class="text-item">({{ vehicle.drvName }})</span>
                            </div>
                            <div>
                              <ion-row class="icon-row-container fill-drop-metrics">
                                
                      <ion-col size="6" class="icon metric-card" v-if="vehicle.fuelLevel !== 0">
                          <img src="/ic_fuel_fill.png" alt="Fuel fill icon" class="icon-img" />
                          <div class="icon-text-container metric-copy">
                            <span class="metric-label">Fuel filled</span>
                            <span class="image_text">{{ vehicle.fuelLevel }}</span>
                            <span class="image_text unit">{{ group.fuel_unit }}</span>
                          </div>
                        </ion-col>
                        <ion-col size="6" class="icon metric-card" v-if="vehicle.drop !== 0">
                          <img src="/ic_fuel_drop.png" alt="Fuel Drop icon" class="icon-img" />
                          <div class="icon-text-container metric-copy">
                            <span class="metric-label">Fuel dropped</span>
                            <span class="image_text">{{ vehicle.drop }}</span>
                            <span class="image_text unit">{{ group.fuel_unit }}</span>
                          </div>
                        </ion-col>
                        
                      </ion-row>
                            </div>
                          </div>
                        </ion-col>
                        <ion-button
                          class="fuel-details-button"
                          fill="clear"
                          type="button"
                          :aria-label="`View fuel details for ${vehicle.vehNo}`"
                          @click="callnextPage(vehicle.vehId)"
                        >
                          <ion-icon :icon="arrowForwardOutline" aria-hidden="true"></ion-icon>
                        </ion-button>

                      </ion-row>
                    </ion-grid>
                    <ion-item-divider v-if="detailIndex < group.details.length - 1" class="custom-divider"></ion-item-divider>
                  </li>
                </ul>
              </div>
            </div>
          
      </ion-grid>
      <div v-if="!items.length" class="empty-results">
        <div class="empty-icon">F</div>
        <h2>No fuel results yet</h2>
        <p>Choose a report type and filters, then submit to view fuel data.</p>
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
  IonSelect,
  IonSelectOption,
  IonGrid,
  IonCol,
  IonRow,
  IonItem,
  IonIcon,
  loadingController,
  useBackButton
} from '@ionic/vue';
import { addIcons } from 'ionicons';
import { arrowForwardOutline, close } from 'ionicons/icons';
import router from '@/router/index';
import { onMounted, ref,watch } from 'vue';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
import { fetchData } from "@/services/ApiService";
import { Network } from '@capacitor/network';
import { showToast,showToastMessage } from '@/services/toast';
import {  selectedPage } from '@/services/userstate'; // Import the global state

addIcons({ close });

export default {
  name: 'FuelReport',
  components: {
    IonButton,
    IonItemDivider,
    IonPage,
    IonHeader,
    IonContent,
    IonToolbar,
    IonSelect,
    IonSelectOption,
    IonGrid,
    IonCol,
    IonRow,
    IonItem,
    IonIcon,
    loadingController
  },
  setup() {
    let isFirstTimeDataCall = true;   const selectedOption = ref('point1');
    const showEfficiencyReport = ref(false);
    const showFillDropReport = ref(false);
    const showAlert = ref(false); // Controls the visibility of the alert
    const alertMessage = ref(''); // Message to display in the alert

    let savedToDate = ref('');
    let savedFromDate = ref('');
    const items = ref([]);
    let FromDateAPI = ref('');
    let ToDateAPI = ref('');
    let selectDateLabel = ref('Select Date');
    let selectEventLabel = ref('Select Event');
    let selectGroupLabel = ref('Select Group');
    let selectVehicleLabel = ref('Select Vehicle');

    const fuelValue=ref(0);
    const droppingValue=ref(0)

    const selectedEventIds = ref([]);
    const selectedGroupIds = ref([]);
    const selectedVehicleId = ref('');

    const alertButtons = [
      {
        text: 'OK',
        role: 'cancel',
        handler: () => {
          console.log('Alert dismissed');
        }
      }
    ];


    const saveReportStateToLocalStorage = async () => {
  await storage.set('showEfficiencyReport', showEfficiencyReport.value);
 await storage.set('showFillDropReport', showFillDropReport.value);
 // storage.set('items', JSON.stringify(items.value));
};

    const CallAPIForData = () => {
      console.log("callfunction");


  let loading;
  let params = ref('');
  let response = ref('');

  loadingController.create({
    message: "Loading...",
    backdropDismiss: true // Makes the loading controller cancelable

  }).then((createdLoading) => {
    loading = createdLoading;
    return ; if(isFirstTimeDataCall){
         loading.present();
    }
  }).then(async () => {
    return await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus);
  }).then((storedGroups) => {
    const selectedGroups = storedGroups.filter(group => group.checked);
    const groupIds = selectedGroups.length === storedGroups.length ? 'all' : (Array.isArray(selectedGroupIds.value) ? selectedGroupIds.value : [selectedGroupIds.value]);
    if (selectedOption.value === 'point1') {
      params = {
        grp_arr: selectedGroupIds.value === 'all' 
        ? 'all' 
        : groupIds,    
          
          veh_arr: selectedVehicleId.value,
        fdate: FromDateAPI,
        tdate: ToDateAPI
      };
      console.log("paramdisplay1", params);

      return fetchData(
        Constants.CONT.Mobile_Contro,
        Constants.CMD.Req_Fuel_Efficiency_Report,
        params
      );
    } else if (selectedOption.value === 'point2') {
      params = {
        grp_arr:  selectedGroupIds.value === 'all' 
        ? 'all' 
        : Array.isArray(selectedGroupIds.value) ? selectedGroupIds.value : [selectedGroupIds.value],
        veh_arr: selectedVehicleId.value,
        fdate: FromDateAPI,
        tdate: ToDateAPI,
        isGrping:"1"
      };
      console.log("paramdisplay2", params);

      return fetchData(
        Constants.CONT.Mobile_Contro,
        Constants.CMD.Req_Fill_Drop_Report,
        params
      );
    }
  }).then(async (responseFromFetch) => {
    response = responseFromFetch;
    const responsejson = response.data;

    if (response.status === 200) {
      items.value = [];

      const items1 = [];

      const keys = Object.keys(responsejson.arr_data);

      if (selectedOption.value === 'point1') {
        showEfficiencyReport.value = true;
        showFillDropReport.value = false;

        keys.forEach(key => {
          const groupData = responsejson.arr_data[key];
          const groupItem = {
            group: key,
            dist_unit: responsejson.dist_unit,
            fuel_unit: responsejson.fuel_unit,
            effi_unit: responsejson.effi_unit,
            details: groupData.map(vehicle => ({
              srNo: vehicle.sr_no,
              vehNo: vehicle.veh_no,
              vehID: vehicle.veh_ID,
              drvName: vehicle.drv_name !== '' ? vehicle.drv_name : 'Driver not available',
              vehId: vehicle.veh_id,
              vehType: vehicle.veh_type,
              fuelLevel: parseFloat(vehicle.fl),
              drop: parseFloat(vehicle.drp),
              consumption: vehicle.consm,
              distance: vehicle.dist,
              efficiency: vehicle.effi
            }))
          };
          items1.push(groupItem);
        });

      } else if (selectedOption.value === 'point2') {
        showEfficiencyReport.value = false;
        showFillDropReport.value = true;

        keys.forEach(key => {
          const groupData = responsejson.arr_data[key];
          const groupItem = {
            group: key,
            fuel_unit: responsejson.fuel_unit,
            details: groupData.map(vehicle => ({
              srNo: vehicle.sr_no,
              vehNo: vehicle.veh_no,
              vehID: vehicle.veh_ID,
              drvName: vehicle.drv_name !== '' ? vehicle.drv_name : 'Driver not available',
              vehId: vehicle.veh_id,
              vehType: vehicle.veh_type,
              fuelLevel: parseFloat(vehicle.fl),
              drop: parseFloat(vehicle.drp)
            }))
          };
          items1.push(groupItem);
        });


      }

        items.value=items1;
      await storage.set('fuelReport',items1);
      console.log("saved fuel report");
      saveReportStateToLocalStorage();

    } 
  }).catch((error) => {
    console.error("Error:", error);
  }).finally(() => {
    if (loading) {
       if(isFirstTimeDataCall){
loading.dismiss();    }
    }
  });
};

    const checkStorageAndSetLabels = async () => {
      const storedGroups = await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus);
      const savedFromDate = await storage.get('savedFuelReportFromDate');
      const savedToDate = await storage.get('savedFuelReportToDate');
      const selectedVehicle = await storage.get('selectedFuelVehicle');

      if (storedGroups && storedGroups.length > 0) {
        const selectedGroups = storedGroups.filter(group => group.checked);
        selectedGroupIds.value = selectedGroups.map(group => group.groupId);
        selectGroupLabel.value = selectedGroups.length === storedGroups.length ? 'All Groups' : `${selectedGroups[0].group} +${selectedGroups.length - 1}`;
      }

      if (selectedVehicle) {
        const vehicle = JSON.parse(selectedVehicle);
        selectedVehicleId.value = vehicle.vehicleId;
        selectVehicleLabel.value = vehicle.vehicleName;
      }else{
        selectVehicleLabel.value='All Vehicles';
        selectedVehicleId.value='all';

      }

      if (savedFromDate && savedToDate) {
        const formatDate = (dateStr) => {
          const date = new Date(dateStr);
          return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).format(date);
        };

        const get_Date_API = (dateStr) => {
          const date = new Date(dateStr);
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const year = date.getFullYear();
          return `${day}-${month}-${year}`;
        };

        const formattedFromDate = formatDate(savedFromDate);
        const formattedToDate = formatDate(savedToDate);

        FromDateAPI = get_Date_API(savedFromDate);
        ToDateAPI = get_Date_API(savedToDate);

        selectDateLabel.value = `${formattedFromDate} to ${formattedToDate}`;
      }
      else{
        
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

          FromDateAPI = get_Date_API(now);
          ToDateAPI = get_Date_API(now);

          selectDateLabel.value = `${formatDate(now)} to ${formatDate(now)}`;

      }
    };
    const loadReportStateFromLocalStorage = async () => {
  const storedShowEfficiencyReport =await storage.get('showEfficiencyReport');
  const storedShowFillDropReport = await storage.get('showFillDropReport');
  const fuelData= await storage.get('fuelReport');
  const savedOption = await storage.get('selectedFuelReportOption');

  if(savedOption=="point1")
  {
    if (storedShowEfficiencyReport) {
      showEfficiencyReport.value = JSON.parse(storedShowEfficiencyReport);
    }
  } else if(savedOption=="point2")
  {
    if (storedShowFillDropReport) {
      showFillDropReport.value = JSON.parse(storedShowFillDropReport);
    }
  }

  if (fuelData) {
     items.value = fuelData;
    console.log("fuelData",items.value);

  }
     isFirstTimeDataCall=false;

};

    const navigationPage = (pageName) => {
      saveReportStateToLocalStorage();

      if (pageName === '2') {
        router.push('/fuelselectperiod');
      } else if (pageName === '3') {
        router.push('/selectgroupfuel');
      } else if (pageName === '4') {
        router.push('/selectvehiclefuel');
      }
    };

   
            const handleSubmit = async () => {
              showEfficiencyReport.value = false;
        showFillDropReport.value = false;


        if (selectedGroupIds.value.length === 0) {

          alertMessage.value = 'Please select at least one group';
          showAlert.value = true;
          showToastMessage(alertMessage.value);
          console.log(alertMessage.value);
          return;
        }else
        if (!selectedVehicleId.value) {

        
          alertMessage.value = 'Please select a vehicle';
          showAlert.value = true;
                    showToastMessage(alertMessage.value);

          console.log(alertMessage.value);

          return;
        }else
        if (!FromDateAPI || !ToDateAPI) {

          alertMessage.value = 'Please select a period';
          showAlert.value = true;
          console.log(alertMessage.value);
          showToastMessage(alertMessage.value);

          return;
        }else if (!['point1', 'point2'].includes(selectedOption.value)) {

          alertMessage.value = 'Please select Report Type';
          showAlert.value = true;
          console.log(selectedOption.value);

          return;

        }else
        {
          await storage.remove('fuelReport');
        items.value=[];

        const status = await Network.getStatus();
        console.log("alertMessage.value");

                              if (status.connected) {
                                        CallAPIForData();
                              }else{
                                showToast();
                              }
        }

        };

    const callnextPage = (veh_id) => {
      router.push({
        name: "fuelFillingDropping",
        params: {
          fromdate: FromDateAPI,
          todate: ToDateAPI,
          vehid: veh_id
        }
      });
    };

    onMounted(async () => {
      useBackButton(9999, async () => {
        const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');
            });
      
      const savedOption = await storage.get('selectedFuelReportOption');
      if (savedOption) {
        selectedOption.value = savedOption;
      }
     
  checkStorageAndSetLabels();
  loadReportStateFromLocalStorage();


});

watch(selectedOption, async (newValue) => {
 await storage.set('selectedFuelReportOption', newValue);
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
      callnextPage,
      arrowForwardOutline,
      selectedOption,
      showEfficiencyReport,
      showFillDropReport,
      items,
      fuelValue,droppingValue
    };
  }
};
</script>

<style scoped>
/* Your custom styles */
.selection_dropdown {
  font-size: 11px;
  color: var(--ion-color-primary);
  width: 100%;
}

.button_other{
font-size: 11px;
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
  margin: 0;
  padding: 0;
  height: 0px;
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


.item-details {
  padding: 0px 5px;
  border: 1px solid #ccc;
  background-color: #ffffff;
  align-items: center;
}

.item-details ul {
  list-style-type: none;
  padding: 0px;
  margin: 0px;
}

.detail-row {
  justify-content: space-between;
  align-items: center;
  align-content: center;
}

.text-rows {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.text-row {
  margin: 1px 0;
}

.text-item {
  font-size: 12px;
  margin-right: 5px;
}

.text-item1 {
  font-size: 14px;
  font-weight: bold;
  margin-right: 5px;
  padding: 0 5px 0 0;
}

.icon-img {
  height: 30px;
  width: 30px;
  align-content: center;
  align-self: center;
}

.icon-row-container {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start; /* Aligns content to the start (left) */
  margin-top: 5px;
  padding: 0px;
}

.icon {
  display: flex;
  align-items: center;
  justify-content: flex-start; /* Aligns icon content to the start (left) */
}


.icon-text-container {
  display: flex;
  flex-direction: row;
  align-items: start;
  justify-content: start;
  margin: 0px;
}

.image_text {
  font-size: 14px;
  margin-left: 10px;
  font-weight: bold;
  color: #5a5858
}

.unit {
  font-size: 14px;
  margin-left: 2px; /* Adjust spacing as needed */
  color: #5a5858

}


.icon-arrow {
  height: 30px;
  width: 30px;
  align-content: center;
  align-self: center;
  justify-content: center;
  justify-items: center;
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

.report-type-item {
  min-width: 0;
  min-height: 46px;
  --background: var(--app-surface-muted);
  --border-color: var(--app-border);
  --border-radius: 12px;
  --inner-border-width: 0;
  --padding-start: 10px;
  --padding-end: 8px;
  border: 1px solid var(--app-border);
  border-radius: 12px;
}

.selection_dropdown {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  --color: var(--ion-color-primary);
  color: var(--ion-color-primary);
  text-align: left;
  font-size: 0.7rem;
  font-weight: 600;
}

.selection_dropdown::part(text),
.selection_dropdown::part(icon) {
  color: var(--ion-color-primary);
}

.selection_dropdown::part(text) {
  text-align: left;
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
  text-align: left;
  text-transform: none;
}

.button_other::part(native) {
  justify-content: flex-start;
  min-width: 0;
  white-space: normal;
  line-height: 1.2;
  text-align: left;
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
  min-height: 52px;
  padding: 16px;
  background: var(--app-surface);
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.item-details {
  padding: 0 12px 12px;
  border: 0;
  background: transparent;
}

.fuel-vehicle-card {
  position: relative;
  display: block;
  margin: 0 0 10px;
  padding: 12px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: var(--app-surface);
}

.fuel-vehicle-card:last-child {
  margin-bottom: 0;
}

.fuel-vehicle-card ion-grid {
  padding: 0;
}

.fuel-vehicle-card .text-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
  margin: 0;
  padding-right: 44px;
}

.fuel-vehicle-card .text-item1 {
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.92rem;
}

.fuel-vehicle-card .text-item {
  color: var(--app-text-muted);
  font-size: 0.76rem;
}

.icon-row-container {
  gap: 8px;
  margin-top: 12px;
  padding: 8px;
  border-radius: 12px;
  background: var(--app-surface-muted);
}

.efficiency-metrics {
  flex-wrap: nowrap;
  gap: 4px;
}

.efficiency-metrics > ion-col.icon {
  display: flex;
  flex: 0 0 33.333%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 33.333%;
  max-width: 33.333%;
  gap: 4px;
  box-sizing: border-box;
  padding: 6px 2px;
  text-align: center;
}

.efficiency-metrics .icon-img {
  width: 22px;
  height: 22px;
}

.efficiency-metrics .icon-text-container {
  flex-wrap: nowrap;
  justify-content: center;
  gap: 2px;
  white-space: nowrap;
}

.efficiency-metrics .image_text {
  font-size: 0.68rem;
  white-space: nowrap;
}

.efficiency-metrics .unit {
  font-size: 0.6rem;
}

.icon-row-container ion-col.icon {
  min-width: 0;
  gap: 7px;
  padding: 6px 4px;
  border-radius: 9px;
}

.fill-drop-metrics {
  flex-wrap: nowrap;
  gap: 8px;
}

.fill-drop-metrics > ion-col.metric-card {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  gap: 8px;
  min-width: 0;
  width: auto;
  max-width: none;
  padding: 9px;
  border: 1px solid var(--app-border);
  border-radius: 11px;
  background: var(--app-surface);
}

.fill-drop-metrics .icon-img {
  flex: 0 0 26px;
}

.fill-drop-metrics .metric-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
}

.metric-label {
  color: var(--app-text-muted);
  font-size: 0.65rem;
  font-weight: 600;
  line-height: 1.2;
}

.icon-img {
  width: 26px;
  height: 26px;
  object-fit: contain;
}

.icon-text-container {
  min-width: 0;
  flex-wrap: wrap;
  gap: 2px 4px;
  align-items: baseline;
}

.image_text {
  margin: 0;
  color: var(--ion-text-color);
  font-size: 0.78rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.unit {
  color: var(--app-text-muted);
  font-size: 0.68rem;
  font-weight: 500;
}

.fuel-vehicle-card .fuel-details-button {
  position: absolute;
  top: 5px;
  right: 4px;
  width: 38px;
  height: 38px;
  margin: 0;
  --border-radius: 12px;
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.17);
  --color: var(--ion-color-primary);
  --padding-start: 0;
  --padding-end: 0;
}

.fuel-details-button ion-icon {
  font-size: 20px;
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
  font-family: 'Manrope', sans-serif;
  font-size: 1.25rem;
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

  .fuel-vehicle-card {
    padding: 10px 8px;
  }

  .fill-drop-metrics {
    gap: 5px;
  }

  .fill-drop-metrics > ion-col.metric-card {
    gap: 5px;
    padding: 7px 5px;
  }

  .fill-drop-metrics .icon-img {
    width: 22px;
    height: 22px;
    flex-basis: 22px;
  }

  .metric-label {
    font-size: 0.6rem;
  }

  .button_other {
    font-size: 0.68rem;
  }
}


</style>
