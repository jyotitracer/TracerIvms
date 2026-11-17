<template>
    <div class="custom-card">

    <div class="group-name">{{ item.group }}</div>
    <div class="custom-item">
      <div style="padding: 0;">
        <!-- First row: Bar chart -->
        <div class="chart-row">
          <bar-chart-view :data="item.grphArr" :height="120" />
        </div>

        <!-- Second row: Group Total -->
        <ion-row>
          <ion-col>
            <div class="month-below">
              <div class="month-total">Group Total - (Per Vehicle Average)</div>
            </div>
          </ion-col>
        </ion-row>

        <div class="group-metrics">
          <div class="metric-card">
            <ion-icon :icon="distanceIcon" class="icon-style" />
            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.distance1 }}</p>
                <p class="metric-average">({{ item.distance2 }})</p>
              </div>
            </div>
          </div>

          <div class="metric-card">
            <ion-icon :icon="durationIcon" class="icon-style" />
            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.moving1 }}</p>
                <p class="metric-average">({{ item.moving2 }})</p>
              </div>
            </div>
          </div>

          <div class="metric-card">
            <ion-icon :icon="violationIcon" class="icon-style" />
            <div class="text-container">
              <div class="value-row">
                <p class="metric-value">{{ item.vio1 }}</p>
                <p class="metric-average">({{ item.vio2 }})</p>
              </div>
            </div>
          </div>

          <div class="metric-card">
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
import BarChartView from '@/components/BarChartView.vue'; // Adjust the path as per your project structure
import { IonItem, IonCol, IonRow, IonGrid, IonIcon } from '@ionic/vue';
import { warningOutline, timeOutline, waterOutline } from 'ionicons/icons';
import { distanceRouteIcon } from "@/common/customIcons";

export default {
  name: 'GroupCustomItem',
  components: {
    BarChartView,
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
    };
  },
  props: {
    item: {
      type: Object,
      required: true,
    },
  },
};
</script>

<style scoped>


.custom-item {
  width: 100%;
  padding: 0;
  margin: 0;
}

.group-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  width: 100%;
  padding: 0 8px 7px;
  box-sizing: border-box;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  min-height: 48px;
  padding: 5px 7px;
}

.metric-card:nth-child(odd) {
  border-right: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
}

.metric-card:nth-child(-n + 2) {
  border-bottom: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
  margin: 0;
}

ion-row,
ion-col {
  padding: 0 !important;
  margin: 0 !important;
}



/* 🔥 CARD STYLE */
.custom-card {
  background: var(--app-surface, #fff);
  border: 1px solid var(--app-border, rgba(20, 50, 35, 0.1));
  border-radius: 16px;
  margin: 7px 14px;
  padding: 5px 0 0;
  box-shadow: 0 4px 13px rgba(19, 53, 36, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
}

.group-name {
  width: 100%;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.94rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-align: center;
  margin-bottom: 5px;
  padding-top: 3px;
}

.text-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.value-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.metric-value,
.metric-average {
  margin: 0;
  line-height: 1.25;
}

.metric-value {
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 0.9rem;
  font-weight: 700;
}

.metric-average {
  margin: 0;
  color: var(--ion-color-primary);
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1.25;
}

.metric-average {
  color: var(--ion-color-primary);
  font-size: 0.68rem;
  font-weight: 600;
}

/* Month total styling */
.month-below {
  display: flex;
  width: 100%;
  padding: 5px 8px;
  align-content: center;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

.month-total {
  color: var(--app-text-muted, #6b787f);
  font-size: 0.68rem;
  font-weight: 600;
  text-align: center;
  letter-spacing: 0.035em;
  text-transform: uppercase;
}

/* Centered content with a border */
.centered {
  display: flex;
  justify-content: center;
}

.with-border {
  border-right: 1px solid #ccc;
}

/* Bottom border for separating rows */
.border-bottom {
  border-bottom: 1px solid #ccc;
}

/* Icon styling */
.icon-style {
  display: block;
  align-self: center;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  padding: 6px;
  box-sizing: border-box;
  border-radius: 12px;
  color: var(--ion-color-primary);
  background: linear-gradient(
    145deg,
    rgba(var(--ion-color-primary-rgb), 0.14),
    rgba(var(--ion-color-primary-rgb), 0.06)
  );
}

.chart-row {
  height: 120px;
  width: 100%;
  overflow: hidden;
}

.value-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
</style>
