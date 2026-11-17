<!-- This Page is menu Favourite Page. -->

<template>
<ion-content fullscreen class="safe-bottom">
    <div class="page-heading">
      <h1>Favorite vehicles</h1>
      <p>Your fleet shortcuts <span v-if="vehicles.length">· {{ vehicles.length }}</span></p>
    </div>
    <ion-list v-if="vehicles.length > 0">
      <template v-for="(vehicle, index) in vehicles" :key="vehicle.id">
        <div class="favorite-card">
          <VehicleItem
            :vehicle="vehicle"
            :isFavorite="isFavorite(vehicle)"
            @click="navigateToPage(vehicle.veh_id, vehicle.veh_no,vehicle)"
            v-long-press="() => openActionSheet(vehicle, index)"
          />
        </div>
      </template>
    </ion-list>
    
    <!-- Display message when the list is empty -->
    <div v-else class="empty-message">
      <div class="empty-icon">☆</div>
      <h2>No favorites yet</h2>
      <p>Open a group, then long-press a vehicle to add it to your favorite list.</p>
    </div>

    <ion-action-sheet
      v-if="showActionSheet"
      :is-open="showActionSheet"
      :buttons="actionSheetButtons"
      @did-dismiss="showActionSheet = false"
    />

  
  </ion-content>
</template>


<script>
import { defineComponent, ref, onMounted, onUnmounted } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonBackButton,
  IonButtons,
  IonActionSheet,
  alertController,
  useBackButton,
  onIonViewWillLeave,
  onIonViewDidLeave,
  onIonViewWillEnter,
  onIonViewDidEnter
} from '@ionic/vue';
import VehicleItem from '@/components/VehicleCustomeItem.vue';
import router from '@/router/index';
import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import {  selectedPage } from '@/services/userstate'; // Import the global state
import { App } from '@capacitor/app';

export default defineComponent({
  name: 'Favourite',
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    VehicleItem,
    IonBackButton,
    IonButtons,
    IonActionSheet,
    alertController
  },
  setup() {
    let isFirstTimeDataCall = true; 
      const vehicles = ref([]);
    const showActionSheet = ref(false);
    const actionSheetButtons = ref([]);
    const vehicleToRemove = ref(null);
    let backButtonListener;

    const navigateToPage = async (veh_id,veh_no,vehicle) => {
      await storage.set('selectedVeh',JSON.stringify(vehicle));
      await storage.set('SelectGroup',vehicle.groupname);

      //router.push({ name: 'VehcileMapInfoTripPage', params: { vehicleId: veh_id, vehicleName:veh_no } });
          router.push(`/vehtabs/${veh_id}/${veh_no}/${vehicle.groupname}/map`);

    };

    const goBack = () => {
      router.back();
    };

    const isFavorite = (vehicle) => {
  const favExists = true;
  return favExists;
};

    const loadFavoritesAndSetVehicles = async () => {
      try {
        const storedFavorites = await storage.get(Constants.storageValue.Key_Fav_data);
        const storedValues = await storage.get(Constants.storageValue.Key_GroupAPI_v1);


        const favorite = storedFavorites.map(fav => fav);


          console.log("Favorite IDs:", favorite);

         
          vehicles.value = [...favorite];
          

      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    };

    const removeVehicle = async (vehicle, index) => {
      try {
        // Remove vehicle from vehicles array
        vehicles.value.splice(index, 1);

        // Update the storage
        await storage.set(Constants.storageValue.Key_Fav_data, vehicles.value);
        console.log('Vehicle removed and storage updated.');
      } catch (error) {
        console.error('Error removing vehicle:', error);
      }
    };

    const openActionSheet = (vehicle, index) => {
      vehicleToRemove.value = { vehicle, index };
      actionSheetButtons.value = [
        {
          text: 'Remove from Favorites',
          handler: async () => {
            const alert = await alertController.create({
              message: 'Do you want to remove this vehicle from favorites?',
              buttons: [
                {
                  text: 'Yes',
                  handler: async () => {
                    removeVehicle(vehicleToRemove.value.vehicle, vehicleToRemove.value.index);
                    showActionSheet.value = false;
                  }
                },
                {
                  text: 'No',
                  role: 'cancel',
                }
              ]
            });
            await alert.present();
          }
        },
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ];
      showActionSheet.value = true;
    };

    onMounted(async () => {
      useBackButton(9999, async () => {

                   if (showActionSheet.value) {
                          // Close ActionSheet if open
                          showActionSheet.value = false;
                        }

           const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');
            });

             backButtonListener = await App.addListener('backButton', ({ canGoBack }) => {
          console.log('🚫 Hardware back button pressed — blocking default');
          // Simply return without navigating back
          // e.g., you could show a toast instead

                          //  showToastMessage("app back");
          });
      loadFavoritesAndSetVehicles();
    });

    onUnmounted(()=>{
              if (backButtonListener) backButtonListener.remove();

    });


  
    return {
      vehicles,
      navigateToPage,
      goBack,
      isFavorite,
      showActionSheet,
      actionSheetButtons,
      openActionSheet,
      vehicleToRemove
    };
  },
});
</script>

<style scoped>

.page-heading {
  padding: 18px 20px 10px;
}

.page-heading h1 {
  margin: 0;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1.4rem;
  font-weight: 700;
}

.page-heading p {
  margin: 5px 0 0;
  color: var(--app-text-muted);
  font-size: 0.85rem;
}

ion-list {
  padding: 0 0 12px;
  background: transparent;
}

.favorite-card {
  margin: 8px 16px 12px;
  padding: 6px 8px;
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-card);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

ion-item {
  --inner-padding-top: 0;
  --inner-padding-bottom: 0;
  --background: transparent;
  --border-color: transparent;
}

.empty-message {
  display: flex;
  min-height: 48vh;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin: 18px 20px;
  padding: 28px 24px;
  border: 1px dashed var(--app-border);
  border-radius: var(--app-radius-card);
  background: var(--app-surface);
  color: var(--app-text-muted);
  text-align: center;
}

.empty-icon {
  display: grid;
  width: 58px;
  height: 58px;
  place-items: center;
  border-radius: 20px;
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--ion-color-primary);
  font-size: 2rem;
}

.empty-message h2 {
  margin: 16px 0 6px;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
}

.empty-message p {
  max-width: 280px;
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
}

</style>
