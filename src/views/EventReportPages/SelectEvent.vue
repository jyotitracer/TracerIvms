<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Select Events</ion-title>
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
        <ion-searchbar v-model="searchQuery" placeholder="Search Events"></ion-searchbar>
        <ion-toggle  
          class="big-toggle" mode="md" @ionChange="toggleAllItems" :checked="allToggled"></ion-toggle>
      </div>
      
      <ion-list>
        <ion-item v-for="(page, index) in filteredItems" :key="index">
          <ion-toggle  
          class="big-toggle" mode="md" justify="space-between" v-model="page.checked" @ionChange="updateToggleStatus(page)">
            {{ page.eventname }}
          </ion-toggle>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import useNetwork from '@/services/networkService'; // Import the network service

import { defineComponent, onMounted, ref, computed } from 'vue';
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
import { fetchData } from "@/services/ApiService";
import { notifyReportFiltersChanged } from '@/services/reportFilterSync';
import storage from "@/services/storagefile";
import Constants from "@/common/constants";
import { Network } from '@capacitor/network';
import { showToast } from '@/services/toast'; // Import the toast utility function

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
    let isFirstTimeDataCall = true;  
     const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    const selectedItems = ref([]);
    const searchQuery = ref('');
    const allToggled = ref(false);

    const CallAPIForData = async () => {
  const params = { action: "0" };

 // Show loading controller
 loadingController.create({
    message: "Loading...",
    backdropDismiss: true // Makes the loading controller cancelable

  }).then(async loading => {
     let loadingPresented = false;
     if(isFirstTimeDataCall){
         await loading.present();
         loadingPresented = true;
    }

  // Fetch data using the fetchData function
  return fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Event_List, params)
    .then(async (response) => {
      const responsejson = response.data;

      if (response.status === 200) {
        const arrData = responsejson.arr_data;

        if (arrData && arrData.length > 0) {
          
          const storedItems = await storage.get('eventItems');

          console.log("storedItems",storedItems);
          
              const storedItemsMap = new Map(
                (storedItems || []).map((item) => [item.eventid, item.checked])
              );

          selectedItems.value = arrData.map(data => ({
                  eventid: data.event_id,
                  eventname: data.event_name,
                  checked:
                  storedItemsMap.has(data.event_id) // If stored, use stored 'checked' value
                    ? storedItemsMap.get(data.event_id)
                    : data.status === 1, // Otherwise, fallback to old logic
              }));

                 /* 🔥 IMPORTANT LOGIC */
                const anyChecked = selectedItems.value.some(item => item.checked);

                // If ALL are false → force ALL true
                if (!anyChecked) {
                  selectedItems.value.forEach(item => {
                    item.checked = true;
                  });
                }

                await storage.set('eventItems', selectedItems.value);
                notifyReportFiltersChanged();
                checkAllToggled();


        }
      } else if (response.status === 401) {
        console.error("Unauthorized:", responsejson.message);
      } else {
        console.error("Empty response data");
      }
    })
    .catch(error => {
          console.error("Error:", error);
        })
        .finally(async () => {
          // Dismiss the loading controller after the first API call only.
          // Later refreshes must not block the screen again.
          if (loadingPresented) {
            await loading.dismiss();
            loadingPresented = false;
          }
          isFirstTimeDataCall = false;
          return;
        });
    })
    .catch(error => {
      console.error("Error creating loading:", error);
    });
};


    const filteredItems = computed(() =>
      selectedItems.value.filter(item => 
        item.eventname.toLowerCase().includes(searchQuery.value.toLowerCase())
      )
    );

    const updateToggleStatus = async (page) => {
      const index = selectedItems.value.findIndex(item => item.eventid === page.eventid);
      if (index !== -1) {
        selectedItems.value[index].checked = page.checked;
        await storage.set('eventItems', selectedItems.value);
        notifyReportFiltersChanged();
        checkAllToggled();
      }
    };

    const checkAllToggled = () => {
      allToggled.value = selectedItems.value.every(item => item.checked);
    };

    onMounted(async () => {
      initNetworkListener();

      // const status = await Network.getStatus();
      // if (status.connected) {
        const storedItems = await storage.get('eventItems');
        console.log(storedItems);

        // Check if the count matches
        if (storedItems) {
          selectedItems.value = storedItems;
          isFirstTimeDataCall=false;
        }
        CallAPIForData();
      // } else {
      //   showToast();
      // }
    });

    return {
      selectedItems,
      searchQuery,
      allToggled,
      filteredItems,
      updateToggleStatus,
      isConnected, showReconnectedMessage, initNetworkListener

    }
  },

  methods: {
    async toggleAllItems(event) {
      const isChecked = event.detail.checked;
      this.allToggled = isChecked;
      this.selectedItems.forEach(item => {
        item.checked = isChecked;
      });
      await storage.set('eventItems', this.selectedItems);
      notifyReportFiltersChanged();
    },

    goBack() {
      this.$router.back();
    }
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
