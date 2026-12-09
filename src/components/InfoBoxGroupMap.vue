<template>
<section class="info-box" aria-label="Vehicle map information">
  <div class="sheet-handle" aria-hidden="true"></div>
  <header class="info-header">
    <div class="vehicle-heading">
      <span v-if="vehicleName" class="vehicle-number">{{ vehicleName }}</span>
      <span
        class="status-badge"
        :style="{ '--vehicle-status-color': statusColor }"
      >
        <span class="status-dot"></span>
        {{ statusLabel }}
      </span>
    </div>
    <button
      class="sheet-close"
      type="button"
      aria-label="Close vehicle details"
      @click="$emit('closeInfoBox')"
    >
      <ion-icon :icon="closeOutline"></ion-icon>
    </button>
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
  import { closeOutline, locationOutline, timeOutline } from 'ionicons/icons';
  import { formatDateTime, formatRegistrationNumber, normalizeStatusLabel } from '@/utils/formatters';

  
  export default defineComponent({
    components: { IonIcon },
    emits: ['closeInfoBox'],
    props: {
      vehicleData: {
        type: Object as PropType<any>, // You can replace `any` with a more specific type
        required: true,
      },
    },
    setup(props) {
      const statusColor = computed(() => props.vehicleData.sts_colr || 'var(--ion-color-primary)');
      const statusLabel = computed(() => normalizeStatusLabel(props.vehicleData.veh_sts));
      const vehicleName = computed(() =>
        formatRegistrationNumber(
          props.vehicleData.veh_no || props.vehicleData.vehname || props.vehicleData.vehNo || ''
        )
      );

      const formattedDate = computed(() => formatDateTime(props.vehicleData.rec_dt));
  
      return {
        statusColor,
        statusLabel,
        vehicleName,
        closeOutline,
        locationOutline,
        timeOutline,
        formattedDate,
      };
    },
  });
  </script>
  
  <style scoped>
  .info-box {
    position: fixed;
    left: 0;
    right: 0;
    top: 0;
    z-index: 10;
    box-sizing: border-box;
    width: 100%;
    padding: 8px 16px 14px;
    border: 1px solid rgba(var(--ion-color-primary-rgb), 0.16);
    border-top: 0;
    border-radius: 0 0 var(--app-radius-24) var(--app-radius-24);
    background: var(--app-surface, #ffffff);
    box-shadow: 0 8px 24px rgba(20, 54, 38, 0.2);
  }

  .sheet-handle {
    width: 36px;
    height: 4px;
    margin: 0 auto 10px;
    border-radius: 999px;
    background: var(--app-border, rgba(var(--ion-color-primary-rgb), 0.16));
  }

  .info-header {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .sheet-close {
    display: grid;
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    padding: 0;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--app-text-muted, #64736a);
  }

  .sheet-close ion-icon {
    font-size: 20px;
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
      padding: 8px 12px calc(12px + env(safe-area-inset-bottom));
    }

    .vehicle-number {
      font-size: 0.82rem;
    }

    .status-badge {
      font-size: 0.62rem;
    }
  }
  </style>