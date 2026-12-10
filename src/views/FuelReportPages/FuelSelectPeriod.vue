<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack"></ion-back-button>
        </ion-buttons>
        <ion-title>Select Period</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <div v-if="!isConnected" class="network-status-bar">
      No Network Connection
    </div>
    <div v-if="isConnected && showReconnectedMessage" class="network-status-bar connected">
      Connected to Network
    </div>   



<ion-content ref="contentRef" fullscreen class="safe-bottom ion-padding">
      <div v-for="(month, index) in months" :key="month.name" :id="'month-' + index" class="month">
        <h5>{{ month.name }} {{ currentYear }}</h5>
        <div class="days-row">
          <div class="day" v-for="day in days" :key="day">{{ day }}</div>
        </div>
        <div class="dates-row">
          <div v-for="blank in month.blanks" :key="'b-' + blank" class="blank"></div>
          <div
            v-for="date in month.dates"
            :key="date"
            :class="[
              'date',
              isStartDate(date) ? 'start-date' : '',
              isEndDate(date) ? 'end-date' : '',
              isInRange(date) ? 'in-range' : '',
              isDisabled(date) ? 'disabled' : ''
            ]"
            @click="!isDisabled(date) && selectDate(date)"
          >
            {{ date.getDate() }}
          </div>
        </div>
      </div>
    </ion-content>
    <ion-footer class="ion-no-border">
      <ion-toolbar class="period-footer">
        <ion-button expand="full" class="custom-button" @click="confirmSelection">Done</ion-button>
      </ion-toolbar>
    </ion-footer>

    <ion-alert
    :is-open="isPrivacyPolicyOpen"
    header="Alert"
    message="The selected period cannot be more than 31 days."
    :buttons="alertButtons"
  >
  </ion-alert>

  </ion-page>
</template>
<script>
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonBackButton,
  IonButtons,
  IonFooter,
  IonButton,
  IonAlert
} from '@ionic/vue';

import { ref, onMounted, nextTick } from 'vue';
import useNetwork from '@/services/networkService';
import storage from "@/services/storagefile";
import { notifyReportFiltersChanged } from '@/services/reportFilterSync';
import { formatMonthName } from '@/utils/formatters';

