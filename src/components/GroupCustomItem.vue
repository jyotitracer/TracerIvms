<template>


  <!-- 📊 Status Row -->
  <div class="custom-card-wrapper" @click="handleClick">

  <div class="group-card-header">
    <div class="group-name">{{ item.group }}</div>
    <div class="group-total">
      <span>{{ item.total_count }}</span>
      <small>vehicles</small>
    </div>
  </div>

  <div class="group-summary">
    <div class="chart-section">
      <pie-chart :data="item.sts_arr" />
    </div>

    <div class="status-row">
      <div
        v-for="status in statusMap"
        :key="status.sts_lbl"
        class="status-item"
      >
        <span
          class="status-dot"
          :style="{ backgroundColor: getStatusColor(status.sts_lbl) }"
        ></span>
        <span class="status-label">{{ status.sts_lbl }}</span>
        <span class="status-value">{{ status.sts_cnt }}</span>
      </div>
    </div>
  </div>

</div>
</template>



<style scoped>
.custom-card-wrapper {
  background: var(--app-surface);
  border-radius: var(--app-radius-card);
  margin: 8px 12px;
  padding: 14px;
  box-shadow: var(--app-shadow);
  border: 1px solid var(--app-border);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.custom-card-wrapper:active {
  transform: scale(0.99);
}

.chart-section {
  display: flex;
  justify-content: center;
  align-items: center;
}

.group-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.group-name {
  font-family: 'Manrope', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: var(--ion-text-color);
  margin: 0;
  text-align: left;
  overflow-wrap: anywhere;
}

.group-total {
  display: flex;
  align-items: baseline;
  gap: 5px;
  flex: 0 0 auto;
  padding: 6px 10px;
  border-radius: 12px;
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary);
}

.group-total span {
  font-family: 'Manrope', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.1;
}

.group-total small {
  color: var(--app-text-muted);
  font-size: 0.68rem;
}

.group-summary {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
}

.status-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.status-item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  min-width: 0;
  min-height: 32px;
  padding: 5px 7px;
  border: 1px solid var(--app-border);
  border-radius: 9px;
  background: var(--ion-background-color);
}

.status-label {
  min-width: 0;
  color: var(--app-text-muted);
  font-family: 'Inter', sans-serif;
  font-size: 0.7rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-value {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ion-text-color);
}
</style>

<!-- <style scoped>

.custom-item::part(native) {
  display: flex;
  flex-direction: column;   /* 🔥 make vertical */
  align-items: center;
  justify-content: center;
}


.custom-item {
  display: flex;
  flex-direction: column; /* 🔥 vertical layout */
  align-items: center;
  text-align: center;

   border-radius: 16px;
  border: 1px solid #f5f5f5;
  margin: 10px;

}

/* Chart */
.chart-section {
  margin-bottom: 8px;
}

/* Group Name */
.group-name {
  font-weight: bold;
  margin-bottom: 8px;
}

/* 🔥 Status Row */
.status-row {
  display: flex;
  flex-wrap: wrap;      /* wrap if many items */
  justify-content: center;
    flex-direction: column;  /* 🔥 important */

  gap: 8px;
}

/* Status Item */
.status-item {
  display: flex;
  gap: 5px;
  align-items: center;


  font-size: 12px;
}
</style> -->


<script>
import PieChart from '@/components/PieChartViewGroup.vue';
import { IonItem } from '@ionic/vue';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";

export default {
  name: 'GroupCustomItem',
  components: {
    PieChart,
    IonItem,
  },
  props: {
    item: Object,
  },
  data() {
    return {
      moving_color: '',  // To store the dynamic color
      stopped_color: '',
      offline_color: '',
      idle_color:'',
    };
  },
  async created() {
    // Fetch color values from storage or use defaults
    const movingStoredColor = await storage.get('movingcolor');
    const stoppedStoredColor = await storage.get('stoppedcolor');
    const idleStoredColor = await storage.get('idlecolor');
    const offlineStoredColor = await storage.get('offlinecolor');

    this.moving_color = movingStoredColor || Constants.Veh_color.Key_Active_Color;
    this.stopped_color = stoppedStoredColor || Constants.Veh_color.key_Stopped_Color;
    this.offline_color = offlineStoredColor || Constants.Veh_color.Key_Offline_Color;
    this.idle_color = idleStoredColor || Constants.Veh_color.Key_Idle_Color;

  },
  computed: {
    // Create a computed property to map sts_arr to a format that can be used in the template
    statusMap() {
      return this.item.sts_arr || [];
    },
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
    idleStyle() {
      return {
        borderColor: this.idle_color,
        color: this.idle_color,
      };
    },
    
  },
  setup(props){

   // console.log("displaydata",props.item);

  },

  emits: ['click'], // Declare custom events here
  methods: {

        statusClass(label) {
      const classMap = {
        'Moving': 'moving',
        'Idle': 'idle',
        'Stopped': 'stopped',
        'Offline': 'offline'
      };
      return classMap[label] || '';
    },

    getStatusColor(label) {
    switch (label) {
      case 'Moving':
        return this.moving_color;
      case 'Idle':
        return this.idle_color;
      case 'Stopped':
        return this.stopped_color;
      case 'Offline':
        return this.offline_color;
      default:
        return 'black'; // Fallback color
    }
  },

    handleClick(event) {
      this.$emit('click', event); // Emit the click event
    },
  },
};
</script>