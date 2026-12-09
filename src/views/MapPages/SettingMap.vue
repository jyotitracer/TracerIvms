<template>
  <ion-page>
 <ion-header>
        <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="#" @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Map Settings</ion-title>
      </ion-toolbar>
      </ion-header>

      <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   


<ion-content fullscreen class="safe-bottom">
          <ion-list class="settings-list">
            <ion-item button detail="true" class="settings-item" @click="navigateToPage('maplayer')">
              <ion-label>
                <h2>Select Map Layer</h2>
                <p>Choose the map style displayed on the map.</p>
              </ion-label>
            </ion-item>
            <ion-item button detail="true" class="settings-item" @click="navigateToPage('vehistatus')">
              <ion-label>
                <h2>Vehicle Status Clustering</h2>
                <p>Choose which vehicle statuses appear on the map.</p>
              </ion-label>
            </ion-item>
            <ion-item button detail="true" class="settings-item" @click="navigateToPage('zoomlevel')">
              <ion-label>
                <h2>Clustering Zoom Level</h2>
                <p>Set the zoom level used for vehicle clustering.</p>
              </ion-label>
            </ion-item>
            <ion-item button detail="true" class="settings-item" @click="navigateToPage('sethomeloc')">
              <ion-label>
                <h2>Home Location</h2>
                <p>Set the default map location and zoom.</p>
              </ion-label>
            </ion-item>
           
          </ion-list>
    
    </ion-content>
  </ion-page>
  </template>
  
  <script lang="ts">
  import useNetwork from '@/services/networkService'; // Import the network service

  import { onMounted, ref } from 'vue';
  import { IonItem, IonList, IonPage, IonToolbar, IonHeader, IonTitle, IonContent, IonBackButton, IonButton, IonButtons, IonLabel } from '@ionic/vue';
  import router from '@/router/index'; // Assuming your router file is named router.js
  
  export default {
  components: {
    IonItem,
    IonButton,IonButtons,
    IonList,
    IonPage,
    IonToolbar,
    IonHeader,
    IonTitle,
    IonContent,
    IonBackButton,
    IonLabel
  },
  setup() {
    let isFirstTimeDataCall = true;   
  
    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service

    onMounted(()=>{
      initNetworkListener();

    });

    // Navigation function
    const navigateToPage = (pageName) => {
      // Navigate to the selected page
      console.log("Navigating to", pageName);
      if(pageName==='maplayer')
      {
        router.push('/maplayer');
      }else if(pageName==='vehistatus')
      {
        router.push('/statusofvehi');
  
      }else  if(pageName==='zoomlevel')
      {
        router.push('/setzoom');
  
      }else if(pageName==='sethomeloc')
      {
        router.push('/sethomemap');
  
      }
      // Use router navigation here to navigate to the page
    };
  
    const goBack=()=>{
      router.back();
    };
  return {
        navigateToPage,
        goBack,
        isConnected, showReconnectedMessage, initNetworkListener

      };
    }
  };
  </script>

  <style scoped>
  .settings-list {
    padding: 8px 14px 16px;
    background: transparent;
  }

  .settings-item {
    --background: var(--app-surface, #ffffff);
    --border-radius: var(--app-radius-16);
    --inner-padding-end: 14px;
    --padding-start: 14px;
    --min-height: 72px;
    margin: 8px 0;
    border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
    border-radius: var(--app-radius-16);
    box-shadow: none;
  }

  .settings-item h2 {
    margin: 0;
    color: var(--ion-text-color);
    font-size: 0.88rem;
    font-weight: 700;
  }

  .settings-item p {
    margin: 5px 0 0;
    color: var(--app-text-muted, #66736b);
    font-size: 0.74rem;
    line-height: 1.35;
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
  