export default {
  name: 'Calendar',

  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonBackButton,
    IonButtons,
    IonFooter,
    IonButton,
    IonAlert
  },

  setup(_, { emit }) {

    /* ---------------- NETWORK ---------------- */
    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork();

    /* ---------------- DATES ---------------- */
    const today = new Date();

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();

    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const months = ref([]);
    const contentRef = ref(null);

    const fromDate = ref(null);
    const toDate = ref(null);

    /* ---------------- ALERT ---------------- */
    const isPrivacyPolicyOpen = ref(false);

    const alertButtons = [
      {
        text: 'OK',
        handler: () => {
          isPrivacyPolicyOpen.value = false;
        }
      }
    ];

    const showPrivacyPolicyAlert = () => {
      isPrivacyPolicyOpen.value = true;
    };

    /* ---------------- CALENDAR BUILD ---------------- */
    const generateMonths = () => {
      for (let month = 0; month <= currentMonth; month++) {
        const dates = getDatesInMonth(month, currentYear);
        const firstDay = new Date(currentYear, month, 1).getDay();

        months.value.push({
          name: formatMonthName(new Date(currentYear, month, 1)),
          blanks: Array(firstDay).fill(null),
          dates
        });
      }
    };

    const getDatesInMonth = (month, year) => {
      const date = new Date(year, month, 1);
      const dates = [];

      while (date.getMonth() === month) {
        dates.push(new Date(date));
        date.setDate(date.getDate() + 1);
      }
      return dates;
    };

    const scrollToMonth = async () => {
      if (!(fromDate.value instanceof Date) || Number.isNaN(fromDate.value.getTime())) {
        return;
      }

      const ionContent = contentRef.value && contentRef.value.$el;
      if (!ionContent) return;

      const monthElement = ionContent.querySelector(`#month-${fromDate.value.getMonth()}`);
      if (!monthElement) {
        console.error('Selected month element not found.');
        return;
      }

      await nextTick();
      await new Promise(resolve => setTimeout(resolve, 150));

      try {
        const scrollElement = await ionContent.getScrollElement();
        const monthTop = scrollElement.scrollTop
          + monthElement.getBoundingClientRect().top
          - scrollElement.getBoundingClientRect().top;

        await ionContent.scrollToPoint(0, Math.max(0, monthTop), 500);
      } catch (error) {
        console.error('Could not scroll to the selected month:', error);
        await ionContent.scrollToPoint(0, monthElement.offsetTop, 500);
      }
    };

    /* ---------------- DATE HELPERS ---------------- */
    const isStartDate = (date) =>
      fromDate.value && date.toDateString() === fromDate.value.toDateString();

    const isEndDate = (date) =>
      toDate.value && date.toDateString() === toDate.value.toDateString();

    const isInRange = (date) => {
      if (!fromDate.value || !toDate.value) return false;
      return date > fromDate.value && date < toDate.value;
    };

    const isDisabled = (date) => {
      const todayDate = new Date(currentYear, currentMonth, currentDay);
      return date > todayDate;
    };

    /* ---------------- DATE SELECTION ---------------- */
    const selectDate = (date) => {
      if (isDisabled(date)) return;

      // Start new selection
      if (!fromDate.value || (fromDate.value && toDate.value)) {
        fromDate.value = date;
        toDate.value = null;
        return;
      }

      // End selection
      if (date < fromDate.value) {
        toDate.value = fromDate.value;
        fromDate.value = date;
      } else {
        toDate.value = date;
      }
    };

    /* ---------------- CONFIRM ---------------- */
    const confirmSelection = async () => {
      if (fromDate.value && !toDate.value) {
        toDate.value = fromDate.value;
      }

      const diffTime = toDate.value - fromDate.value;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

      if (diffDays > 31) {
        showPrivacyPolicyAlert();
        clearSelection();
        return;
      }

      await storage.set('savedFuelReportFromDate', fromDate.value);
      await storage.set('savedFuelReportToDate', toDate.value);
      notifyReportFiltersChanged();

      history.back();
    };

    const clearSelection = () => {
      fromDate.value = null;
      toDate.value = null;
    };

    const goBack = () => {
      history.back();
    };

    /* ---------------- MOUNTED ---------------- */
    onMounted(async () => {
      initNetworkListener();
      generateMonths();

      const savedFrom = await storage.get('savedFuelReportFromDate');
      const savedTo = await storage.get('savedFuelReportToDate');

      if (savedFrom && savedTo) {
        fromDate.value = new Date(savedFrom);
        toDate.value = new Date(savedTo);
      } else {
        fromDate.value = new Date();
        toDate.value = new Date();
      }

      await nextTick();
      await scrollToMonth();
    });

    /* ---------------- EXPOSE ---------------- */
    return {
      isConnected,
      showReconnectedMessage,

      days,
      months,
      contentRef,

      fromDate,
      toDate,

      isStartDate,
      isEndDate,
      isInRange,
      isDisabled,
      selectDate,

      confirmSelection,
      clearSelection,
      goBack,

      isPrivacyPolicyOpen,
      alertButtons
    };
  }
};
</script>



<style scoped>
.month {
  margin: 8px 0 16px;
  padding: 12px 10px 10px;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
}

.month h5 {
  margin: 2px 0 12px;
  color: var(--ion-color-primary);
  font-size: 0.98rem;
  font-weight: 700;
  text-align: left;
}

.days-row,
.dates-row {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  justify-items: center;
  align-items: center;
  row-gap: 4px;
}

.day,
.blank {
  width: 100%;
  text-align: center;
  box-sizing: border-box;
}

.day {
  padding: 6px 0;
  color: var(--app-text-muted, #66736b);
  font-size: 0.68rem;
  font-weight: 700;
}

.blank {
  height: 38px;
}

.date {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  padding: 0;
  aspect-ratio: 1 / 1;
  cursor: pointer;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ion-text-color);
  font-size: 0.8rem;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.start-date,
.end-date {
  background-color: var(--ion-color-primary);
  color: #ffffff;
  border-radius: 50%;
  font-weight: 700;
}

.in-range {
  background-color: rgba(var(--ion-color-primary-rgb), 0.12);
  color: var(--ion-color-primary);
}

.disabled {
  color: #b6c0ba;
  pointer-events: none;
}

.period-footer {
  --background: transparent;
  --min-height: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  background: transparent;
  padding: 0 0 env(safe-area-inset-bottom);
  padding-inline: 0;
  border-top: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
}

.custom-button {
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --border-radius: var(--app-radius-12);
  --border-color: transparent;
  --border-width: 0;
  --box-shadow: none;
  --color: #ffffff;
  min-height: 46px;
  width: 100%;
  margin-left: 0;
  margin-right: 0;
  margin-top: 0;
  margin-bottom: 0;
  font-weight: 700;
  text-transform: none;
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
