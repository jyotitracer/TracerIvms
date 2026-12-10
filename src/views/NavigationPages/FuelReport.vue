<!-- This Page is menu Fuel Report Page. -->

<template>
    
<ion-content fullscreen class="safe-bottom report-content">
      <div class="page-heading">
        <p>Track fuel efficiency, fill-ups, and drops</p>
      </div>
      <div class="filter-panel">
      <div class="filter-panel-title">Report filters</div>
      <div class="report-filter-grid">
        <ion-button class="button_other" fill="outline" aria-label="Report type" @click="openReportTypeSheet">
          <span class="button-label">{{ selectedReportTypeLabel }}</span>
          <ion-icon name="chevron-down" class="button-icon" aria-hidden="true"></ion-icon>
        </ion-button>
        <ion-button class="button_other" fill="outline" @click="navigationPage('2')">
          <span class="button-label">{{ selectDateLabel }}</span>
          <ion-icon name="calendar-outline" class="button-icon" aria-hidden="true"></ion-icon>
        </ion-button>
        <ion-button class="button_other" fill="outline" @click="navigationPage('3')">
          <span class="button-label">{{ selectGroupLabel }}</span>
          <ion-icon name="chevron-down" class="button-icon" aria-hidden="true"></ion-icon>
        </ion-button>
        <ion-button class="button_other" fill="outline" @click="navigationPage('4')">
          <span class="button-label">{{ selectVehicleLabel }}</span>
          <ion-icon name="chevron-down" class="button-icon" aria-hidden="true"></ion-icon>
        </ion-button>
        <ion-button class="button_submit" @click="handleSubmit">Submit</ion-button>
      </div>
      </div>
      <!-- Conditionally render rows based on the selected option -->
      <ion-grid v-if="showEfficiencyReport" class="report-results">
  <!-- Efficiency Report -->
          <AppCard v-for="(group, groupIndex) in items" :key="groupIndex" variant="content" class="group">
            <div class="group-header">{{ group.group }}</div>
            <div class="item-details">
              <ul>
                <li v-for="(vehicle, detailIndex) in group.details" :key="detailIndex" class="detail-row">
                  <AppCard variant="content" class="detail-row fuel-vehicle-card">
                  <ion-grid>
                    <ion-row>
                      <ion-col>
                        <div class="text-rows">
                          <div class="text-row">
                            <span class="text-item1">{{ formatRegistrationNumber(vehicle.vehNo) }}</span>
                            <span class="text-item">({{ vehicle.drvName }})</span>
                          </div>
                          <ion-row class="metric-header-row" aria-hidden="true">
                            <ion-col size="4" class="metric-header">Distance</ion-col>
                            <ion-col size="4" class="metric-header">Fuel used</ion-col>
                            <ion-col size="4" class="metric-header">Efficiency</ion-col>
                          </ion-row>
                          <ion-row class="icon-row-container efficiency-metrics">
                            <ion-col size="4" class="icon">
                              <img src="/ic_fuel_distance.png" alt="Distance icon" class="icon-img" />
                              <div class="icon-text-container">
                                <span class="image_text">{{ formatDistance(vehicle.distance) }}</span>
                              </div>
                            </ion-col>
                            <ion-col size="4" class="icon">
                              <img src="/ic_fuel_fuel.png" alt="Fuel icon" class="icon-img" />
                              <div class="icon-text-container">
                                <span class="image_text">{{ formatFuel(vehicle.fuelUsed) }}</span>
                              </div>
                            </ion-col>
                            <ion-col size="4" class="icon">
                              <img src="/ic_mileage.png" alt="Efficiency icon" class="icon-img" />
                              <div class="icon-text-container">
                                <span class="image_text">{{ formatEfficiency(vehicle.efficiency) }}</span>
                              </div>
                            </ion-col>
                          </ion-row>
                        </div>
                      </ion-col>
                    </ion-row>
                  </ion-grid>
                  </AppCard>
                  <ion-item-divider v-if="detailIndex < group.details.length - 1" class="custom-divider"></ion-item-divider>
                </li>
              </ul>
            </div>
          </AppCard>
        </ion-grid>
      <ion-grid v-if="showFillDropReport" class="report-results">
            <!-- Fill Drop Report -->
            <AppCard v-for="(group, groupIndex) in items" :key="groupIndex" variant="content" class="group">
              <div class="group-header">{{ group.group }}</div>
              <div class="item-details">
                <ul>
                  <li v-for="(vehicle, detailIndex) in group.details" :key="detailIndex" class="detail-row">
                    <AppCard variant="content" class="detail-row fuel-vehicle-card">
                    <ion-grid>
                      <ion-row>
                        <ion-col>
                          <div class="text-rows">
                            <div class="text-row">
                              <span class="text-item1">{{ formatRegistrationNumber(vehicle.vehNo) }}</span>
                            <span class="text-item">({{ vehicle.drvName }})</span>
                            </div>
                            <div>
                              <ion-row class="metric-header-row fill-drop-header" aria-hidden="true">
                                <ion-col size="6" class="metric-header" v-if="vehicle.fuelLevel !== 0">Fuel filled</ion-col>
                                <ion-col size="6" class="metric-header" v-if="vehicle.drop !== 0">Fuel dropped</ion-col>
                              </ion-row>
                              <ion-row class="icon-row-container efficiency-metrics fill-drop-metrics">
                                <ion-col size="6" class="icon" v-if="vehicle.fuelLevel !== 0">
                                  <img src="/ic_fuel_fill.png" alt="Fuel fill icon" class="icon-img" />
                                  <div class="icon-text-container">
                                    <span class="image_text">{{ formatFuel(vehicle.fuelLevel) }}</span>
                                  </div>
                                </ion-col>
                                <ion-col size="6" class="icon" v-if="vehicle.drop !== 0">
                                  <img src="/ic_fuel_drop.png" alt="Fuel Drop icon" class="icon-img" />
                                  <div class="icon-text-container">
                                    <span class="image_text">{{ formatFuel(vehicle.drop) }}</span>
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
                          :aria-label="`View fuel details for ${formatRegistrationNumber(vehicle.vehNo)}`"
                          @click="callnextPage(vehicle.vehId)"
                        >
                          <ion-icon :icon="arrowForwardOutline" aria-hidden="true"></ion-icon>
                        </ion-button>

                      </ion-row>
                    </ion-grid>
                    </AppCard>
                    <ion-item-divider v-if="detailIndex < group.details.length - 1" class="custom-divider"></ion-item-divider>
                  </li>
                </ul>
              </div>
            </AppCard>
          
      </ion-grid>
      <AppEmptyState
        v-if="!items.length"
        icon="speedometer-outline"
        :title="showEfficiencyReport || showFillDropReport ? 'No data for this period' : 'No fuel results yet'"
        :description="showEfficiencyReport || showFillDropReport
          ? 'Vehicles without positive distance or fuel telemetry are excluded from these results.'
          : 'Choose a report type and filters, then submit to view fuel data.'"
      />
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
  IonGrid,
  IonCol,
  IonRow,
  IonIcon,
  loadingController,
  actionSheetController,
  onIonViewWillEnter,
  useBackButton
} from '@ionic/vue';
import { addIcons } from 'ionicons';
import { arrowForwardOutline, calendarOutline, close } from 'ionicons/icons';
import router from '@/router/index';
import { reportFiltersRevision } from '@/services/reportFilterSync';
import { computed, onMounted, ref,watch } from 'vue';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
import { fetchData } from "@/services/ApiService";
import { Network } from '@capacitor/network';
import { showToast,showToastMessage } from '@/services/toast';
import { formatDate as formatDisplayDate, formatRegistrationNumber } from '@/utils/formatters';
import {  selectedPage } from '@/services/userstate'; // Import the global state
import { formatDistance, formatEfficiency, formatFuel, hasEfficiencyActivity } from '@/common/fuelReport';
import AppCard from '@/components/AppCard.vue';
import AppEmptyState from '@/components/AppEmptyState.vue';

