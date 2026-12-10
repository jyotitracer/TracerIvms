<template>
  <ion-grid class="layout-showpath-result" v-if="showPathResult">
    <ion-card class="trip-overlay-card summary-card" v-if="isSummaryChecked">
      <ion-row class="card-heading">
        <ion-col class="primary-detail">
          <ion-label class="detail-caption">VEHICLE</ion-label>
          <ion-text class="primary-value">{{ vehicleNumber }}</ion-text>
        </ion-col>
        <ion-col class="distance-detail">
          <ion-label class="detail-caption">DISTANCE</ion-label>
          <ion-text class="distance-value">{{ vehicleData.distance }} km</ion-text>
        </ion-col>
        <ion-col class="expand-column">
          <ion-button
            fill="clear"
            class="expand-button"
            :aria-label="isExpandedSummary ? 'Collapse trip summary' : 'Expand trip summary'"
            :aria-expanded="isExpandedSummary"
            @click="toggleExpandSummary"
          >
            <ion-icon :name="isExpandedSummary ? 'chevron-up' : 'chevron-down'" />
          </ion-button>
        </ion-col>
        <ion-col class="close-column">
          <ion-button
            fill="clear"
            class="close-button"
            aria-label="Close trip summary"
            @click="closeSummary"
          >
            <ion-icon :name="'close'" />
          </ion-button>
        </ion-col>
      </ion-row>

      <div v-if="isExpandedSummary" class="details-grid">
        <div class="info-detail">
          <ion-label class="detail-caption">START LOCATION</ion-label>
          <ion-text class="text-small">{{ vehicleData.start_loc }}</ion-text>
        </div>
        <div class="info-detail">
          <ion-label class="detail-caption">END LOCATION</ion-label>
          <ion-text class="text-small">{{ vehicleData.end_loc }}</ion-text>
        </div>
        <div class="info-detail duration-detail">
          <ion-label class="detail-caption">DURATION</ion-label>
          <ion-text class="text-small">{{ vehicleData.duration }}</ion-text>
        </div>
      </div>
    </ion-card>

    <ion-card class="trip-overlay-card trip-card" v-if="isTripInfoChecked">
      <ion-row class="card-heading">
        <ion-col class="primary-detail">
          <ion-label class="detail-caption">DRIVER</ion-label>
          <ion-text class="primary-value">{{ driverName }}</ion-text>
        </ion-col>
        <ion-col class="expand-column">
          <ion-button
            fill="clear"
            class="expand-button"
            :aria-label="isExpandedTrip ? 'Collapse trip information' : 'Expand trip information'"
            :aria-expanded="isExpandedTrip"
            @click="toggleExpandTrip"
          >
            <ion-icon :name="isExpandedTrip ? 'chevron-up' : 'chevron-down'" />
          </ion-button>
        </ion-col>
      </ion-row>

      <div class="status-detail">
        <ion-label class="detail-caption">STATUS</ion-label>
        <ion-text class="status-value">{{ vehicleData.event_status }}</ion-text>
      </div>

      <div v-if="isExpandedTrip" class="details-grid trip-details-grid">
        <div class="info-detail">
          <ion-label class="detail-caption">LOCATION</ion-label>
          <ion-text class="text-small">{{ vehicleData.location }}</ion-text>
        </div>
        <div class="info-detail">
          <ion-label class="detail-caption">LAST UPDATED</ion-label>
          <ion-text class="text-small">{{ formattedLastUpdated }}</ion-text>
        </div>
      </div>
    </ion-card>
  </ion-grid>
</template>

<script>
import {
  IonGrid,
  IonCard,
  IonRow,
  IonCol,
  IonText,
  IonLabel,
  IonIcon,
  IonButton
} from '@ionic/vue';
import { formatDateTime, formatRegistrationNumber } from '@/utils/formatters';

