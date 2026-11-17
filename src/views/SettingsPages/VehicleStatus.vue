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
import Constants from "@/common/constants";
import storage from "@/services/storagefile";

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
      { status: 'Moving', key: 'MOVING', color: Constants.Veh_color.Key_Active_Color,id:"1" },
      { status: 'Idle', key: 'IDLE', color: Constants.Veh_color.Key_Idle_Color,id:"2" },
      { status: 'Stopped', key: 'STOPPED', color: Constants.Veh_color.key_Stopped_Color,id:"3" },
      { status: 'Towing', key: 'TOWING', color: Constants.Veh_color.Key_Towing_Color,id:"4" },
      { status: 'Offline', key: 'OFFLINE', color: Constants.Veh_color.Key_Offline_Color,id:"7"  }
    ]);

    onMounted(async () => {
      initNetworkListener();

      const storedColors = await storage.get('VehicleStatusColor');
        console.log("color",storedColors);

      

      if (storedColors) {

        statusList.value.forEach(statuscolor => {
          const matchedColor = storedColors.find((item: { status: string; }) => item.status.toUpperCase() === statuscolor.status.toUpperCase());

          if (matchedColor) {
            statuscolor.color = matchedColor.color; // Set the color from stored data
          }
        });
      }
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
  border-radius: 15px;
  background: var(--app-surface, #ffffff);
  box-shadow: 0 4px 14px rgba(20, 54, 38, 0.05);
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