addIcons({ close, 'calendar-outline': calendarOutline });

export default {
  name: 'FuelReport',
  components: {
    AppCard,
    AppEmptyState,
    IonButton,
    IonItemDivider,
    IonPage,
    IonHeader,
    IonContent,
    IonToolbar,
    IonGrid,
    IonCol,
    IonRow,
    IonIcon,
    loadingController
  },
  setup() {
    let isFirstTimeDataCall = true;   const selectedOption = ref('point1');

    const selectedReportTypeLabel = computed(() =>
      selectedOption.value === 'point2' ? 'Fill Drop Report' : 'Efficiency Report'
    );

    const openReportTypeSheet = async () => {
      const sheet = await actionSheetController.create({
        header: 'Report type',
        buttons: [
          {
            text: 'Efficiency Report',
            handler: () => { selectedOption.value = 'point1'; },
          },
          {
            text: 'Fill Drop Report',
            handler: () => { selectedOption.value = 'point2'; },
          },
          { text: 'Cancel', role: 'cancel' },
        ],
      });
      await sheet.present();
    };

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
  let loadingPresented = false;
  let params = ref('');
  let response = ref('');

  loadingController.create({
    message: "Loading...",
    backdropDismiss: true // Makes the loading controller cancelable

  }).then((createdLoading) => {
    loading = createdLoading;
    if (isFirstTimeDataCall) {
      loadingPresented = true;
      return loading.present();
    }
  }).then(async () => {
    return (await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus)) || [];
  }).then((storedGroups) => {
    const selectedGroups = (storedGroups || []).filter(
      group => group.checked ?? group.status === 1
    );
    const groupIds = selectedGroups.length === storedGroups.length
      ? 'all'
      : (Array.isArray(selectedGroupIds.value) ? selectedGroupIds.value : [selectedGroupIds.value]);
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
        params,
        { showErrorToast: false }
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
        params,
        { showErrorToast: false }
      );
    }
  }).then(async (responseFromFetch) => {
    response = responseFromFetch;
    const responsejson = response?.data || {};

    if (response.status === 200) {
      items.value = [];

      const items1 = [];
      const arrData = responsejson?.arr_data;
      // A successful response can still have no rows (for example when the
      // selected vehicle had no fill/drop events). Treat that as an empty
      // report instead of letting Object.keys(null) throw.
      const keys = arrData && typeof arrData === 'object' ? Object.keys(arrData) : [];

      if (selectedOption.value === 'point1') {
        showEfficiencyReport.value = true;
        showFillDropReport.value = false;

        keys.forEach(key => {
          const groupData = Array.isArray(arrData[key]) ? arrData[key] : [];
          const details = groupData
            .filter(vehicle => vehicle && hasEfficiencyActivity(vehicle.dist, vehicle.consm))
            .map(vehicle => ({
              srNo: vehicle.sr_no,
              vehNo: vehicle.veh_no,
              vehID: vehicle.veh_ID,
              drvName: vehicle.drv_name !== '' ? vehicle.drv_name : 'No driver assigned',
              vehId: vehicle.veh_id,
              vehType: vehicle.veh_type,
              fuelUsed: vehicle.consm,
              drop: parseFloat(vehicle.drp),
              distance: vehicle.dist,
              efficiency: vehicle.effi
            }));

          if (details.length > 0) {
            items1.push({
              group: key,
              dist_unit: responsejson.dist_unit,
              fuel_unit: responsejson.fuel_unit,
              effi_unit: responsejson.effi_unit,
              details
            });
          }
        });

      } else if (selectedOption.value === 'point2') {
        showEfficiencyReport.value = false;
        showFillDropReport.value = true;

        keys.forEach(key => {
          const groupData = Array.isArray(arrData[key]) ? arrData[key] : [];
          if (groupData.length === 0) return;
          const groupItem = {
            group: key,
            fuel_unit: responsejson.fuel_unit,
            details: groupData.filter(Boolean).map(vehicle => ({
              srNo: vehicle.sr_no,
              vehNo: vehicle.veh_no,
              vehID: vehicle.veh_ID,
              drvName: vehicle.drv_name !== '' ? vehicle.drv_name : 'No driver assigned',
              vehId: vehicle.veh_id,
              vehType: vehicle.veh_type,
              fuelLevel: parseFloat(vehicle.fl),
              drop: parseFloat(vehicle.drp)
            }))
          };
          items1.push(groupItem);
        });


      }

      items.value = items1;
      if (items1.length > 0) {
        await storage.set('fuelReport', items1);
        console.log("saved fuel report");
        saveReportStateToLocalStorage();
      } else {
        // Nothing matched the filters: keep the empty state, not an error.
        await storage.remove('fuelReport');
      }

    } else if (response.status === 204) {
      // ApiService already surfaced "No data available." for this response.
      items.value = [];
      showEfficiencyReport.value = false;
      showFillDropReport.value = false;
      await storage.remove('fuelReport');
    } else if (response.status === 401) {
      await showToastMessage(responsejson?.message || 'Your session has expired. Please sign in again.', 'danger');
    } else {
      console.error('Fuel report API error:', response.status, responsejson);
      await showToastMessage('Unable to load the fuel report. Please try again.', 'danger');
    }
  }).catch(async (error) => {
    const statusCode = error?.statusCode ?? error?.response?.status;
    console.error(
      'Fuel report request failed:',
      statusCode ?? 'no status',
      error?.response?.data || error?.message || error
    );

    if (statusCode) {
      // The server responded, so show its message instead of blaming the
      // connection.
      await showToastMessage(
        error.userMessage || 'Unable to load the fuel report. Please try again.',
        'danger'
      );
    } else {
      // Only blame the connection when the device is actually offline;
      // otherwise a bad payload should not be reported as a network problem.
      const network = await Network.getStatus();
      await showToastMessage(
        network.connected
          ? 'Unable to load the fuel report. Please try again.'
          : 'Unable to load the fuel report. Please check your connection.',
        'danger'
      );
    }
  }).finally(() => {
    if (loadingPresented && loading) {
      loading.dismiss();
      loadingPresented = false;
    }
    // The first report request has finished; later requests stay silent.
    isFirstTimeDataCall = false;
  });
};

    // Builds the text shown on a filter button from the selected names:
    // a single selection shows its name, a full selection shows "All ...",
    // and a partial multi-selection shows the first name plus the remainder.
    const buildSelectionLabel = (selectedNames, totalCount, allLabel, emptyLabel = allLabel) => {
      if (!selectedNames.length) return emptyLabel;
      if (totalCount > 0 && selectedNames.length >= totalCount) return allLabel;
      if (selectedNames.length === 1) return selectedNames[0];
      return `${selectedNames[0]} +${selectedNames.length - 1}`;
    };

    const checkStorageAndSetLabels = async () => {
      const storedGroups = (await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus)) || [];
      const savedFromDate = await storage.get('savedFuelReportFromDate');
      const savedToDate = await storage.get('savedFuelReportToDate');
      const selectedVehicle = await storage.get('selectedFuelVehicle');

      if (storedGroups.length > 0) {
        const selectedGroups = storedGroups.filter(
          group => group.checked ?? group.status === 1
        );
        selectedGroupIds.value = selectedGroups.map(group => group.groupId);
        selectGroupLabel.value = buildSelectionLabel(
          selectedGroups.map(group => group.group),
          storedGroups.length,
          'All Groups',
          'Select Group'
        );
      } else {
        // No saved group filter yet: the report defaults to all groups.
        selectedGroupIds.value = 'all';
        selectGroupLabel.value = 'All Groups';
      }

      if (selectedVehicle) {
        // Older selector screens double-encode the value, so accept both a
        // JSON string and an already-parsed object.
        const vehicle = typeof selectedVehicle === 'string'
          ? JSON.parse(selectedVehicle)
          : selectedVehicle;
        selectedVehicleId.value = vehicle?.vehicleId ?? 'all';
        selectVehicleLabel.value = vehicle?.vehicleName
          ? formatRegistrationNumber(vehicle.vehicleName)
          : 'All Vehicles';
      }else{
        selectVehicleLabel.value='All Vehicles';
        selectedVehicleId.value='all';

      }

      if (savedFromDate && savedToDate) {
        const formatDate = (dateStr) => formatDisplayDate(dateStr);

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

        selectDateLabel.value = formattedFromDate === formattedToDate
          ? formattedFromDate
          : `${formattedFromDate} to ${formattedToDate}`;
      }
      else{
        
        // Use the current date if savedFromDate and savedToDate are not available
          const now = new Date();
          const formatDate = (dateStr) => formatDisplayDate(dateStr);

          const get_Date_API = (date) => {
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}-${month}-${year}`;
          };

          FromDateAPI = get_Date_API(now);
          ToDateAPI = get_Date_API(now);

          selectDateLabel.value = formatDate(now);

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

    // Cached report data is already on screen, so API refreshes should not
    // bring back the blocking spinner.
    isFirstTimeDataCall=false;
  }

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

        // The period/group/vehicle selector screens open on top of this cached
        // page, so onMounted does not run again when the user comes back.
        // Re-read the saved filters so the request uses the latest selection.
        await checkStorageAndSetLabels();

        if (selectedGroupIds.value.length === 0) {

          alertMessage.value = 'Please select at least one group';
          showAlert.value = true;
          showToastMessage(alertMessage.value, 'danger');
          console.log(alertMessage.value);
          return;
        }else
        if (!selectedVehicleId.value) {

        
          alertMessage.value = 'Please select a vehicle';
          showAlert.value = true;
                    showToastMessage(alertMessage.value, 'danger');

          console.log(alertMessage.value);

          return;
        }else
        if (!FromDateAPI || !ToDateAPI) {

          alertMessage.value = 'Please select a period';
          showAlert.value = true;
          console.log(alertMessage.value);
          showToastMessage(alertMessage.value, 'danger');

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

      // This page can be recreated when returning from a top-level selector
      // route, so restore the saved report type and cached results on mount.
      const savedOption = await storage.get('selectedFuelReportOption');
      if (savedOption) {
        selectedOption.value = savedOption;
      }
      await loadReportStateFromLocalStorage();
    });

    // Runs on every entry, including when the user returns from the period,
    // group or vehicle selector screens (this page stays cached in the router
    // outlet while those screens are open, so onMounted does not fire again).
    onIonViewWillEnter(async () => {
      const savedOption = await storage.get('selectedFuelReportOption');
      if (savedOption) {
        selectedOption.value = savedOption;
      }

      await checkStorageAndSetLabels();
      await loadReportStateFromLocalStorage();
    });

    // The report lives inside a cached menu page, so returning from a selector
    // can happen without onMounted firing. Refresh the filter labels whenever
    // this route becomes active again.
    watch(
      () => router.currentRoute.value.path,
      async (path) => {
        if (path === '/fuelreport') {
          await checkStorageAndSetLabels();
        }
      },
      { immediate: true }
    );

    // Selector screens are separate top-level routes, so this page can be
    // recreated instead of re-entered. React to the shared selection change
    // signal as well: it fires as soon as a selector saves a choice and also
    // refreshes the labels on the very first mount.
    watch(
      reportFiltersRevision,
      async () => {
        await checkStorageAndSetLabels();
      },
      { immediate: true }
    );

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
      selectedReportTypeLabel,
      openReportTypeSheet,
      showEfficiencyReport,
      showFillDropReport,
      items,
      fuelValue,droppingValue,
      formatDistance,
      formatFuel,
      formatEfficiency,
      formatRegistrationNumber
    };
  }
};
</script>

<style scoped>
/* Your custom styles */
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
  border: 1px solid var(--app-border);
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
  height: auto;
  width: auto;
  max-height: 24px;
  object-fit: contain;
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
  height: 46px;
  --height: 46px;
  margin: 0;
  padding: 0;
  --padding-start: 8px;
  --padding-end: 8px;
  --padding-top: 4px;
  --padding-bottom: 4px;
  --background: var(--app-surface-muted);
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-color: var(--app-border);
  --border-radius: var(--app-radius-12);
  --border-width: 1px;
  --color: var(--ion-color-primary);
  color: var(--ion-color-primary);
  font-size: 0.72rem;
  font-weight: 600;
  text-align: center;
  text-transform: none;
}

.button_other::part(native) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
  white-space: normal;
  line-height: 1.2;
}

.button_other .button-label {
  flex: 1 1 auto;
  min-width: 0;
  text-align: center;
  overflow-wrap: anywhere;
}

.button_other .button-icon {
  flex: 0 0 auto;
  color: var(--ion-color-primary);
  font-size: 15px;
  opacity: 0.75;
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
  --border-radius: var(--app-radius-pill);
  --box-shadow: none;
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
  width: 100%;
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
  width: auto;
  margin: 0 0 10px;
  padding: 10px;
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
  margin-top: 8px;
  padding: 5px;
  border-radius: var(--app-radius-12);
  background: var(--app-surface-muted);
}

.metric-header-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 2px;
  width: 100%;
  margin-top: 10px;
}

.metric-header-row > ion-col {
  flex: 0 0 33.333%;
  width: 33.333%;
  max-width: 33.333%;
  padding: 0 2px;
  color: var(--app-text-muted);
  font-size: 0.65rem;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
}

.fill-drop-header > ion-col {
  flex: 0 0 50%;
  width: 50%;
  max-width: 50%;
}

.efficiency-metrics {
  flex-wrap: nowrap;
  gap: 2px;
}

.efficiency-metrics > ion-col.icon {
  display: flex;
  flex: 0 0 33.333%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 33.333%;
  max-width: 33.333%;
  gap: 3px;
  box-sizing: border-box;
  padding: 4px 2px;
  text-align: center;
}

.efficiency-metrics .icon-img {
  height: auto;
  width: auto;
  max-height: 24px;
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
  gap: 3px;
  padding: 4px 2px;
  border-radius: var(--app-radius-12);
}

.fill-drop-metrics {
  flex-wrap: nowrap;
  gap: 2px;
}

.fill-drop-metrics > ion-col.icon {
  flex: 0 0 50%;
  width: 50%;
  max-width: 50%;
}

.icon-img {
  height: auto;
  width: auto;
  max-height: 24px;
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
  --border-radius: var(--app-radius-12);
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.17);
  --color: var(--ion-color-primary);
  --padding-start: 0;
  --padding-end: 0;
}

.fuel-details-button ion-icon {
  font-size: 20px;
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
    gap: 2px;
  }

  .fill-drop-metrics .icon-img {
    height: auto;
    width: auto;
    max-height: 24px;
  }

  .button_other {
    font-size: 0.68rem;
  }
}


</style>