export default {
  components: {
    IonGrid,
    IonCard,
    IonRow,
    IonCol,
    IonText,
    IonLabel,
    IonIcon,
    IonButton
  },

  props: {
    vehicleData: {
      type: Object,
      required: true
    },
    isSummaryChecked: Boolean,
    isTripInfoChecked: Boolean
  },

  emits: ['close'],

  data() {
    return {
      showPathResult: true,
      isExpandedSummary: false,
      isExpandedTrip: false
    };
  },

  computed: {
    vehicleNumber() {
      return formatRegistrationNumber(this.vehicleData.vehNo || this.vehicleData.veh_no || '');
    },
    driverName() {
      return this.vehicleData.drv_name || 'No driver assigned';
    },
    formattedLastUpdated() {
      const value = `${this.vehicleData?.rtcDate || ''} ${this.vehicleData?.rtcTime || ''}`;
      return formatDateTime(value) || 'Time unavailable';
    }
  },

  methods: {
    toggleExpandSummary() {
      this.isExpandedSummary = !this.isExpandedSummary;
    },
    toggleExpandTrip() {
      this.isExpandedTrip = !this.isExpandedTrip;
    },
    closeSummary() {
      this.showPathResult = false;
      this.$emit('close');
    }
  }
};
</script>


<style scoped>
.layout-showpath-result {
  margin: 0;
  padding: 0;
  width: 100%;
}

.trip-overlay-card {
  width: calc(100% - 24px);
  margin: 8px 12px;
  padding: 10px 11px;
  border: 1px solid rgba(var(--ion-color-primary-rgb), 0.14);
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: var(--app-card-shadow-raised);
  color: var(--ion-text-color);
}

.summary-card {
  border-top: 3px solid var(--ion-color-primary);
}

.summary-card .card-heading {
  grid-template-columns: minmax(0, 1fr) minmax(78px, 96px) 30px 30px;
}

.trip-card {
  border-top: 3px solid var(--ion-color-primary-tint);
}

.card-heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(78px, 96px) 34px;
  align-items: center;
  gap: 6px;
  min-height: 46px;
}

.card-heading ion-col {
  min-width: 0;
  padding: 0 3px;
}

.primary-detail,
.distance-detail {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.distance-detail {
  padding-left: 9px !important;
  border-left: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
}

.trip-card .card-heading {
  grid-template-columns: minmax(0, 1fr) 34px;
}

.detail-caption {
  display: block;
  color: var(--app-text-muted, #68776e);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.055em;
  line-height: 1.2;
}

.primary-value,
.distance-value {
  display: block;
  color: var(--ion-text-color);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
  white-space: normal;
}

.distance-value {
  color: var(--ion-color-primary);
}

.expand-column {
  width: 34px;
  min-width: 34px;
}

.expand-button {
  --color: var(--ion-color-primary);
  --padding-start: 4px;
  --padding-end: 4px;
  width: 32px;
  height: 32px;
  margin: 0;
}

.expand-button ion-icon {
  font-size: 18px;
}

.close-column {
  width: 30px;
  min-width: 30px;
}

.close-button {
  --color: var(--app-text-muted, #68776e);
  --padding-start: 3px;
  --padding-end: 3px;
  width: 28px;
  height: 28px;
  margin: 0;
}

.close-button ion-icon {
  font-size: 20px;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
}

.info-detail {
  min-width: 0;
  padding: 7px 8px;
  border-radius: var(--app-radius-12);
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.055));
}

.info-detail .detail-caption {
  margin-bottom: 4px;
}

.text-small {
  display: block;
  color: var(--ion-text-color);
  font-size: 11px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.duration-detail {
  grid-column: 1 / -1;
}

.status-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 5px;
  padding: 7px 8px;
  border-radius: var(--app-radius-12);
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.055));
}

.status-value {
  color: var(--ion-color-primary);
  font-size: 11px;
  font-weight: 700;
  text-align: right;
}

@media (max-width: 360px) {
  .trip-overlay-card {
    width: calc(100% - 16px);
    margin: 6px 8px;
    padding: 8px;
  }

  .card-heading {
    grid-template-columns: minmax(0, 1fr) minmax(68px, 78px) 34px;
    gap: 4px;
  }

  .summary-card .card-heading {
    grid-template-columns: minmax(0, 1fr) minmax(68px, 78px) 28px 28px;
  }

  .trip-card .card-heading {
    grid-template-columns: minmax(0, 1fr) 34px;
  }
}
</style>
