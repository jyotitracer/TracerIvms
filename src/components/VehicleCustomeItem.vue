<template>
  <ion-item class="vehicle-item" :style="{ '--vehicle-status-color': vehicle.sts_colr }">
    <ion-grid class="custom-grid" >
      
      <!-- First Row: Header with Vehicle Info -->
      <ion-row>
        <ion-col size="12" class="header">
         
          <div class="vehicle-id">
            <button
              type="button"
              class="favorite-star"
              :aria-label="isFavorite ? 'Remove from favourites' : 'Add to favourites'"
              @click.stop="$emit('favorite', vehicle)"
            >
              <img
                :src="isFavorite ? '/ic_star_enable.png' : '/ic_star_disable.png'"
                alt=""
                aria-hidden="true"
                class="icon-img-star"
              />
            </button>
            
            <div class="vehicle-details">
              <div class="vehicle-title-row">
                <div class="vehicle-number">{{ displayVehicleNo }}</div>
                <div class="driver-name">
                  <img :src="driverIconSrc" alt="driver icon" class="icon-img-people" />
                  <span>{{ vehicle.drv_name ? vehicle.drv_name : 'Driver not available' }}</span>
                </div>
              </div>
              <div class="status-item">
                <div class="dot_color" :style="{ background: vehicle.sts_colr }"></div>
                <div class="label" :style="{ color: vehicle.sts_colr }">
                  {{ vehicleStatusLabel }}
                </div>
              </div>
            </div>
          </div>

        </ion-col>
      </ion-row>
      
      <!-- Second Row: Location -->
      <ion-row>
        <ion-col size="12" class="location">
          <!-- <img :src="getLocation" alt="location icon" class="icon-img" /> -->
            <ion-icon :icon="locationSharp" style="font-size: 24px; min-width: 24px; flex-shrink: 0; color: var(--app-status-moving); margin-right: 8px;"></ion-icon>

          <span>{{ vehicle.loc_str }}</span>
        </ion-col>
      </ion-row>
      
      <!-- Third Row: Fuel and Status Update -->
      <ion-row
        class="status-icons-row"
        :class="{ 'no-fuel': vehicle.fuel_flag !== 1 }"
      >
        <ion-col class="fuel" v-if="vehicle.fuel_flag === 1">
          <img :src="getFuel" alt="" aria-hidden="true" class="icon-img" />
          <span class="fuel-value">{{ fuelAmount }}</span>
          <span class="fuel-caption">Tank {{ fuelTank }}</span>
        </ion-col>
        <ion-col class="status-update">
          <ion-row class="icons-row">
            <ion-col class="icon" title="Event status">
              <img :src="getEventSrc" alt="" aria-hidden="true" class="icon-img" />
              <span>Event</span>
            </ion-col>
            <ion-col class="icon" title="Battery type">
              <img :src="getBatterySrc" alt="" aria-hidden="true" class="icon-img" />
              <span>{{ getBattery }}</span>
            </ion-col>
            <ion-col class="icon" :title="vehicle.ip1_obj?.ip_name || 'Input 1'">
              <img :src="getInput1" alt="" aria-hidden="true" class="icon-img" />
              <span>{{ vehicle.ip1_obj?.ip_name || 'Input 1' }}</span>
            </ion-col>
            <ion-col class="icon" :title="vehicle.ip2_obj?.ip_name || 'Input 2'">
              <img :src="getInput2" alt="" aria-hidden="true" class="icon-img" />
              <span>{{ vehicle.ip2_obj?.ip_name || 'Input 2' }}</span>
            </ion-col>
          </ion-row>
        </ion-col>
      </ion-row>

<ion-row class="btn-row">
  <ion-button class="track-btn" @click="navigateToPage(vehicle,vehicle.veh_id, vehicle.veh_no,groupname)"
>
    Track Details
  </ion-button>
