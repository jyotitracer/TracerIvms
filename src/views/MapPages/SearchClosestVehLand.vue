<template>
    <ion-page>
      <ion-header>
        <ion-toolbar>
          <ion-buttons slot="start">
            <ion-back-button default-href="#" @click="goBack"></ion-back-button>
          </ion-buttons>
          <ion-title>Search Landmark</ion-title>
        </ion-toolbar>
      </ion-header>
  
      <!-- Network Status Bar -->
      <div v-if="!isConnected" class="network-status-bar">
        No Network Connection
      </div>
      <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
        Connected to Network
      </div>   
  
<ion-content fullscreen class="safe-bottom">
        <!-- Search Bar -->
        <ion-searchbar 
          class="landmark-search"
          placeholder="Search for a landmark" 
          v-model="searchQuery" 
          @ionInput="onSearch"
          debounce="500" 
        ></ion-searchbar>
  
        <!-- Autocomplete List -->
        <ion-list v-if="searchResults.length > 0" class="landmark-results">
          <ion-item 
            v-for="landmark in searchResults" 
            :key="landmark.place_id"
            button
            detail="false"
            class="landmark-result"
            @click="selectLandmark(landmark)"
          >
            <ion-label>
              <h2>{{ landmark.name }}</h2>
              <p>{{ landmark.formatted_address }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
  
        <!-- No Results Found Message -->
        <div v-else-if="searchQuery.length > 2" class="landmark-empty-state">
          <strong>No landmarks found</strong>
          <span>Try a different search.</span>
        </div>
      </ion-content>
    </ion-page>
  </template>
  
  <script>
  import useNetwork from '@/services/networkService';
  import { onMounted, onUnmounted, ref } from 'vue';
  import Constants from '@/common/constants';
  import router from '@/router/index';
import storage from '@/services/storagefile';

  
  import {
    IonButtons,
    IonBackButton,
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,IonSearchbar,IonLabel,IonList,IonItem
  } from '@ionic/vue';
  import { getPlaceApi } from "@/services/ApiService"; // Import the getPlaceApi service
  
  export default {
    name: 'SearchLandmark',
    components: {
      IonContent,
      IonHeader,
      IonPage,
      IonTitle,
      IonToolbar,
      IonButtons,
      IonBackButton,
      IonSearchbar,IonLabel,IonList,IonItem
    },
    setup() {
    let isFirstTimeDataCall = true;     const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork();
      const searchQuery = ref('');
      const searchResults = ref([]);
  
      const onSearch = async (event) => {
        const query = event.target.value.trim();
  
        // Only make API request if query length is 3 or more characters
       // Only make API request if query length is 3 or more characters
      if (query.length > 2) {
        try {
          const data = await getPlaceApi(query);
                  console.log("Place Results:", data);

        let places = [];

            if (Array.isArray(data)) {
              places = data;
            } else if (data?.results && Array.isArray(data.results)) {
              places = data.results;
            }

            searchResults.value = places.map(result => {
              const loc = result.geometry?.location;
              const lat = typeof loc?.lat === 'function' ? loc.lat() : loc?.lat;
              const lng = typeof loc?.lng === 'function' ? loc.lng() : loc?.lng;

              return {
                name: result.name || 'Unnamed place',
                formatted_address: result.formatted_address || '',
                place_id: result.place_id || Math.random().toString(),
                geometry: { lat, lng }
              };
            });


        } catch (error) {
          console.error('Error fetching places:', error);
          searchResults.value = [];
        }
      } else {
        searchResults.value = [];
      }
    };
      
  
      const selectLandmark = async (landmark) => {
        // When a landmark is selected, log the lat/lon and navigate back
        const lat = landmark.geometry.lat;
        const lng = landmark.geometry.lng;
        console.log('Selected closest Landmark:', landmark,lat,lng);
      if (lat && lng) {  
            await storage.set('Near_landmark_lat',lat);
            await storage.set('Near_landmark_lng',lng);
            await storage.set('Near_landmark_address',landmark.formatted_address);

      } else {
          console.warn('Invalid landmark coordinates:', landmark);
        }

  
  
        router.push('/nearestvehicle');
        
      };
  
      onMounted(() => {
        initNetworkListener();
      });
      onUnmounted(()=>{
        searchQuery.value='';
      })
  
      return {
        searchQuery,
        searchResults,
        onSearch,
        selectLandmark,
        isConnected,
        showReconnectedMessage,
        initNetworkListener
      };
    },
    methods: {
      async goBack() {
        router.back();
      }
    }
  };
  </script>
  
  <style scoped>
  .landmark-search {
    padding: 12px 14px 8px;
    --background: var(--app-surface, #ffffff);
    --border-radius: 14px;
    --box-shadow: 0 4px 14px rgba(20, 54, 38, 0.07);
    --color: var(--ion-text-color);
    --icon-color: var(--ion-color-primary);
    --placeholder-color: var(--app-text-muted, #66736b);
    --placeholder-opacity: 1;
  }

  .landmark-results {
    padding: 0 14px 16px;
    background: transparent;
  }

  .landmark-result {
    --background: var(--app-surface, #ffffff);
    --border-radius: 14px;
    --inner-padding-end: 14px;
    --padding-start: 14px;
    --min-height: 72px;
    margin: 8px 0;
    border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.1));
    border-radius: 14px;
    box-shadow: 0 4px 13px rgba(20, 54, 38, 0.05);
  }

  .landmark-result h2 {
    margin: 0;
    color: var(--ion-text-color);
    font-size: 0.88rem;
    font-weight: 700;
  }

  .landmark-result p {
    margin: 5px 0 0;
    color: var(--app-text-muted, #66736b);
    font-size: 0.75rem;
    line-height: 1.35;
  }

  .landmark-empty-state {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin: 12px 14px;
    padding: 22px 14px;
    border: 1px dashed var(--app-border, rgba(var(--ion-color-primary-rgb), 0.2));
    border-radius: 14px;
    color: var(--app-text-muted, #66736b);
    font-size: 0.8rem;
    text-align: center;
  }

  .landmark-empty-state strong {
    color: var(--ion-text-color);
    font-size: 0.9rem;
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
  