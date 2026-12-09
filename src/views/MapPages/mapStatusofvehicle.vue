<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Change Vehicle Status</ion-title>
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
        <ion-item v-for="(statuscolor, index) in statusList" :key="index" class="status-item">
          <span class="status-swatch" :style="{ backgroundColor: statuscolor.color }" aria-hidden="true"></span>
          <ion-label>{{ statuscolor.status }}</ion-label>
          <!-- Toggle button for each status -->
          <ion-toggle  
          class="big-toggle" mode="md" slot="end"
                      :checked="statuscolor.isEnabled"
                      @ionChange="toggleStatus(index, $event)"
                      color="primary">
          </ion-toggle>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>


<script lang="ts">
import useNetwork from '@/services/networkService'; // Import the network service

import { defineComponent, ref, onMounted } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonToggle, IonButtons, IonBackButton } from '@ionic/vue';
import storage from "@/services/storagefile";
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
    IonToggle,
    IonButtons,
    IonBackButton
  },
  setup() {
    let isFirstTimeDataCall = true;

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    const statusList = ref([
      { status: 'Moving', key: 'MOVING', color: '', id: "1", isEnabled: true },
      { status: 'Idle', key: 'IDLE', color: '', id: "2", isEnabled: true },
      { status: 'Stopped', key: 'STOPPED', color: '', id: "3", isEnabled: true },
      { status: 'Towing', key: 'TOWING', color: '', id: "4", isEnabled: true },
      { status: 'Offline No GPS', key: 'OFFLINE_NO_GPS', color: '#a9a9a9', id: "6", isEnabled: true },
      { status: 'Offline', key: 'OFFLINE', color: '', id: "7", isEnabled: true },
    ]);

    // Load data from storage when the component is mounted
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

      const storedColors = await storage.get('VehicleStatusColor');

      statusList.value = statusList.value.map((item) => {
        const matched = Array.isArray(storedColors)
          ? storedColors.find((stored: any) =>
              String(stored?.id) === item.id ||
              String(stored?.status || '').toUpperCase() === item.status.toUpperCase()
            )
          : null;

        return {
          ...item,
          color: colorByStatus[item.status] || item.color || palette.offline,
          isEnabled: matched && typeof matched.isEnabled === 'boolean' ? matched.isEnabled : item.isEnabled,
        };
      });
    });

    // Toggle the status and save the state to storage
    const toggleStatus = async (index, event) => {
      const isEnabled = event.detail.checked;
      statusList.value[index].isEnabled = isEnabled;

      // Update the localStorage data
      const updatedData = statusList.value.map(statusvalue => ({
        ...statusvalue,
        isEnabled: statusvalue.isEnabled,
      }));

      console.log("updatedData",updatedData);

      // Save to localStorage
      await storage.set('VehicleStatusColor',  updatedData );
    };

    return {
      statusList,
      toggleStatus,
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
.status-list {
  padding: 8px 14px 16px;
  background: transparent;
}

.status-item {
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-16);
  --inner-padding-end: 14px;
  --padding-start: 14px;
  --min-height: 60px;
  margin: 8px 0;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: var(--app-radius-16);
  box-shadow: none;
}

.status-item ion-label {
  color: var(--ion-text-color);
  font-size: 0.8rem;
  font-weight: 650;
}

.status-swatch {
  width: 11px;
  height: 11px;
  flex: 0 0 11px;
  margin-right: 12px;
  border: 2px solid rgba(0, 0, 0, 0.08);
  border-radius: 50%;
}

.status-item ion-toggle {
  --track-background: rgba(var(--ion-color-primary-rgb), 0.18);
  --track-background-checked: var(--ion-color-primary);
  --handle-background-checked: #ffffff;
}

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
</style>
