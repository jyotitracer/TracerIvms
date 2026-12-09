<template>
  <ion-page>

    <!-- 🔹 Header -->
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>About</ion-title>
      </ion-toolbar>
    </ion-header>

    <!-- 🌐 Network Status -->
    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>

    <div 
      v-if="isConnected && showReconnectedMessage" 
      class="network-status-bar connected"
    >
      Connected to Network
    </div>

    <!-- 🔹 Content -->
    <ion-content class="ion-padding safe-bottom">

      <!-- 📦 About Card -->
      <ion-card>

        <ion-card-header>
          <div class="row">
            <ion-icon class="about-icon" :icon="informationCircleOutline"></ion-icon>
            <div class="card-copy">
              <ion-card-title>Application Info</ion-card-title>
              <ion-card-subtitle>
                Details about app version & info
              </ion-card-subtitle>
            </div>
          </div>
        </ion-card-header>

        <ion-card-content>

          <!-- Version -->
          <div class="info-row">
            <span class="label">App Version</span>
            <span class="value">{{ appVersion }}</span>
          </div>

          <!-- Build Date -->
          <div class="info-row">
            <span class="label">Build Date</span>
            <span class="value">{{ formattedBuildDate }}</span>
          </div>

          <!-- Build / Git hash (only for real builds) -->
          <!-- <div v-if="gitHash !== 'dev'" class="info-row">
            <span class="label">Build</span>
            <span class="value">{{ gitHash }}</span>
          </div> -->

        </ion-card-content>
      </ion-card>

      <!-- 🔗 Links Card -->
      <ion-card>

        <ion-card-header>
          <div class="row">
            <ion-icon class="about-icon" :icon="globeOutline"></ion-icon>
            <div class="card-copy">
              <ion-card-title>Resources</ion-card-title>
              <ion-card-subtitle>
                Useful links and policies
              </ion-card-subtitle>
            </div>
          </div>
        </ion-card-header>

        <ion-card-content>

          <div 
            class="link-item"
            @click="openLink('http://tracer.co.in/Mobappprivacy.aspx')"
          >
            Privacy Policy
          </div>

          <div 
            class="link-item"
            @click="openLink('http://www.tracer.co.in/')"
          >
            Visit Website
          </div>

        </ion-card-content>
      </ion-card>

    </ion-content>

  </ion-page>
</template>


<style scoped>

/* Layout */
.row {
  display: flex;
  align-items: center;
  gap: 12px;
}

ion-card-header {
  padding-left: 24px;
  padding-right: 24px;
}

.card-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

/* Plain outline icons, no tinted background */
.about-icon {
  margin-inline-start: var(--app-spacing-8);
  font-size: 24px;
  color: var(--ion-color-primary);
}

/* Info Rows */
.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--app-border);
}

.label {
  color: var(--app-text-secondary);
  font-size: 14px;
}

.value {
  font-weight: 600;
}

/* Links */
.link-item {
  padding: 12px 0;
  color: var(--ion-color-primary);
  font-weight: 500;
  cursor: pointer;
  border-bottom: 1px solid var(--app-border);
}

/* Network */
.network-status-bar {
  background-color: #00875A;
  color: white;
  text-align: center;
  padding: 5px;
  font-size: 14px;
}

.network-status-bar.connected {
  background-color: green;
}

</style>


<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useNetwork from '@/services/networkService'
import { formatDate } from '@/utils/formatters'

// Ionic
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton
} from '@ionic/vue'

// Icons
import { globeOutline, informationCircleOutline } from 'ionicons/icons'

// Build info injected by Vite
const appVersion = __APP_VERSION__.replace(/\.0+$/, '')
const gitHash = __GIT_HASH__
const formattedBuildDate = formatDate(__BUILD_DATE__) || __BUILD_DATE__

// 🌐 Network
const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork()

// 🔙 Router
const router = useRouter()

// Lifecycle
onMounted(() => {
  initNetworkListener()
})

// 🔗 Open Link
const openLink = (url: string) => {
  window.open(url, '_blank')
}

// 🔙 Back
const goBack = () => {
  router.back()
}
</script>

