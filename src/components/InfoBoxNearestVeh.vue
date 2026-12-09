<template>
  <div v-if="showInfoBox" class="info-box">
    <div class="sheet-handle" aria-hidden="true"></div>
    <button
      type="button"
      class="close-button"
      aria-label="Close nearest vehicle information"
      @click="closeBox"
    >
      <ion-icon :icon="closeOutline" aria-hidden="true"></ion-icon>
    </button>
    <!-- Container for tooltips -->
    <ion-row>
      <ion-col size="12">
        <ion-row>
          <ion-col size="12" class="vehicle-info">
            <div class="vehicle-id">
              <img src="\car_distance_panel.png" alt="Vehicle Icon" class="icon" />
              <span class="vehicle-number">{{ displayVehicleNumber }}</span>
              <span class="driver-info">{{ vehicleData.driverName || "Driver not available" }}</span>
            </div>
          </ion-col>

          <ion-col size="12">
            <img src="\location_distance_panel.png" alt="Location Icon" class="icon" />
            <span class="location">{{ vehicleData.land_add || "Location not available" }}</span>
          </ion-col>
        </ion-row>

        <ion-row class="distance-time">
          <ion-col size="12">
            <span>{{ vehicleData.travelTime }} </span>
          </ion-col>
        </ion-row>
      </ion-col>
    </ion-row>
  </div>
</template>
  
  <script lang="ts">
  import { defineComponent, PropType, computed,ref } from 'vue';
  import {  IonRow,IonCol,IonIcon} from '@ionic/vue';
  import { closeOutline } from 'ionicons/icons';
  import { formatDateTime, formatRegistrationNumber } from '@/utils/formatters';

  export default defineComponent({
    components:{IonRow,IonCol,IonIcon},
    emits: ['closeInfoBox'],
    props: {
      vehicleData: {
        type: Object as PropType<any>, // You can replace `any` with a more specific type
        required: true,
      },
    },
    setup(props) {

      const showInfoBox = ref(true); // State to control visibility of the info box

      const formattedDate = computed(() => formatDateTime(props.vehicleData.rec_dt));

      const displayVehicleNumber = computed(() =>
        formatRegistrationNumber(props.vehicleData.vehname || props.vehicleData.veh_no || props.vehicleData.vehNo || '')
      );
  
      return {
        formattedDate,
        displayVehicleNumber,
        showInfoBox,
        closeOutline,

      };
    },

    methods: {
    closeBox() {
      // Logic to close the info box
     // console.log('Closing info box');
      this.showInfoBox = false;
      this.$emit('closeInfoBox'); // Emit event to parent (map.vue)

    }
  }
  });
  </script>
  
  <style scoped>
  .info-box {
    position: fixed;
    left: 0;
    right: 0;
    top: 0;
    z-index: 10;
    width: 100%;
    padding: calc(8px + env(safe-area-inset-top)) 16px 14px;
    box-sizing: border-box;
    background-color: #FDC629;
    border-radius: 0 0 var(--app-radius-24) var(--app-radius-24);
    box-shadow: 0 8px 24px rgba(20, 54, 38, 0.2);
  }

  .sheet-handle {
    width: 36px;
    height: 4px;
    margin: 0 auto 10px;
    border-radius: 999px;
    background: rgba(77, 77, 77, 0.24);
  }
  
  .tooltips-container {
    margin-top: 5px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
  }
  
  .vehicle-info {
    display: flex;
    align-items: center;
    min-width: 0;
    padding-right: 44px;
  }
  
  .vehicle-id {
    display: flex;
    align-items: center;
    min-width: 0;
    font-size: 16px;
    color: #4d4d4d;
  }
  
  .icon {
    width: 20px;
    height: 20px;
    margin-right: 8px;
  }
  
  .vehicle-number {
    font-weight: bold;
    margin-left: 5px;
  }
  
  .driver-info
    {
      margin-left: 20px;
    margin-right: 5px;
    font-size: 14px;
    color: #4d4d4d;
    font-weight: bold;

  }

  .location {
    margin-left:5px;
    margin-right: 5px;
    font-size: 14px;
    color: #4d4d4d;
    align-items: center;
    align-content: center;
    font-weight: bold;

  }
  
  .distance-time {
    font-size: 16px;
    font-weight: bold;
    margin-left: 35px;
    color: #4d4d4d;
  }
  
  .close-button {
    position: absolute;
    top: calc(18px + env(safe-area-inset-top));
    right: 12px;
    z-index: 20;
    display: grid;
    width: 34px;
    height: 34px;
    padding: 0;
    place-items: center;
    border: 1px solid rgba(77, 77, 77, 0.16);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.86);
    color: #4d4d4d;
    box-shadow: 0 1px 4px rgba(20, 54, 38, 0.16);
    cursor: pointer;
  }

  .close-button:active {
    background: #ffffff;
  }

  .close-button ion-icon {
    font-size: 22px;
  }
  
  .call-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 5px;
  }
  
  ion-icon {
    font-size: 24px;
  }
  </style>
  