<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Set Homescreen</ion-title>
      </ion-toolbar>
    </ion-header>

    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   


<ion-content fullscreen class="safe-bottom">
  
      <ion-list class="home-list">

          <ion-card 
        v-for="(page, index) in selectedItems" 
        :key="index"
        class="home-card"
        :class="{ active: selectedIndex === index }"
        @click="toggleSelection(page, index)"
      >
        <ion-card-content class="card-row">
          <span>{{ page.title }}</span>

           <ion-icon v-if="selectedIndex === index" name="checkmark-circle" slot="end"></ion-icon>

        </ion-card-content>
      </ion-card>

      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script>
import useNetwork from '@/services/networkService'; // Import the network service

import { defineComponent, ref,watch,onBeforeUnmount ,onMounted} from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonIcon, IonButtons, IonBackButton,alertController
} from '@ionic/vue';
import storage from "@/services/storagefile";
import router from '@/router/index'; // Assuming your router file is named router.js
import { useRouter, useRoute } from 'vue-router';
import { checkmarkCircle } from 'ionicons/icons';


export default defineComponent({
  name: 'HomescreenPage',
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
    IonBackButton,alertController
  },
  setup() {
    let isFirstTimeDataCall = true;   const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    
    const selectedItems = ref([]);
    const selectedIndex = ref(null);
    const isChangedmenu= ref(false);
    const setPage=ref('');

    const initializeSelection = async () => {
      const storedMenu= await storage.get('selectedPage');
      const storedIndex = storedMenu
        ? selectedItems.value.findIndex(item => item.route === storedMenu.route)
        : -1;
      const defaultIndex = selectedItems.value.findIndex(item => item.route === '/today');

      selectedIndex.value = storedIndex !== -1 ? storedIndex : defaultIndex;
      selectedItems.value.forEach((item, index) => {
        item.selected = index === selectedIndex.value;
      });

      // if (selectedItems.value.length) {
      //   const defaultSelectedIndex = selectedItems.value.findIndex(item => item.selected);
      //   console.log("display",defaultSelectedIndex);
      //   if (defaultSelectedIndex !== -1) {
      //     selectedIndex.value = defaultSelectedIndex;
      //   }
      // }

    };

    const toggleSelection = async (page,index) => {
      const alert = await alertController.create({
            header: 'Change home screen?',
            message: 'Set ' + page.title + ' as your home screen?',
            buttons: [
              {
                text: 'No',
                role: 'cancel',
                handler: () => {
                // console.log('Cancelled');
                }
              },
              {
                text: 'Yes',
                handler: async () => {                
               
                  selectedIndex.value = index;
                  selectedItems.value.forEach((item, i) => item.selected = i === index);
                  isChangedmenu.value=true;

                  page.selected = true;

                  await storage.set('selectedPage', page);
                  await storage.set('selectedItem', page.route);
                await storage.set('pagename', page.title);
                await storage.set('pageid',page.pageid)


                   // Set the selected page and save it to storage
                   

                    // Navigate to the selected route

                    // Go back to the previous page after replacing the route
                   await router.back();


                        // Replace the route after back navigation
                        if (isChangedmenu.value) {
                                setPage.value=page;
                               // await router.replace(setPage.value.route);

                                }
                }
              }
            ]   
             });
          await alert.present();
      
    };

    const goBack = () => {
       router.back();
    };

    const loadItems = async () => {

      const loginDetails = await storage.get('login_data');
      const isFuelEnable = loginDetails.isFuel;

      if (isFuelEnable == 1) {
        selectedItems.value = [
          { title: 'Dashboard Today', route: '/today', selected: false, pageid:'1' },
          {title: 'Dashboard Month', route: '/month',selected: false, pageid:'2'},
          { title: 'Group', route: '/group', selected: false, pageid:'3' },
          { title: 'Map', route: `/mappage/0/0/[]`, selected: false, pageid:'4' },
          { title: 'Favourite', route: '/favpage', selected: false, pageid:'5' },
          { title: 'Event Report', route: '/eventreport',selected: false, pageid:'6' },
          { title: 'Fuel Report', route: '/fuelreport', selected: false, pageid:'7' },
          { title: 'Notification', route: '/notipage', selected: false , pageid:'8'},
          { title: 'Setting', route: '/settingpage' , selected: false , pageid:'9'},
      ];

      } else {
        selectedItems.value = [
          { title: 'Dashboard Today', route: '/today', selected: false, pageid:'1' },
          {title:  'Dashboard Month', route: '/month',selected: false, pageid:'2'},
          { title: 'Group', route: '/group', selected: false, pageid:'3' },
          { title: 'Map', route: `/mappage/0/0/[]`, selected: false, pageid:'4' },
          { title: 'Favourite', route: '/favpage', selected: false, pageid:'5' },
          { title: 'Event Report', route: '/eventreport',selected: false, pageid:'6' },
          { title: 'Notification', route: '/notipage', selected: false , pageid:'8'},
          { title: 'Setting', route: '/settingpage' , selected: false , pageid:'9'},
        ];
      }
      await initializeSelection();

    
    };

    loadItems();

    const router = useRouter();
    const route = useRoute();

  
    onMounted(()=>{
      initNetworkListener();

    });

    onBeforeUnmount(() => {
     
    });


    return {
      selectedItems,
      selectedIndex,
      toggleSelection,
      goBack,
      isConnected, showReconnectedMessage, initNetworkListener

    };


  },
  
});
</script>

<style scoped>

.home-card {
  margin: 8px 14px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.home-list {
  padding: 8px 0 16px;
  background: transparent;
}

.home-card.active {
  border-color: rgba(var(--ion-color-primary-rgb), 0.5);
  background: rgba(var(--ion-color-primary-rgb), 0.055);
  box-shadow: 0 0 0 2px rgba(var(--ion-color-primary-rgb), 0.08);
}

ion-list {
  padding: 8px 0;
  background: transparent;
}
ion-icon {
  font-size: 24px;
}

.network-status-bar {
  background-color:#D01526;
  color: white;
  text-align: center;
  padding: 5px;
  font-size: 14px;
}


.network-status-bar.connected {
  background-color: green;
}



.card-row {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 🔥 pushes check icon to right */
  width: 100%;
  min-height: 48px;
  padding: 5px 8px;
}

/* Title */
.card-row span {
  color: var(--ion-text-color);
  font-size: 0.9rem;
  font-weight: 650;
}

/* Check icon */
.check-icon {
  font-size: 22px;
  color: var(--ion-color-primary);
}

.home-card.active .card-row span {
  color: var(--ion-color-primary);
}

</style>
