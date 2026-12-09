<template>
  <ion-page>
    <ion-content class="login-content no-safe-area" :scroll="true">
      <div v-if="!isConnected" class="network-status-bar">
        No Network Connection
      </div>
      <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
        Connected to Network
      </div>

      <div class="login-shell">
        <form @submit.prevent="login" id="container" class="login-card" novalidate>
          <div class="login-logo-wrap">
            <ion-img src="/new_logo.gif" alt="Tracer" class="login-logo"></ion-img>
          </div>

          <!-- Username -->
          <div class="field-group">
            <ion-input
              class="login-field"
              mode="md"
              label="Username"
              label-placement="floating"
              fill="outline"
              v-model="usernamefield"
              type="text"
              autocomplete="username"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="next"
              :class="{ 'ion-invalid ion-touched': usernameError }"
              @ionInput="clearFieldError()"
            >
              <ion-icon slot="start" :icon="personOutline" aria-hidden="true"></ion-icon>
            </ion-input>
            <p v-if="usernameError" class="field-error" role="alert">{{ usernameError }}</p>
          </div>

          <!-- Password -->
          <div class="field-group">
            <ion-input
              class="login-field"
              mode="md"
              label="Password"
              label-placement="floating"
              fill="outline"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              enterkeyhint="go"
              @ionInput="clearFieldError()"
            >
              <ion-icon slot="start" :icon="lockClosedOutline" aria-hidden="true"></ion-icon>
              <ion-button
                slot="end"
                type="button"
                fill="clear"
                class="password-toggle"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <ion-icon
                  :icon="showPassword ? eyeOffOutline : eyeOutline"
                  aria-hidden="true"
                ></ion-icon>
              </ion-button>
            </ion-input>
          </div>

          <!-- Login / API message -->
          <p v-if="loginMessage" class="login-message" role="alert">
            <ion-icon :icon="alertCircleOutline" aria-hidden="true"></ion-icon>
            <span>{{ loginMessage }}</span>
          </p>

          <p class="forgot-row">
            <a href="#" role="button" @click.prevent="showForgotPasswordHelp">Forgot password?</a>
          </p>

          <p v-if="supportMessage" class="login-message info" role="status">
            <ion-icon :icon="informationCircleOutline" aria-hidden="true"></ion-icon>
            <span>{{ supportMessage }}</span>
          </p>

          <div class="login-action">
            <ion-button class="login-submit" type="submit" expand="block">
              Login
            </ion-button>
          </div>
        </form>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { App } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { IonInput, IonContent, IonButton, IonPage, IonImg, IonIcon, loadingController } from '@ionic/vue';
import {
  alertCircleOutline,
  eyeOffOutline,
  eyeOutline,
  informationCircleOutline,
  lockClosedOutline,
  personOutline,
} from 'ionicons/icons';
import { registerPushNotifications } from '@/services/pushNotifications';
import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import { ReqGetDoaminName,ReqLogin_withoutTok, fetchData, getApiStatusMessage } from '@/services/ApiService';
import { Network } from '@capacitor/network';
import { showToastMessage } from '@/services/toast';
import router from '@/router/index'; // Assuming your router file is named router.js
import useNetwork from '@/services/networkService'; // Import the network service
import { display } from 'html2canvas/dist/types/css/property-descriptors/display';
import { username, selectedPage,isFuelEnabled } from "@/services/userstate"; // Import the global state
import { storeStatusColorsFromApi } from '@/services/statusColors';