</ion-row>
      <ion-row class="status-row-align">
        <ion-col size="12" class="last-status-update">
          <span>Last Status Update - {{ lastStatusUpdate }}</span>
        </ion-col>
      </ion-row>
    </ion-grid>
  </ion-item>
</template>


<script>
import { defineComponent } from 'vue';
import { IonItem, IonGrid, IonRow, IonCol,IonButton,IonIcon } from '@ionic/vue';
import storage from '@/services/storagefile';
import { ref ,watch} from 'vue';
import { locationSharp } from 'ionicons/icons';
import Constants from '@/common/constants';
import { useRouter } from 'vue-router';
import { formatRegistrationNumber, formatRelativeStatus, getVehicleStatusLabel } from '@/utils/formatters';


export default defineComponent({
  name: 'VehicleItem',
  components: { IonItem, IonGrid, IonRow, IonCol ,IonButton,IonIcon},
  emits: ['favorite'],
  props: {
    vehicle: {
      type: Object,
      required: true
    },
    isFavorite: {
      type: Boolean,
      default: false
    },
    groupname:{
      type : String,
      required:true
    }
  },
  setup(props) {
    const lastStatusUpdate = ref(''); // Reactive ref for storing the update


    const router = useRouter();


        const navigateToPage = async (vehicle,veh_id, veh_no,group) => {
      //console.log("displayData",JSON.stringify(vehicle));
     await storage.set('selectedVeh',JSON.stringify(vehicle));
      await storage.set('SelectGroup',group);

      // router.push({ 
      //   name: 'VehcileMapInfoTripPage', 
      //   params: { vehicleId: veh_id, vehicleName: veh_no,groupname:groupname.value} ,

      // });

      router.push(`/vehtabs/${veh_id}/${veh_no}/${props.groupname}/map`);

    };



    // "Last Status Update" uses the same date/time formatter as the rest of the app.
    const getLastStatusUpdate = async (inputDate) => {
      try {
        const login_data = await storage.get('login_data');
        return formatRelativeStatus(inputDate, login_data?.tz_idfier);
      } catch (error) {
        console.error('Error:', error);
        return 'Error retrieving date';
      }
    };

    // Watch for changes in `vehicle.rec_dt` and update `lastStatusUpdate`
 watch(
  () => props.vehicle,
  async (newVehicle) => {
    if (newVehicle && newVehicle.rec_dt) {
      lastStatusUpdate.value = await getLastStatusUpdate(newVehicle.rec_dt);
    }
  },
  { immediate: true, deep: true }
);
    return {
      lastStatusUpdate,locationSharp,navigateToPage
    };
  },
  computed: {
    vehicleStatusLabel() {
      return getVehicleStatusLabel(this.vehicle);
    },
    displayVehicleNo() {
      return formatRegistrationNumber(this.vehicle.veh_no);
    },
    fuelAmount() {
      const fuelVal = this.vehicle.fuel_obj?.fuel_val ?? 0;
      const fuelPercent = this.vehicle.fuel_obj?.fuel_lvl_percent ?? 0;
      const fuelUnit = this.vehicle.fuel_obj?.fuel_unit || '';
      return `${fuelVal} ${fuelUnit}`.trim() + ` (${fuelPercent}%)`;
    },
    fuelTank() {
      const tank = this.vehicle.fuel_obj?.fuel_tank_vol ?? 0;
      const unit = this.vehicle.fuel_obj?.fuel_unit || '';
      return `${tank} ${unit}`.trim();
    },
    driverIconSrc() {
      return this.vehicle.gpssts === 0 ? '/ic_driver_disabled.png' : (this.vehicle.drv_name ? '/ic_driver.png' : '/ic_driver_disabled.png');
    },
    getBatterySrc() {
      const battSts = this.vehicle.batt_obj?.batt_sts ?? 3;
      return this.vehicle.gpssts === 0
        ? `/ic_batt_${battSts}_disabled.png`
        : `/ic_batt_${battSts}.png`;
    },
    getBattery() {
      return this.getBatterySrc.includes('ic_batt_0') ? 'Ext.Batt' : 'Int.Batt';
    },
    getEventSrc() {
      const eventSts = this.vehicle.event_obj?.event_sts ?? 1;
      return this.vehicle.gpssts === 0 || eventSts === 0 ? '/ic_alarm_disabled.png' : '/ic_alarm.png';
    },
    getLocation() {
      return this.vehicle.gpssts === 0 ? '/ic_gps_disabled.png' : '/ic_gps.png';
    },
    getInput1() {
      const typeId = this.vehicle.ip1_obj?.ip_type_id ?? 1;
      const ipSts = this.vehicle.ip1_obj?.ip_sts ?? 3;
      return this.vehicle.gpssts === 0
        ? `/ic_ip_${typeId}_3.png`
        : `/ic_ip_${typeId}_${ipSts}.png`;
    },
    getInput2() {
      const typeId = this.vehicle.ip2_obj?.ip_type_id ?? 1;
      const ipSts = this.vehicle.ip2_obj?.ip_sts ?? 3;
      return this.vehicle.gpssts === 0
        ? `/ic_ip_${typeId}_3.png`
        : `/ic_ip_${typeId}_${ipSts}.png`;
    },
    getFuel() {
      const fuelLvl = this.vehicle.fuel_obj?.fuel_lvl ?? 0;
      const fueldata= this.vehicle.gpssts === 0
        ? `/ic_fuel_${fuelLvl}_disabled.png`
        : `/ic_fuel_${fuelLvl}.png`;
        console.log("gpsstus - fuelvalue:",this.vehicle.gpssts+" - "+fueldata);
        return fueldata;
    },
    fuelDisplay() {
      const {
        fuel_val = 0,
        fuel_lvl_percent = 0,
        fuel_tank_vol = 0,
        fuel_unit = '',
      } = this.vehicle.fuel_obj || {};
      return `${fuel_val} (${fuel_lvl_percent}%) / ${fuel_tank_vol} ${fuel_unit}`;
    },
  },
  methods: {
  },
  
});
</script>


