<template>
  <div class="info-window">
    <button
      type="button"
      class="info-close"
      aria-label="Close vehicle details"
      @click="emitClose"
    >
      <ion-icon :icon="closeOutline"></ion-icon>
    </button>

    <div class="info-grid">
      <span class="info-label">Vehicle No</span>
      <span class="info-value">: {{ vehicleNumber }} , {{ driverName }}</span>

      <span class="info-label">Location</span>
      <span class="info-value">: {{ vehicleData.loc_str || 'N/A' }}</span>

      <span class="info-label">Time</span>
      <span class="info-value">: {{ formattedDate }}</span>

      <span class="info-label">Speed</span>
      <span class="info-value">: {{ vehicleData.speed || 'N/A' }}</span>
    </div>

    <button type="button" class="show-path" @click="emitShowPath">Show Path</button>
  </div>
</template>

<script>
import { computed } from 'vue';
import { IonIcon } from '@ionic/vue';
import { closeOutline } from 'ionicons/icons';
import { formatDateTime, formatRegistrationNumber } from '@/utils/formatters';

export default {
  components: {
    IonIcon,
  },
  props: {
    vehicleData: {
      type: Object,
      required: true,
    },
  },
  setup(props, { emit }) {
    const vehicleNumber = computed(() =>
      formatRegistrationNumber(props.vehicleData.vehicleName || props.vehicleData.veh_no || ''),
    );
    const formattedDate = computed(() => formatDateTime(props.vehicleData.rec_dt));

    const driverName = computed(() => {
      return props.vehicleData.drv_name || '(No driver assigned)';
    });

    const emitShowPath = () => {
      emit('show-path', props.vehicleData);
    };

    const emitClose = () => {
      emit('close');
    };

    return {
      vehicleNumber,
      formattedDate,
      driverName,
      emitShowPath,
      emitClose,
      closeOutline,
    };
  },
};
</script>

<style scoped>
.info-window {
  position: relative;
  box-sizing: border-box;
  width: min(340px, calc(100vw - 56px));
  padding: 12px 38px 12px 12px;
  border: 1px solid var(--app-border);
  background-color: var(--app-surface);
  box-shadow: 0 8px 24px rgba(2, 31, 41, 0.16);
  border-radius: var(--app-radius-16);
}

.info-grid {
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  column-gap: 6px;
  row-gap: 6px;
  align-items: start;
}

.info-label {
  color: var(--app-text-secondary, #64736a);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
}

.info-value {
  min-width: 0;
  color: var(--app-text-primary);
  font-size: 12px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.info-close {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  display: grid;
  width: 26px;
  height: 26px;
  padding: 0;
  place-items: center;
  border: 1px solid var(--app-border);
  border-radius: 50%;
  background: var(--app-surface);
  box-shadow: 0 1px 4px rgba(2, 31, 41, 0.14);
  color: var(--app-text-muted, #64736a);
}

.info-close:active {
  background: rgba(var(--ion-color-primary-rgb), 0.12);
}

.info-close ion-icon {
  font-size: 18px;
}

.show-path {
  display: block;
  margin: 10px 0 0 auto;
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: var(--ion-color-primary);
  font-size: 12px;
  font-weight: 600;
  text-align: right;
  cursor: pointer;
}

.show-path:active {
  opacity: 0.7;
}
</style>