export default {
  components: {
    IonInput, IonContent, IonButton, IonPage, IonImg, IonIcon
  },
  setup() {

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service
    

    const usernamefield = ref('');
    const password = ref('');
    const showPassword = ref(false);
    const usernameError = ref('');
    const loginMessage = ref('');
    const supportMessage = ref('');
    let backButtonListener: { remove: () => void } | null = null;
   // const showToast = ref(false);
    const toastMessage = ref('');
    const deviceName = ref('');
    const deviceModel = ref('');
    const devicePlatform = ref('');
    const deviceUUID = ref('');
    const firebaseTok = ref('');

    const getDeviceInfo = async () => {
      try {
        console.log("Fetching device information...");
        
        const info = await Device.getInfo();
        const deviceId = await Device.getId();

        deviceName.value = info.manufacturer;
        deviceModel.value = info.model;
        devicePlatform.value = info.platform;
        deviceUUID.value = deviceId.identifier;

        firebaseTok.value = await registerPushNotifications();

        if (firebaseTok.value) {
          console.log(`Firebase Token: ${firebaseTok.value}`);
        } else {
          console.warn('Firebase token not available.');
        }

        console.log(
          `Device Info: ${deviceName.value}, ${deviceModel.value}, ${devicePlatform.value}, ${deviceUUID.value}`
        );
      } catch (error) {
        console.error("Error fetching device info: ", error);
      }
    };

    const storeData = async (keyname, valuedata) => {
      await storage.set(keyname, valuedata);
    };

    const RetrieveData = async (keyname) => {
      return await storage.get(keyname);
    };

    const clearFieldError = () => {
      usernameError.value = '';
      loginMessage.value = '';
      supportMessage.value = '';
    };

    const showForgotPasswordHelp = () => {
      supportMessage.value = 'Please contact Tracer support team.';
    };

    const getResponseMessage = (payload: any, fallback: string) => {
      if (typeof payload === 'string') {
        return payload || fallback;
      }

      return payload?.message || payload?.msg || payload?.error || payload?.data?.message || payload?.data?.msg || fallback;
    };

    const showLoginError = async (message?: string, status?: number) => {
      const fallback = 'Login failed. Please try again.';
      const resolved = status ? getApiStatusMessage(status, { message }) : (message || fallback);
      loginMessage.value = resolved || fallback;
      await showToastMessage(loginMessage.value, 'danger');
    };

    const login = async () => {
      usernameError.value = '';
      loginMessage.value = '';

      const trimmedUsername = (usernamefield.value || '').trim();
      if (!trimmedUsername) {
        usernameError.value = 'Username is required.';
      }
      if (usernameError.value) {
        return;
      }

      const networkStatus = await Network.getStatus();
      if (!networkStatus.connected) {
        await showLoginError('No internet connection. Please check your connection and try again.');
        return;
      }

      let loading: HTMLIonLoadingElement | null = null;

      try {
        loading = await loadingController.create({ message: 'Loading...' });
        await loading.present();

        const params = {
          username: usernamefield.value,
          password: password.value,
          app_type: '2',
          mob_platform: devicePlatform.value,
          mob_sw_ver: '210',
          cordova: '',
          mob_uuid: deviceUUID.value,
          mob_name: deviceName.value,
          mob_model: deviceModel.value,
          device_id: firebaseTok.value,
        };

        const domainResponse = await ReqGetDoaminName(params, { showErrorToast: false, showEmptyToast: false });
        const domainJson = domainResponse.data;
        const domainStatus = String(domainJson?.status || '').toLowerCase();

        if (domainResponse.status !== 200 || (domainStatus && domainStatus !== 'success')) {
          const domainMessage = getApiStatusMessage(domainResponse.status, domainJson);
          console.error(`Domain lookup failed with HTTP ${domainResponse.status}: ${domainMessage}`);
          await showLoginError(domainMessage, domainResponse.status);
          return;
        }

        await Promise.all([
          storeData('Domain_Name', domainJson?.data?.[0]?.domain + ''),
          storeData('Link_Name', domainJson?.data?.[0]?.link_name + ''),
        ]);

        const statusAfterDomain = await Network.getStatus();
        if (!statusAfterDomain.connected) {
          await showLoginError('No internet connection. Please check your connection and try again.');
          return;
        }

        const loginApiResponse = await ReqLogin_withoutTok(
          params,
          Constants.CONT.Login_Contro,
          Constants.CMD.LOGIN,
          { showErrorToast: false, showEmptyToast: false }
        );
        const loginJson = loginApiResponse.data;
        const loginStatus = String(loginJson?.status || '').toLowerCase();
        const isLoginSuccessful =
          loginApiResponse.status === 200 &&
          (!loginStatus || loginStatus === 'success') &&
          !!loginJson?.username;

        if (!isLoginSuccessful) {
          const failureMessage = getApiStatusMessage(loginApiResponse.status, loginJson);
          console.error(`Login failed with HTTP ${loginApiResponse.status}: ${failureMessage}`);

          // Keep the username so the user can correct only the password.
          if (loginApiResponse.status === 401 || loginApiResponse.status === 403) {
            password.value = '';
          }

          await showLoginError(failureMessage, loginApiResponse.status);
          return;
        }

        toastMessage.value = loginJson?.message || 'Login successful.';
        username.value = loginJson.username;
        isFuelEnabled.value = loginJson.isFuel;

        // Optional convenience only – username is not sensitive, password is never stored.
        localStorage.setItem('last_username', loginJson.username || trimmedUsername);

        await Promise.all([
          storeData('login_data', loginJson),
          storeData('IsLoginAlready', true),
        ]);

        await requestVehicleStatusColor();
      } catch (error: any) {
        const errorStatus = error?.response?.status;
        const errorMessage = error?.userMessage || getApiStatusMessage(errorStatus, error?.response?.data);
        console.error(`Error during login (HTTP ${errorStatus || 'unknown'}): ${errorMessage}`, error);
        await showLoginError(errorMessage, errorStatus);
      } finally {
        if (loading) {
          await loading.dismiss();
        }
      }
    };

    const requestVehicleStatusColor = async () => {
      try {
        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_Color, {});

        if (response.status === 200) {
          await storeStatusColorsFromApi(response.data?.arr_data);
        } else {
          console.error('Unable to load vehicle status colors:', response.data?.message);
        }
      } catch (error) {
        console.error('Error fetching vehicle status color:', error);
      }

      await Promise.all([
        storage.set('selectedItem', '/today'),
        storage.set('pagename', 'Dashboard Today'),
        storage.set('pageid', "1")
      ]);

      router.replace('/today');
    };

    onMounted(async () => {
      const rememberedUsername = localStorage.getItem('last_username');
      if (rememberedUsername) {
        usernamefield.value = rememberedUsername;
      }

      getDeviceInfo();
      initNetworkListener();

      // On the login screen Android Back should background the app instead of
      // restarting the splash/login cycle.
      try {
        backButtonListener = await App.addListener('backButton', () => {
          App.minimizeApp().catch(() => {
            /* not supported on web */
          });
        });
      } catch (error) {
        console.warn('Back-button handling unavailable:', error);
      }
    });

    onUnmounted(() => {
      backButtonListener?.remove();
    });

    return {
      usernamefield,
      password,
      showPassword,
      usernameError,
      loginMessage,
      supportMessage,
      clearFieldError,
      showForgotPasswordHelp,
      showToastMessage,
      toastMessage,
      login,
      isConnected,
      initNetworkListener, // Expose the initNetworkListener function
      showReconnectedMessage,
      alertCircleOutline,
      eyeOffOutline,
      eyeOutline,
      informationCircleOutline,
      lockClosedOutline,
      personOutline
    };
  }
};
</script>

