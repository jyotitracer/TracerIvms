<template>
    <ion-page>
      <ion-header>
        <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="#" @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Set Layer</ion-title>
      </ion-toolbar>
      </ion-header>
      <ion-content fullscreen class="safe-bottom ion-padding">

    <!-- Radio Buttons for Map Types -->
    <div class="radio-group">
      <label class="radio-label">

        <input type="radio" value="roadmap" v-model="selectedMapType" />
        NORMAL
      </label>
     <label class="radio-label">

        <input type="radio" value="satellite" v-model="selectedMapType" />
        SATELLITE
      </label>
     <label class="radio-label">

        <input type="radio" value="hybrid" v-model="selectedMapType" />
        HYBRID
      </label>
     <label class="radio-label">

        <input type="radio" value="terrain" v-model="selectedMapType" />
        TERRAIN
      </label>
    </div>

   
      </ion-content>
    </ion-page>
  </template>
  
  <script lang="ts">
    import { IonButtons,IonBackButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
    import { defineComponent, onMounted } from 'vue';
    import { ref ,watch} from "vue";
    import storage from "@/services/storagefile";


    export default defineComponent({
      components: {
        IonContent,
        IonHeader,
        IonPage,
        IonTitle,
        IonToolbar,
        IonButtons,
        IonBackButton
      },
       setup(){
            let isFirstTimeDataCall = true;

        const selectedMapType = ref('roadmap');


              // Watch for changes in selectedMapType and save it to localStorage
              watch(selectedMapType, async (newType) => {
                await storage.set('mapType', newType);
              });

            

                  onMounted(async () => {
                            selectedMapType.value=await storage.get('mapType') ;

                  });


              return {
                selectedMapType,
              };
      },
      methods:
      {
                async goBack()
                {
                       // Navigate back to the previous page
                    this.$router.back();
                }
      },
    });
  </script>


<style scoped>
/* Container for the radio group */
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin: 8px 0;
}

.radio-label {
  display: flex;
  align-items: center;
  min-height: 58px;
  gap: 12px;
  margin: 0;
  padding: 0 15px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-radius: 14px;
  background: var(--app-surface, #ffffff);
  box-shadow: 0 4px 13px rgba(20, 54, 38, 0.045);
  color: var(--ion-text-color);
  font-size: 0.86rem;
  font-weight: 650;
  letter-spacing: 0.015em;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.radio-label:has(input:checked) {
  border-color: rgba(var(--ion-color-primary-rgb), 0.45);
  background: rgba(var(--ion-color-primary-rgb), 0.07);
  color: var(--ion-color-primary);
}

.radio-label input[type="radio"] {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
  margin: 0;
  accent-color: var(--ion-color-primary);
  cursor: pointer;
}


</style>