<template>
  <div class="custom-card">

    <!-- Group Name -->
    <div class="group-name">{{ item.group }}</div>

    <!-- Main Container -->
    <div class="custom-item">

      <!-- Chart Row -->
      <div class="chart-row">
        <pie-chart :data="item" />

        <div class="status-row">

          <div class="status-box">
            <div class="dot active"></div>
            <span class="status-value">{{ item.moving || 0 }}</span>
            <span class="status-label">Moving</span>
          </div>

          <div class="status-box">
            <div class="dot idle"></div>
            <span class="status-value">{{ item.idle || 0 }}</span>
            <span class="status-label">Idle</span>
          </div>

          <div class="status-box">
            <div class="dot stopped"></div>
            <span class="status-value">{{ item.stopped || 0 }}</span>
            <span class="status-label">Stopped</span>
          </div>

          <div class="status-box">
            <div class="dot offline"></div>
            <span class="status-value">{{ item.offline || 0 }}</span>
            <span class="status-label">Offline</span>
          </div>

        </div>
      </div>

      <!-- Group Total -->
      <div class="month-below">
        <div class="month-total">
          Group Total - (Per Vehicle Average)
        </div>
      </div>

      <!-- Third Row -->
      <div class="info-row border-bottom">

        <div class="info-col with-border">
          <div class="info-item">
            <ion-icon :icon="distanceIcon" class="icon-style" />

            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.distance1 }}</p>
                <p class="metric-average">({{ item.distance2 }})</p>
              </div>
            </div>
          </div>
        </div>

        <div class="info-col">
          <div class="info-item">
            <ion-icon :icon="violationIcon" class="icon-style" />

            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.vio1 }}</p>
                <p class="metric-average">({{ item.vio2 }})</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Fourth Row -->
      <div class="info-row">

        <div class="info-col with-border">
          <div class="info-item">
            <ion-icon :icon="durationIcon" class="icon-style" />

            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.moving1 }}</p>
                <p class="metric-average">({{ item.moving2 }})</p>
              </div>
            </div>
          </div>
        </div>

        <div class="info-col">
          <div class="info-item">
            <ion-icon :icon="fuelIcon" class="icon-style" />

            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.fuel1 }}</p>
                <p class="metric-average">({{ item.fuel2 }})</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script>
import PieChart from '@/components/PieChartView.vue';
import { IonItem, IonCol, IonRow, IonGrid, IonIcon } from '@ionic/vue';
import { warningOutline, timeOutline, waterOutline } from 'ionicons/icons';
import { distanceRouteIcon } from "@/common/customIcons";
import { getStatusColorPalette } from '@/services/statusColors';


export default {
  name: 'GroupCustomItem',
  components: {
    PieChart,
    IonItem,
    IonCol,
    IonRow,
    IonGrid,
    IonIcon,
  },
  data() {
    return {
      distanceIcon: distanceRouteIcon,
      violationIcon: warningOutline,
      durationIcon: timeOutline,
      fuelIcon: waterOutline,
      moving_color: '',  // To store the dynamic color
      idle_color: '',
      stopped_color: '',
      offline_color: '',
    };
  },
  async created() {
    const statusColors = await getStatusColorPalette();

    


    this.moving_color = statusColors.moving;
    this.idle_color = statusColors.idle;
    this.stopped_color = statusColors.stopped;
    this.offline_color = statusColors.offline;
  },
  computed: {
    // Computed styles for each status
    movingStyle() {
      return {
        borderColor: this.moving_color,
        color: this.moving_color,
      };
    },
    stoppedStyle() {
      return {
        borderColor: this.stopped_color,
        color: this.stopped_color,
      };
    },
    offlineStyle() {
      return {
        borderColor: this.offline_color,
        color: this.offline_color,
      };
    },
  },
  props: {
    item: Object, // item passed as prop from parent component
  },
};
</script>

<style scoped>

.custom-card {
  background: var(--app-surface, #fff);
  border: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
  border-radius: var(--app-radius-16);
  margin: 7px 14px;
  padding: 5px 11px 7px;
  box-shadow: 0 4px 13px rgba(19, 53, 36, 0.06);
  overflow: hidden;
}

.custom-item {
  width: 100%;
  padding: 0;
  margin: 0;
}

.group-name {
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.94rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  padding: 3px 0 5px;
  width: 100%;
  text-align: center;
}

.chart-row {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.status-row {
  width: 100%;
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  padding: 6px 0;
  border-top: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
}

.status-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.status-box + .status-box {
  border-left: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-bottom: 2px;
}

.dot.active {
  background: v-bind(moving_color);
}

.dot.idle {
  background: v-bind(idle_color);
}

.dot.stopped {
  background: v-bind(stopped_color);
}

.dot.offline {
  background: v-bind(offline_color);
}

.status-label {
  font-size: 0.7rem;
  color: var(--app-text-muted, #6b787f);
  white-space: nowrap;
}

.status-value {
  font-family: 'Manrope', sans-serif;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--ion-text-color);
}

.month-below {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 5px 7px;
}

.month-total {
  color: var(--app-text-muted, #6b787f);
  font-size: 0.68rem;
  font-weight: 600;
  text-align: center;
  letter-spacing: 0.035em;
  text-transform: uppercase;
}

.info-row {
  width: 100%;
  display: flex;
}

.info-col {
  flex: 1;
  min-width: 0;
}

.with-border {
  border-right: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
}

.border-bottom {
  border-bottom: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 7px;
  min-height: 48px;
  padding: 5px 7px;
}

.icon-style {
  display: block;
  align-self: center;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  padding: 6px;
  box-sizing: border-box;
  border-radius: var(--app-radius-12);
  color: var(--ion-color-primary);
  background: none;
}

.text-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.value-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  column-gap: 6px;
  row-gap: 2px;
  margin-top: 2px;
}

.metric-value {
  margin: 0;
  line-height: 1.25;
}

.metric-value {
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.88rem;
  font-weight: 700;
}

.metric-average {
  margin: 0;
  color: var(--ion-color-primary);
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1.25;
}

</style>