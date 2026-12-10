<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Select Group</ion-title>
      </ion-toolbar>
    </ion-header>
    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   



<ion-content fullscreen class="safe-bottom">
      <div class="search-toggle-container">
        <ion-searchbar v-model="searchQuery" placeholder="Search Group"></ion-searchbar>
        <ion-toggle  
          class="big-toggle" mode="md"
          @ionChange="toggleAllItems"
          :checked="allToggled"
        ></ion-toggle>
      </div>
      <ion-list>
        <ion-item v-for="(page, index) in filteredItems" :key="index">
          <ion-toggle  
          class="big-toggle" mode="md"
            v-model="page.checked"
            @ionChange="(event) => updateGroupStatus(page, event)"
          >{{ page.group }}</ion-toggle>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { defineComponent, onMounted, ref, watch, computed } from 'vue';
import {
  IonButtons,
  IonBackButton,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonItem,
  IonList,
  IonToggle,
  IonSearchbar,
  loadingController
} from '@ionic/vue';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
import router from '@/router/index';
import useNetwork from '@/services/networkService';
import { fetchData } from "@/services/ApiService";
import { notifyReportFiltersChanged } from '@/services/reportFilterSync';

export default defineComponent({
  components: {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonItem,
    IonList,
    IonToggle,
    IonSearchbar,
    loadingController
  },
  setup() {
    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork();

    const selectedItems = ref([]);
    const searchQuery = ref('');
    const allToggled = ref(false);
    let isFirstTimeDataCall = true;

    /** 🔹 Fetch Fuel Groups from API & Merge with Stored Values */
    const fetchFuelGroups = async () => {
      const storedGroups = await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus) || [];
      if (storedGroups.length) isFirstTimeDataCall = false;

      // Show loading only if first time
      const loading = await loadingController.create({
        message: 'Loading...',
        spinner: 'crescent',
        backdropDismiss: false
      });
      let loadingPresented = false;
      if (isFirstTimeDataCall) {
        await loading.present();
        loadingPresented = true;
      }

      try {
        const params = { grping: 'fuel' }; // Adjust API param if needed
        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Group_v1, params);
        const arrData = response.data?.arr_data;

        if (response.status === 200 && arrData?.length) {
          const stored = await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus) || [];
          const storedMap = new Map(stored.map(g => [g.groupId, g]));

          selectedItems.value = arrData.map(data => {
            const storedItem = storedMap.get(data.id);
            return {
              groupId: data.id,
              group: data.name,
              checked: storedItem?.checked ?? (data.status === 1),
              status: storedItem?.status ?? data.status ?? 1,
              disabled: storedItem?.disabled ?? false
            };
          });

          // Ensure at least one is checked
          if (!selectedItems.value.some(item => item.checked)) {
            selectedItems.value.forEach(item => item.checked = true);
          }

          await storage.set(Constants.storageValue.key_Fuel_GroupWithStatus, selectedItems.value);
          notifyReportFiltersChanged();
        }
      } catch (error) {
        console.error("API Error fetching fuel groups:", error);
      } finally {
        if (loadingPresented) {
          await loading.dismiss();
          loadingPresented = false;
        }
        // The first request has finished; later refreshes stay silent.
        isFirstTimeDataCall = false;
      }
    };

    /** 🔹 Collect fuel groups from storage or API */
    const collectFuelGroups = async () => {
      let storedGroups = await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus);

      if (!storedGroups || storedGroups.length === 0) {
        await fetchFuelGroups();
        storedGroups = await storage.get(Constants.storageValue.key_Fuel_GroupWithStatus);
      }

      if (storedGroups?.length) {
        selectedItems.value = storedGroups.map(data => ({
          groupId: data.groupId,
          group: data.group,
          checked: data.status === 1,
          status: data.status,
          disabled: data.disabled ?? false
        }));
      } else {
        selectedItems.value = [];
      }

      allToggled.value = selectedItems.value.every(item => item.checked);
    };

    /** 🔹 Toggle All Groups */
    const toggleAllItems = async (event) => {
      const isChecked = event.detail.checked;
      allToggled.value = isChecked;

      selectedItems.value.forEach(item => {
        if (!item.disabled) {
          item.checked = isChecked;
          item.status = isChecked ? 1 : 0;
        }
      });

      await storage.set(Constants.storageValue.key_Fuel_GroupWithStatus, selectedItems.value);
      notifyReportFiltersChanged();
    };

    /** 🔹 Toggle Single Group */
    const updateGroupStatus = async (page, event) => {
      const isChecked = event.detail.checked;
      page.checked = isChecked;
      page.status = isChecked ? 1 : 0;

      allToggled.value = selectedItems.value.every(item => item.checked);
      await storage.set(Constants.storageValue.key_Fuel_GroupWithStatus, selectedItems.value);
      notifyReportFiltersChanged();
    };

    /** 🔹 Filtered Items for Search */
    const filteredItems = computed(() => {
      if (searchQuery.value) {
        return selectedItems.value.filter(item =>
          item.group.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
      }
      return selectedItems.value;
    });

    const goBack = () => {
      router.back();
    };

    onMounted(async () => {
      initNetworkListener();
      await collectFuelGroups();
    });

    return {
      selectedItems,
      searchQuery,
      allToggled,
      toggleAllItems,
      updateGroupStatus,
      filteredItems,
      goBack,
      isConnected,
      showReconnectedMessage,
      initNetworkListener
    };
  }
});
</script>

<style scoped>
.search-toggle-container {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px 6px;
}

.search-toggle-container ion-searchbar {
  flex: 1;
  min-width: 0;
  padding: 0;
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--ion-text-color);
  --icon-color: var(--ion-color-primary);
  --placeholder-color: var(--app-text-muted, #66736b);
  --placeholder-opacity: 1;
}

.search-toggle-container .big-toggle {
  padding: 0 8px;
  --track-background: rgba(var(--ion-color-primary-rgb), 0.18);
  --track-background-checked: var(--ion-color-primary);
  --handle-background-checked: #ffffff;
}

ion-list {
  padding: 4px 14px 16px;
  background: transparent;
}

ion-list ion-item {
  --background: var(--app-surface, #ffffff);
  --border-radius: var(--app-radius-12);
  --inner-padding-end: 12px;
  --padding-start: 13px;
  --min-height: 57px;
  margin: 7px 0;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: var(--app-radius-12);
  box-shadow: none;
}

ion-list .big-toggle {
  width: 100%;
  color: var(--ion-text-color);
  font-size: 0.8rem;
  font-weight: 600;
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