<style scoped>


.vehicle-item {
  position: relative;
  position: relative;
  --padding-start: 5px;
  --inner-padding-end: 5px;
  --background: transparent;
  --border-color: transparent;
  --border-width: 0;
  --inner-border-width: 0;
  --border-style: none;
}

.vehicle-item::part(native) {
  border: 0;
  box-shadow: none;
}

.vehicle-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--vehicle-status-color, var(--ion-color-primary));
  pointer-events: none;
}

.header {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 5px;
  align-items: flex-start;
}

.vehicle-id {
  display: flex;
  align-items: center;
  width: 100%;
  font-size: 16px;
  color: gray;
}

.favorite-star {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  margin: -14px 0 -14px -14px;
  padding: 0;
  place-items: center;
  border: 0;
  background: transparent;
}

.favorite-star:active {
  border-radius: 50%;
  background: rgba(var(--ion-color-primary-rgb), 0.08);
}

.vehicle-id .icon-img-star {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.vehicle-details {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  width: 100%;
}

.vehicle-number {
  font-weight: bold;
  font-size: 18px;
  color: var(--ion-text-color);
  white-space: nowrap;
  letter-spacing: 0.01em;
}

.vehicle-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.driver-name {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 0;
  color: var(--app-text-muted, #68756f);
  font-size: 11px;
  font-weight: 500;
  text-align: right;
  min-width: 0;
  flex: 0 1 55%;
  max-width: 55%;
}

.driver-name span {
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}

.driver-name .icon-img-people {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
  object-fit: contain;
}

.driver-status {
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  text-align: right;
  flex: 1;
  font-size: 14px;
  font-weight: bold;
  color: gray;
}

.driver-status .icon-img-people {
  margin-right: 5px;
  height: 30px;
  margin-left: 20px;
}

.label {
  font-size: 12px;
}

.location {
  display: flex;
  align-items: center;
  color: #313131;
  font-size: 14px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px; /* space between dot and text */
}

.dot_color {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}


/* .location .icon-img {
  margin-right: 10px;
  height: 30px;
} */

.location .icon-img{
    height: 30px;
    width: 30px;
    color: var(--ion-color-primary);

}
/* One shared surface for the fuel value and all status icons/values.
   A single gap variable keeps fuel->event and event->battery evenly spaced. */
.status-icons-row {
  --vehicle-icon-gap: 4px;
  display: flex;
  align-items: center;
  gap: var(--vehicle-icon-gap);
  width: fit-content;
  padding: 6px 12px;
  margin-left: 12px;
  background: rgba(var(--ion-color-primary-rgb), 0.045);
  border-radius: var(--app-radius-12);
}

/* Without fuel, the same content-sized surface sits on the right. */
.status-icons-row.no-fuel {
  margin-left: auto;
  margin-right: 12px;
  justify-content: flex-end;
}

.status-icons-row.no-fuel .icons-row {
  justify-content: flex-end;
}

.status-icons-row.no-fuel .icon {
  flex: 0 0 auto;
  width: auto;
  max-width: none;
}

.fuel {
  display: flex;
  flex: 0 0 auto;
  width: auto;
  padding: 0 2px;
  align-items: center;
  justify-content: center;
  color: var(--app-text-muted, #68756f);
  flex-direction: column;
  font-size: 10px;
  font-weight: 500;
  gap: 2px;
}

.fuel .icon-img {
  /* Keep the full fuel artwork (pump + level dots); only cap its height
     to match the 24px battery/event/input icons. Width stays auto. */
  width: auto;
  height: 24px;
  max-height: 24px;
  object-fit: contain;
  flex-shrink: 0;
}

.fuel-label {
  color: var(--app-text-muted, #66736b);
  font-size: 10px;
  font-weight: 500;
}

.fuel-value {
  color: var(--ion-text-color);
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.fuel-caption {
  color: var(--app-text-muted, #68756f);
  font-size: 9px;
  font-weight: 500;
  white-space: nowrap;
}

.icon .icon-img {
  width: 24px;
  height: 24px;
  max-height: 24px;
  object-fit: contain;
}

.fuel span,
.icon span {
  font-size: 10px;
  font-weight: 500;
  text-align: center;
}

.status-update {
  flex: 0 0 auto;
  width: auto;
  padding: 0;
  text-align: left;
  color: gray;
}

.last-status-update {
  display: flex;
  justify-content: flex-start;
  margin-top: 0;
  color: var(--app-text-muted, #68756f);
  font-size: 11px;
  font-style: normal;
  font-weight: 500;
  opacity: 0.9;
}

.last-status-update span {
  padding: 3px 0;
}
.status-row-align {
  align-items: center; /* vertical center */
}

.btn-row {
  display: flex;
  justify-content: flex-end; /* 🔥 push button to right */
}


.icons-row {
  display: flex;
  align-items: center;
  gap: var(--vehicle-icon-gap);
  margin-top: 0;
  padding: 0;
  font-size: 10px;
}

.icon {
  display: flex;
  flex: 0 0 auto;
  width: auto;
  min-width: 28px;
  padding: 0;
  flex-direction: column;
  align-items: center;
  font-size: 10px;
  color: var(--app-text-muted, #68756f);
  font-weight: 500;
}

.custom-grid {
  padding-left: 0;
  padding-right: 0;
  margin: 0;
}
.track-btn {
  width: auto;
  min-height: 30px;
  margin: 12px 0 0 0;
  padding: 0;
  --padding-start: 10px;
  --padding-end: 10px;
  --background: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --border-radius: var(--app-radius-12);
  --color: var(--ion-color-primary-contrast);
  --box-shadow: none;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: none;
}

</style>
