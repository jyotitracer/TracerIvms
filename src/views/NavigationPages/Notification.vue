<!-- This Page is menu Notification Page. -->
<template>
<ion-content fullscreen class="safe-bottom">
    <ion-list v-if="selectedItems.length > 0" style="margin-bottom: 40px;">
      <ion-card v-for="(page, index) in selectedItems" :key="index" class="notification-card" :class="{ selected: page.selected }">
        <ion-card-content>
          <div class="item-content">
            <div class="text">{{ page.msg }}</div>
            <div class="separator"></div>
            <div class="action-buttons">
                <ion-button fill="clear" class="share-button" aria-label="Share notification" @click="shareItem(page.msg)">
                  <ion-icon name="share-outline" aria-hidden="true"></ion-icon>
                </ion-button>
                <ion-checkbox v-model="page.selected" class="large-checkbox" aria-label="Select notification"></ion-checkbox>
              </div>
          </div>
        </ion-card-content>
      </ion-card>
    </ion-list>


     <!-- Display this text when the list is empty -->
     <div v-else class="empty-notification">
      Notifications not available
    </div>

     <!-- 🔥 FIXED BOTTOM BUTTON BAR -->
  <div v-if="selectedItems.length > 0" class="bottom-action-bar">
    <ion-button expand="block" @click="confirmDeleteAll" class="footer-button">
      Delete All
    </ion-button>
    <ion-button expand="block" @click="confirmDeleteSelected" class="footer-button">
      Delete Selected
    </ion-button>
  </div>

   
  </ion-content>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import {
  IonContent,
  IonList,
  IonCard,
  IonCardContent,
  IonCheckbox,
  IonButton,
  IonIcon,
  loadingController,
  alertController,
  useBackButton,
} from '@ionic/vue';
import Constants from "@/common/constants";
import { fetchData } from "@/services/ApiService";
import storage from "@/services/storagefile";
import { showToast,showToastMessage } from '@/services/toast';
import { onMounted,computed } from 'vue';
import { Share } from '@capacitor/share';
import router from '@/router/index'; // Assuming your router file is named router.js
import {  selectedPage } from '@/services/userstate'; // Import the global state


export default defineComponent({
  components: {
    IonContent,
    IonList,
    IonCard,
    IonCardContent,
    IonCheckbox,
    IonButton,
    IonIcon,
  },
  setup() {
    let isFirstTimeDataCall = true;  
    
    const selectedItems = ref([]);

    const loadItemsFromStorage = async () => {
      try {
        const storedItems = await storage.get('selectedItems');
        if (storedItems) {
          selectedItems.value = storedItems;
          isFirstTimeDataCall=false;
        }
      } catch (error) {
        console.error('Error loading items from storage:', error);
      }
    };

    const fetchDataFromAPI = async () => {
      const loading = await loadingController.create({
        message: 'Loading...',
        backdropDismiss: true,
      });

      try {
        if(isFirstTimeDataCall){ 
          await loading.present();
    }

        const lastRecId = storage.get('last_rec_id') || '0';
        const params = { lst_rec_id: lastRecId };

        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Noti, params);

        if (response.status === 200) {
          const responsejson = response.data;
          const fetchedItems = responsejson.arr_data.map(item => ({
            rec_id: item.rec_id,
            msg: item.msg,
            selected: false,
          }));

          if (fetchedItems.length > 0) {
            const lastRecId = responsejson.arr_data[0].rec_id;
            storage.set('last_rec_id', lastRecId);
            await storage.set('selectedItems', fetchedItems);
            await loadItemsFromStorage();
          } else {
            console.warn('Empty response data');
          }

                  await loading.dismiss();   

        } else {
          console.error(`API Error: ${response.status}`);
         // showToastMessage('Error fetching data. Please try again.');
        }
      } catch (error) {
        console.error('Error fetching data:', error);
       // showToastMessage('Error fetching data. Please check your connection.');
      } finally {
         if(isFirstTimeDataCall){
        await loading.dismiss();   
 }
      }
    };

    const shareItem = async (msg: string) => {
      try {
        await Share.share({
          title: 'Share Notification',
          text: `Check out this notification: ${msg}`,
          dialogTitle: 'Share Notification',
        });
      } catch (error) {
        console.error('Error sharing:', error);
        showToastMessage('Unable to share this notification.');
      }
    };


    const confirmDeleteAll = async () => {
      const alert = await alertController.create({
        header: 'Alert',
        message: 'Do you want to delete all notifications?',
        buttons: [
          {
            text: 'No',
            role: 'cancel',
            cssClass: 'red-button', // Add a CSS class for styling

          },
          {
            text: 'Yes',
            handler: () => {
              selectedItems.value = [];
              storage.set('selectedItems', []);
              showToastMessage('All notifications deleted.');
            },
            cssClass: 'red-button', // Add a CSS class for styling

          },
        ],
      });
      await alert.present();
    };

    // Computed property to check if at least one item is selected
    const isAnyNotificationSelected = computed(() => {
      return selectedItems.value.some(item => item.selected);
    });

    const confirmDeleteSelected = async () => {


      if (!isAnyNotificationSelected.value) {
        alertController.create({
          header: 'Alert',
          message: 'Please select at least one notification to delete.',
          buttons: ['OK']
        }).then(alert => alert.present());
        return;
      }

      const alert = await alertController.create({
        header: 'Alert',
        message: 'Do you want to delete the selected notifications?',
        buttons: [
          {
            text: 'No',
            role: 'cancel',
            cssClass: 'red-button', // Add a CSS class for styling

          },
          {
            text: 'Yes',
            handler: () => {
              selectedItems.value = selectedItems.value.filter(item => !item.selected);
              storage.set('selectedItems', selectedItems.value);
              showToastMessage('Selected notifications deleted.');
            },
            cssClass: 'red-button', // Add a CSS class for styling

          },
        ],
      });
      await alert.present();
    };

    onMounted(()=>{
    useBackButton(9999, async () => {
      const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');
            });
            
            loadItemsFromStorage();
            fetchDataFromAPI();

    });

    return {
      selectedItems,
      fetchDataFromAPI,
      shareItem,
      confirmDeleteAll,
      confirmDeleteSelected,
      isAnyNotificationSelected,

    };
  },
});
</script>


