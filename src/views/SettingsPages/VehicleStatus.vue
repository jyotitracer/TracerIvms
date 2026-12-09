<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Vehicle Status Color</ion-title>
      </ion-toolbar>
    </ion-header>
    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   

<ion-content fullscreen class="safe-bottom">
      <ion-list class="status-list">
        
          <ion-card 
        v-for="(statuscolor, index) in statusList" 
        :key="index"
        class="status-card"
       
      >
        <ion-card-content class="card-row">
          <span>{{ statuscolor.status }}</span>
         <ion-icon slot="end" :icon="ellipseIcon" :style="{ color: statuscolor.color, height: '40px', width: '40px' }"></ion-icon>
        </ion-card-content>
      </ion-card>

        <!-- <ion-item v-for="(statuscolor, index) in statusList" :key="index">
          <ion-label>{{ statuscolor.status }}</ion-label>
          <ion-icon slot="end" :icon="ellipseIcon" :style="{ color: statuscolor.color, height: '40px', width: '40px' }"></ion-icon>
        </ion-item> -->
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import useNetwork from '@/services/networkService'; // Import the network service

import { defineComponent, ref, onMounted } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonIcon, IonButtons, IonBackButton } from '@ionic/vue';
import { ellipse } from 'ionicons/icons';
import { getStatusColorPalette } from '@/services/statusColors';

export default defineComponent({
  name: 'VehicleStatusColorPage',
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonButtons,
    IonBackButton
  },
  setup() {

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service



    const statusList = ref([
      { status: 'Moving', key: 'MOVING', color: '', id: "1" },
      { status: 'Idle', key: 'IDLE', color: '', id: "2" },
      { status: 'Stopped', key: 'STOPPED', color: '', id: "3" },
      { status: 'Towing', key: 'TOWING', color: '', id: "4" },
      { status: 'Offline No GPS', key: 'OFFLINE_NO_GPS', color: '#a9a9a9', id: "6" },
      { status: 'Offline', key: 'OFFLINE', color: '', id: "7" },
    ]);

    onMounted(async () => {
      initNetworkListener();

      const palette = await getStatusColorPalette();
      const colorByStatus: Record<string, string> = {
        Moving: palette.moving,
        Idle: palette.idle,
        Stopped: palette.stopped,
        Towing: palette.towing,
        'Offline No GPS': '#a9a9a9',
        Offline: palette.offline,
      };

      statusList.value = statusList.value.map((item) => ({
        ...item,
        color: colorByStatus[item.status] || item.color || palette.offline,
      }));
    });

    return {
      ellipseIcon: ellipse,
      statusList,
      isConnected, showReconnectedMessage, initNetworkListener

    };
  },
  methods:{
    async goBack() {
      this.$router.back();
    }
  }
});
</script>

<style scoped>
.network-status-bar {
  background-color: var(--ion-color-primary);
  color: white;
  text-align: center;
  padding: 5px;
  font-size: 14px;
}


.network-status-bar.connected {
  background-color: var(--ion-color-success);
}

ion-icon {
  font-size: 24px;
}

.status-card {
  margin: 8px 14px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
}

.status-list {
  padding: 8px 0 16px;
  background: transparent;
}

.status-card ion-card-content {
  min-height: 60px;
  padding: 10px 14px;
}

.card-row {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 🔥 pushes check icon to right */
  width: 100%;
}

/* Title */
.card-row span {
  color: var(--ion-text-color);
  font-size: 0.9rem;
  font-weight: 700;
}

/* Check icon */
.check-icon {
  font-size: 22px;
  color: var(--ion-color-primary);
}
</style>
