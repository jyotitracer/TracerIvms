 <template>
 

    <!-- 🔹 Content -->
    <ion-content class="ion-padding settings-content">
      <div class="page-heading">
        <h1>Settings</h1>
        <p>Personalize your fleet experience</p>
      </div>

      <!-- 🚗 Vehicle Status -->
      
      <ion-card>
        <ion-card-header @click="navigateTo('1')">
          <div class="row-between">
            <div class="row">
              <div class="icon-box">
                <ion-icon :icon="colorPaletteOutline"></ion-icon>
              </div>
              <div class="setting-copy">
                <ion-card-title>Vehicle Status Color</ion-card-title>
                <ion-card-subtitle>
                  Define status colors
                </ion-card-subtitle>
              </div>
            </div>
            <ion-icon :icon="chevronForwardOutline" class="forword_icon"></ion-icon>

          </div>
        </ion-card-header>
      </ion-card>

      <!-- 🔔 Notification -->
     
          <ion-card>
        <ion-card-header  @click="navigateTo('2')">
          <div class="row-between">
            <div class="row">
              <div class="icon-box">
                <ion-icon :icon="notificationsOutline"></ion-icon>
              </div>
              <div class="setting-copy">
                <ion-card-title>Event Notification</ion-card-title>
                <ion-card-subtitle>
                  Push alerts
                </ion-card-subtitle>
              </div>
            </div>

            <ion-icon :icon="chevronForwardOutline" class="forword_icon"></ion-icon>
          </div>
        </ion-card-header>
      </ion-card>

      <!-- 🏠 Home Screen -->
      <ion-card>
        <ion-card-header  @click="navigateTo('3')">
          <div class="row-between">
            <div class="row">
              <div class="icon-box">
                <ion-icon :icon="gridOutline"></ion-icon>
              </div>
              <div class="setting-copy">
                <ion-card-title>Select Homescreen</ion-card-title>
                <ion-card-subtitle>
                 choose default view
                </ion-card-subtitle>
              </div>
            </div>

            <ion-icon :icon="chevronForwardOutline" class="forword_icon"></ion-icon>
          </div>
        </ion-card-header>

        <!-- <ion-card-content>
          <div class="home-scroll">

            <div 
              class="home-card"
              @click="selectedHome='map'"
            >
              <span>Dashboard</span>
            </div>

            <div 
              class="home-card"
              @click="selectedHome='analytics'"
            >
              <span>Group</span>
            </div>

            <div 
              class="home-card"
              @click="selectedHome='fleet'"
            >
              <span>Map</span>
            </div>

          </div>
        </ion-card-content> -->
      </ion-card>

      <!-- ℹ️ About -->
      <ion-card button>
        <ion-card-header  @click="navigateTo('4')">
          <div class="row-between">
            <div class="row">
              <div class="icon-box">
                <ion-icon :icon="informationCircleOutline"></ion-icon>
              </div>
              <div class="setting-copy">
                <ion-card-title>About</ion-card-title>
                <ion-card-subtitle>
                
                </ion-card-subtitle>
              </div>
            </div>

            <ion-icon :icon="chevronForwardOutline" class="forword_icon"></ion-icon>
          </div>
        </ion-card-header>
      </ion-card>

     

    </ion-content>


</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  menuOutline,
  addOutline,
  mapOutline,
  analyticsOutline,
  carOutline,
  settingsOutline,
  colorPaletteOutline,
  notificationsOutline,
  gridOutline,
  chevronForwardOutline,
  informationCircleOutline
} from 'ionicons/icons'
import Constants from '@/common/constants'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonIcon, useBackButton } from '@ionic/vue';
import router from '@/router/index'; // Assuming your router file is named router.js
import { onMounted } from 'vue';
import {  selectedPage } from '@/services/userstate'; // Import the global state



   let isFirstTimeDataCall = true;   const navigateTo = (pageName) => {
    // Navigate to the selected page
    console.log("Navigating to", pageName);
    if(pageName==='1')
    {
      router.push('/vehstatus');
    }else if(pageName==='2')
    {
      router.push('/eventnoti');

    }else  if(pageName==='3')
    {
      router.push('/sethome');

    }else if(pageName==='4')
    {
      router.push('/about');

    }
    // Use router navigation here to navigate to the page
  };


const statusColors = {
  active: Constants.Veh_color.Key_Active_Color,
  stopped: Constants.Veh_color.key_Stopped_Color,
  offline: Constants.Veh_color.Key_Offline_Color,
   idle: Constants.Veh_color.Key_Idle_Color,
    towing: Constants.Veh_color.Key_Towing_Color
}

  onMounted(()=>{
    useBackButton(9999, async () => {
           const title='';
            const pageid='';
            const path='';
            selectedPage.value = { title, pageid,path }; // Update the shared state

            router.replace('/today');
            });
  });
</script>

<style scoped>

/* Layout */
.settings-content {
  --padding-start: 16px;
  --padding-end: 16px;
}

.page-heading {
  padding: 6px 4px 14px;
}

.page-heading h1 {
  margin: 0;
  color: var(--ion-text-color);
  font-size: 1.45rem;
  font-weight: 700;
}

.page-heading p {
  margin: 5px 0 0;
  color: var(--app-text-muted);
  font-size: 0.875rem;
}

ion-card {
  box-sizing: border-box;
  width: 100%;
  margin: 10px 0;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-card);
  box-shadow: var(--app-shadow);
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.settings-content > ion-card:last-of-type {
  margin-bottom: 0;
}

ion-card:active {
  transform: scale(0.99);
  border-color: rgba(var(--ion-color-primary-rgb), 0.35);
}

ion-card-header {
  cursor: pointer;
  padding: 16px 24px;
}

.row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.setting-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.row-between {
  display: flex;
  justify-content: space-between;
  align-items:  center;
}

/* Title */
.title {
  font-size: 22px;
  font-weight: bold;
}
.subtitle {
  font-size: 14px;
  color: gray;
}

/* ✅ ICON BACKGROUND FIX */
.icon-box {
  width: 42px;
  height: 42px;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-box ion-icon {
  font-size: 22px;
  color: var(--ion-color-primary);
}

.forword_icon{
  font-size: 22px;
  color: var(--app-text-muted);
  transition: transform 0.18s ease, color 0.18s ease;
}

ion-card:active .forword_icon {
  transform: translateX(3px);
  color: var(--ion-color-primary);
}

/* Status Grid */
.status-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.status-item {
  text-align: center;
  font-size: 12px;
}

.dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  margin: auto;
}


.add {
  border: 1px dashed gray;
  padding: 10px;
}

/* Chips */
.chip-container {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* Home Scroll */
.home-scroll {
  display: flex;
  gap: 10px;
  overflow-x: auto;
}

.home-card {
  min-width: 120px;
  height: 80px;
  background: #eee;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-card.active {
  border: 2px solid var(--ion-color-primary);
}

/* Logout */
.logout {
  text-align: center;
  margin-top: 20px;
}

</style>