<style scoped>

/* Bottom fixed action bar */
.bottom-action-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: row;        /* ✅ SINGLE LINE */
  justify-content: center;    /* ✅ CENTER BOTH BUTTONS */
  align-items: center;
  gap: 8px;
  padding: 9px 12px calc(9px + env(safe-area-inset-bottom));
  border-top: 1px solid rgba(255, 255, 255, 0.18);
  background: #173c2c;
  box-shadow: 0 -7px 20px rgba(13, 39, 27, 0.15);
  z-index: 100;
}

/* Control button width */
.footer-button {
  flex: 1;                    /* ✅ equal width */
  max-width: 220px;           /* keeps them centered */
  --background: rgba(255, 255, 255, 0.1);
  --background-hover: rgba(255, 255, 255, 0.18);
  --border-radius: 11px;
  --color: #ffffff;
  --ripple-color: rgba(255, 255, 255, 0.5);
  --box-shadow: none;
  min-height: 42px;
  margin: 0;
  font-size: 0.82rem;
  font-weight: 650;
  text-transform: none;
  justify-content: center;
  align-items: center;
}

.footer-button:last-child {
  --background: var(--ion-color-primary);
  --box-shadow: 0 3px 10px rgba(var(--ion-color-primary-rgb), 0.26);
}


.large-checkbox {
  --size: 22px; /* Adjust this value to increase or decrease the checkbox size */
}
.red-button {
  --color:var(--ion-color-primary); /* Text color */
  --background: transparent; /* Background color (optional) */
}

.empty-notification {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 55vh;
  margin: 16px;
  padding: 24px;
  border: 1px dashed var(--app-border, rgba(var(--ion-color-primary-rgb), 0.2));
  border-radius: 18px;
  background: var(--app-surface, #ffffff);
  font-size: 0.92rem;
  color: var(--app-text-muted, #66736b);
}

.notification-card {
  margin: 10px 14px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-radius: 15px;
  background: var(--app-surface, #ffffff);
  box-shadow: 0 5px 16px rgba(20, 54, 38, 0.055);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.notification-card.selected {
  border-color: rgba(var(--ion-color-primary-rgb), 0.5);
  box-shadow: 0 0 0 2px rgba(var(--ion-color-primary-rgb), 0.08);
}

.notification-card ion-card-content {
  padding: 0;
}

.item-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  position: relative;
}

.text {
  flex: 1;
  padding: 14px 14px 12px;
  word-wrap: break-word;
  white-space: normal;
  color: var(--ion-text-color);
  font-size: 0.88rem;
  line-height: 1.45;
}

.separator {
  width: 100%;
  height: 1px;
  background-color: var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 2px 10px;
}

.share-button {
  --color: var(--ion-color-primary);
  --border-radius: 12px;
  --padding-start: 0;
  --padding-end: 0;
  width: 46px;
  height: 46px;
  margin: 0;
}

.share-button ion-icon {
  font-size: 25px;
}

.large-checkbox {
  --size: 18px;
  --checkbox-background-checked: var(--ion-color-primary);
  --border-color-checked: var(--ion-color-primary);
}

ion-list {
  padding: 2px 0 100px;
  margin-bottom: 0 !important;
  background: transparent;
}

@media (max-width: 360px) {
  .footer-button {
    font-size: 0.74rem;
  }
}


</style>
