<template>
<section class="info-box" aria-label="Vehicle map information">
  <header class="info-header">
    <div class="vehicle-heading">
      <span v-if="vehicleName" class="vehicle-number">{{ vehicleName }}</span>
      <span
        class="status-badge"
        :style="{ '--vehicle-status-color': statusColor }"
      >
        <span class="status-dot"></span>
        {{ vehicleData.veh_sts || 'Status unavailable' }}
      </span>
    </div>
  </header>

  <div class="info-divider"></div>

  <div class="info-row">
    <span class="info-icon location-icon" aria-hidden="true">
      <ion-icon :icon="locationOutline"></ion-icon>
    </span>
    <span class="info-copy location-copy">
      {{ vehicleData.loc_str || 'Location unavailable' }}
    </span>
    </div>

  <div v-if="formattedDate" class="info-row updated-row">
    <span class="info-icon time-icon" aria-hidden="true">
      <ion-icon :icon="timeOutline"></ion-icon>
    </span>
    <span class="info-copy">
      <span class="updated-label">Last updated</span>
      <span class="updated-value">{{ formattedDate }}</span>
    </span>
  </div>
</section>
</template>
  
  <script lang="ts">
  import { defineComponent, PropType, computed } from 'vue';
  import { IonIcon } from '@ionic/vue';
  import { locationOutline, timeOutline } from 'ionicons/icons';

  
  export default defineComponent({
    components: { IonIcon },
    props: {
      vehicleData: {
        type: Object as PropType<any>, // You can replace `any` with a more specific type
        required: true,
      },
    },
    setup(props) {
      const statusColor = computed(() => props.vehicleData.sts_colr || 'var(--ion-color-primary)');
      const vehicleName = computed(() =>
        props.vehicleData.veh_no || props.vehicleData.vehname || props.vehicleData.vehNo || ''
      );

      // Format the rec_dt date to "DD/MM/YYYY hh:mm A"
      const formattedDate = computed(() => {
        if (!props.vehicleData.rec_dt) return ''; // Handle undefined or null rec_dt
  
        const date = new Date(props.vehicleData.rec_dt);
        if (Number.isNaN(date.getTime())) return '';
  
        // Manually format the date as per "DD/MM/YYYY hh:mm AM/PM"
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const year = date.getFullYear();
  
        const hours = date.getHours() % 12 || 12; // Convert 24-hour time to 12-hour time
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = date.getHours() >= 12 ? 'PM' : 'AM';
  
  const finadate=`${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
  console.log("display_recDate",finadate+"\n"+date);
        return finadate;
      });
  
      return {
        statusColor,
        vehicleName,
        locationOutline,
        timeOutline,
        formattedDate,
      };
    },
  });
  </script>
  
  <style scoped>
  .info-box {
    position: absolute;
    top: 20px;
    right: 5px;
    z-index: 10;
    box-sizing: border-box;
    width: 70%;
    padding: 12px;
    border: 1px solid rgba(var(--ion-color-primary-rgb), 0.16);
    border-radius: 15px;
    background: var(--app-surface, #ffffff);
    box-shadow: 0 8px 24px rgba(20, 54, 38, 0.2);
  }

  .info-header {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .vehicle-heading {
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }

  .vehicle-number {
    overflow: hidden;
    color: var(--ion-text-color);
    font-size: 0.9rem;
    font-weight: 750;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-badge {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 5px;
    max-width: 52%;
    padding: 5px 8px;
    overflow: hidden;
    border-radius: 999px;
    background: rgba(var(--ion-color-primary-rgb), 0.08);
    color: var(--vehicle-status-color);
    font-size: 0.68rem;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-dot {
    width: 7px;
    height: 7px;
    flex: 0 0 7px;
    border-radius: 50%;
    background: currentColor;
  }

  .info-divider {
    height: 1px;
    margin: 10px 0 8px;
    background: var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  }

  .info-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    min-width: 0;
  }

  .updated-row {
    align-items: center;
    margin-top: 9px;
    padding-top: 8px;
    border-top: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.09));
  }

  .info-icon {
    display: grid;
    width: 25px;
    height: 25px;
    flex: 0 0 25px;
    place-items: center;
    border-radius: 8px;
    background: rgba(var(--ion-color-primary-rgb), 0.09);
    color: var(--ion-color-primary);
  }

  .info-icon ion-icon {
    font-size: 15px;
  }

  .info-copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 2px;
  }

  .location-copy {
    padding-top: 4px;
    color: var(--ion-text-color);
    font-size: 0.76rem;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .updated-label {
    color: var(--app-text-muted, #64736a);
    font-size: 0.64rem;
    font-weight: 600;
  }

  .updated-value {
    color: var(--ion-text-color);
    font-size: 0.7rem;
    font-weight: 650;
  }

  @media (max-width: 360px) {
    .info-box {
      width: 78%;
      padding: 10px;
    }

    .vehicle-number {
      font-size: 0.82rem;
    }

    .status-badge {
      font-size: 0.62rem;
    }
  }
  </style>