<style scoped>
.login-content {
  --background: var(--app-canvas);
  background: var(--app-canvas);
}

.login-content::part(background) {
  background:
    radial-gradient(circle at 12% 0%, rgba(var(--ion-color-primary-rgb), 0.12), transparent 42%),
    radial-gradient(circle at 100% 100%, rgba(224, 32, 32, 0.05), transparent 38%),
    var(--app-canvas);
}

.login-shell {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: stretch;
  box-sizing: border-box;
  width: 100%;
  max-width: 440px;
  min-height: 100%;
  margin: 0 auto;
  padding: calc(28px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom));
  gap: 18px;
}

.login-logo-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 22px;
}

.login-logo {
  display: block;
  width: 64px;
  height: 92px;
  object-fit: contain;
}

.login-card {
  box-sizing: border-box;
  width: 100%;
  padding: 26px 22px 22px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-24);
  background: var(--app-surface);
  box-shadow: 0 18px 40px rgba(11, 93, 59, 0.1);
}

.field-group {
  margin-top: 14px;
}

.field-group:first-of-type {
  margin-top: 0;
}

.login-field {
  --background: var(--app-surface);
  --border-color: var(--app-border);
  --border-radius: var(--app-radius-12);
  --border-style: solid;
  --border-width: 1px;
  --color: var(--app-text-primary);
  --highlight-color-focused: var(--ion-color-primary);
  --label-color: var(--app-text-muted);
  --label-color-focused: var(--ion-color-primary);
  --padding-bottom: 6px;
  --padding-end: 8px;
  --padding-start: 12px;
  --padding-top: 6px;
  min-height: 58px;
  font-size: 15px;
}

.login-field.ion-invalid.ion-touched {
  --border-color: var(--app-danger);
  --highlight-color-focused: var(--app-danger);
}

.login-field ion-icon[slot="start"] {
  margin-right: 10px;
  color: var(--app-text-muted);
  font-size: 19px;
}

.field-error {
  margin: 6px 2px 0;
  color: var(--app-danger);
  font-size: 12px;
  line-height: 1.35;
}

.login-message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 12px 0 0;
  padding: 10px 12px;
  border: 1px solid rgba(var(--ion-color-danger-rgb), 0.16);
  border-radius: var(--app-radius-12);
  background: rgba(var(--ion-color-danger-rgb), 0.08);
  color: var(--app-danger);
  font-size: 12.5px;
  line-height: 1.4;
}

.login-message ion-icon {
  flex: 0 0 auto;
  margin-top: 1px;
  font-size: 16px;
}

.login-message.info {
  border-color: rgba(var(--ion-color-primary-rgb), 0.18);
  background: rgba(var(--ion-color-primary-rgb), 0.07);
  color: var(--ion-color-primary);
}

.forgot-row {
  margin: 10px 2px 0;
  text-align: right;
}

.forgot-row a {
  color: var(--ion-color-primary);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.forgot-row a:active {
  opacity: 0.7;
}

.login-action {
  margin-top: 18px;
}

.login-submit {
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --background-focused: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-tint);
  --border-radius: 14px;
  --box-shadow: 0 8px 18px rgba(11, 93, 59, 0.2);
  --color: var(--ion-color-primary-contrast);
  height: 50px;
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.password-toggle {
  --background: transparent;
  --background-hover: transparent;
  --color: var(--app-text-muted);
  --padding-end: 2px;
  --padding-start: 2px;
  min-height: 34px;
  height: 34px;
  margin: 0;
}

.password-toggle ion-icon {
  font-size: 20px;
}

.network-status-bar {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 30;
  padding: calc(6px + env(safe-area-inset-top)) 12px 6px;
  background-color: #00875a;
  color: #ffffff;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
}

.network-status-bar.connected {
  background-color: var(--ion-color-primary);
}

@media (max-height: 640px) {
  .login-shell {
    justify-content: flex-start;
    gap: 14px;
    padding-top: calc(18px + env(safe-area-inset-top));
  }

  .login-logo-wrap {
    margin-bottom: 18px;
  }

  .login-logo {
    width: 54px;
    height: 78px;
  }

  .login-card {
    padding: 22px 18px 18px;
  }
}
</style>
