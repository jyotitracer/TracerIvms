<template>
  <ion-item class="vehicle-item" :style="{ '--vehicle-status-color': vehicle.vehColor }">
    <ion-grid class="custom-grid">
      
      <!-- First Row: Header with Vehicle Info -->
      <ion-row>
        <ion-col size="12" class="header">
          <div class="vehicle-id">
           
           <div class="vehicle-details">
              <div class="vehicle-heading">
                <div class="vehicle-number">{{ displayVehicleNo }}</div>
                <div class="vehicle-status" :style="{ color: vehicle.vehColor, borderColor: vehicle.vehColor }">
                  <ion-icon :icon="statusIcon" aria-hidden="true" />
                  <span>{{ normalizeStatusLabel(vehicle.vehstatus) }}</span>
                </div>
              </div>
            </div>
          </div>
         
        </ion-col>
      </ion-row>
      
      <!-- Second Row: Location -->
      <ion-row>
        <ion-col size="12" class="location">
          <img :src="getLocation" alt="location icon" class="icon-img" />
          <span>{{ vehicle.loc_str }}</span>
        </ion-col>
      </ion-row>
      
     

    

    </ion-grid>
  </ion-item>
</template>

<script>
import { defineComponent } from 'vue';
import { IonItem, IonGrid, IonRow, IonCol, IonIcon } from '@ionic/vue';
import { navigateOutline, pauseCircleOutline, stopCircleOutline, ellipseOutline } from 'ionicons/icons';
import { formatRegistrationNumber, normalizeStatusLabel } from '@/utils/formatters';

export default defineComponent({
  name: 'VehicleItem',
  components: { IonItem, IonGrid, IonRow, IonCol, IonIcon },
  props: {
    vehicle: {
      type: Object,
      required: true
    }
    
  },
 
  computed: {
    normalizeStatusLabel() {
      return normalizeStatusLabel;
    },
    displayVehicleNo() {
      return formatRegistrationNumber(this.vehicle.vehname || this.vehicle.veh_no || '');
    },
    statusIcon() {
      switch (String(this.vehicle.status)) {
        case '1':
          return navigateOutline;
        case '2':
          return pauseCircleOutline;
        case '3':
          return stopCircleOutline;
        default:
          return ellipseOutline;
      }
    },
    // driverIconSrc() {
    //   return this.vehicle.gpssts === 0 ? '/ic_driver_disabled.png' : (this.vehicle.drv_name ? '/ic_driver.png' : '/ic_driver_disabled.png');
    // },
   
  
    getLocation() {
      return this.vehicle.gpssts === 0 ? '/ic_gps_disabled.png' : '/ic_gps.png';
    },
   
    
  }
});
</script>

<style scoped>
.vehicle-item {
  position: relative;
  --background: var(--app-surface);
  --border-color: transparent;
  --inner-border-width: 0;
  --padding-start: 0;
  --inner-padding-end: 0;
  margin: 8px 14px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-16);
  box-shadow: 0 4px 14px rgba(19, 53, 36, 0.06);
  overflow: hidden;
}

.vehicle-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: var(--vehicle-status-color, var(--ion-color-primary));
  z-index: 1;
}

.vehicle-item::part(native) {
  border: 0;
  background: var(--app-surface);
}

.header {
  display: flex;
  justify-content: flex-start;
}

.vehicle-id {
  display: flex;
  align-items: center;
  width: 100%;
  font-size: 16px;
  color: gray;
}

.vehicle-id .icon-img-star {
  margin-right: 5px;
  height: 16px;
}

.vehicle-details {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.vehicle-number {
  font-weight: bold;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1rem;
  line-height: 1.2;
}

.vehicle-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.vehicle-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: 1px solid;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
}

.vehicle-status ion-icon {
  font-size: 14px;
}

.driver-status {
  display: flex;
  align-items: center;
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
  align-items: flex-start;
  gap: 8px;
  color: var(--app-text-muted);
  font-size: 0.8rem;
  line-height: 1.4;
}

.location .icon-img {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  margin: 1px 0 0;
}

.fuel {
  display: flex;
  align-items: center;
  color: gray;
  flex-direction: column;
  font-size: 12px;
}

.status-update {
  text-align: right;
  color: gray;
}

.last-status-update {
  color: gray;
  font-size: 10px;
  font-style: oblique;
  margin-top: 0;
}

.icons-row {
  margin-top: 0;
  font-size: 10px;
}

.icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 10px;
  color: gray;
  font-weight: bold;
}

.custom-grid {
  width: 100%;
  padding: 10px 12px 10px 18px;
  margin: 0;
}
</style>
