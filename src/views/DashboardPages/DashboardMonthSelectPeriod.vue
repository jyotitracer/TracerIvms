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

    <ion-content fullscreen class="safe-bottom ion-padding" ref="content">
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
      <ion-toolbar class="done-toolbar" style="--background: white;">
        <ion-button expand="full" class="custom-button" @click="confirmSelection">
          Done
        </ion-button>
      </ion-toolbar>
    </ion-footer>

    <ion-alert
      :is-open="isPrivacyPolicyOpen"
      header="Alert"
      message="The selected period cannot be more than 31 days."
      :buttons="alertButtons"
    ></ion-alert>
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
import { ref, nextTick ,onMounted} from 'vue';
import { useRoute } from 'vue-router';
import useNetwork from '@/services/networkService'; // Import the network service
import storage from "@/services/storagefile";
import { formatMonthName } from '@/utils/formatters';

export default {
  name: 'Periodmonth',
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
  data() {
    const currentDate = new Date();
    return {
      currentYear: currentDate.getFullYear(),
      currentMonth: currentDate.getMonth(),
      currentDay: currentDate.getDate(),
      days: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      months: [],
      fromDate: null,
      toDate: null,
      showAlert: false,
      alertMessage: ''
    };
  },

  setup() {

    const { isConnected, showReconnectedMessage, initNetworkListener } = useNetwork(); // Use network service


    storage.set('isChangeDate', false);
    const route = useRoute();

    const receivedFromDate = new Date(route.params.fromdate);
    const receivedToDate = new Date(route.params.todate);

    const isPrivacyPolicyOpen = ref(false);

    const alertButtons = [
      {
        text: 'OK',
        handler: () => {
          isPrivacyPolicyOpen.value = false;
        }
      }
    ];
    onMounted(async () => {


initNetworkListener();

});   

    return {
      isPrivacyPolicyOpen,
      alertButtons,
      receivedFromDate,
      receivedToDate,
      isConnected, showReconnectedMessage, initNetworkListener
    };
  },

  created() {
    this.generateMonths();

    // Automatically set receivedFromDate and receivedToDate as selected
    if (this.receivedFromDate) {
      this.fromDate = this.receivedFromDate;
    }
    if (this.receivedToDate) {
      this.toDate = this.receivedToDate;
    }
  },

  mounted() {
    this.scrollToMonth();

  },

  methods: {
    generateMonths() {
      for (let month = 0; month <= this.currentMonth; month++) {
        let monthDates = this.getDatesInMonth(month, this.currentYear);
        let firstDay = new Date(this.currentYear, month, 1).getDay();
        this.months.push({
          name: formatMonthName(new Date(this.currentYear, month, 1)),
          blanks: Array(firstDay).fill(null),
          dates: monthDates,
        });
      }
    },

    getDatesInMonth(month, year) {
      let date = new Date(year, month, 1);
      let dates = [];
      while (date.getMonth() === month) {
        dates.push(new Date(date));
        date.setDate(date.getDate() + 1);
      }
      return dates;
    },

    isStartDate(date) {
      return this.fromDate && date.getTime() === this.fromDate.getTime();
    },

    isEndDate(date) {
      return this.toDate && date.getTime() === this.toDate.getTime();
    },

    isInRange(date) {
      if (!this.fromDate || !this.toDate) return false;
      return date > this.fromDate && date < this.toDate;
    },

    isDisabled(date) {
      const today = new Date(this.currentYear, this.currentMonth, this.currentDay);
      return date > today;
    },

    selectDate(date) {
      if (this.isDisabled(date)) return;
      if (!this.fromDate || this.toDate) {
        this.fromDate = date;
        this.toDate = null;
      } else {
        if (date < this.fromDate) {
          this.toDate = this.fromDate;
          this.fromDate = date;
        } else {
          this.toDate = date;
        }
      }
    },

    async scrollToMonth() {
      if (!this.receivedFromDate) {
        console.error('receivedFromDate is not set');
        return;
      }

      const selectedMonthIndex = this.receivedFromDate.getMonth();

      await this.$nextTick(); // Wait for Vue DOM updates

      // Wait for Ionic's ion-content to finish its internal layout
      await new Promise(resolve => setTimeout(resolve, 150));

      const monthElements = document.querySelectorAll('.month');

      if (!monthElements[selectedMonthIndex]) {
        console.error('Month element not found for index:', selectedMonthIndex);
        return;
      }

      const ionContent = this.$refs.content.$el;

      try {
        // Get the actual scrollable inner element from ion-content's shadow DOM
        const scrollEl = await ionContent.getScrollElement();
        const monthEl = monthElements[selectedMonthIndex];

        // Calculate position relative to the scroll container
        let offsetTop = 0;
        let el = monthEl;
        while (el && el !== scrollEl) {
          offsetTop += el.offsetTop;
          el = el.offsetParent;
        }

        await ionContent.scrollToPoint(0, offsetTop, 500); // smooth scroll in 500ms
      } catch (e) {
        // Fallback: use basic offsetTop if getScrollElement fails
        const monthTop = monthElements[selectedMonthIndex].offsetTop;
        await ionContent.scrollToPoint(0, monthTop, 500);
      }
    },

    goBack() {
      this.$router.back();
    },

    confirmSelection() {

      if (this.fromDate && !this.toDate) {
    // If only a single date is selected, set both fromDate and toDate to this date
    this.toDate = this.fromDate;
  }
  
      if (this.fromDate && this.toDate) {
        const diffTime = Math.abs(this.toDate - this.fromDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 30) {
          this.showPrivacyPolicyAlert();
          this.clearSelection();
        } else {
          storage.set('isChangeDate', true);
          storage.set('savedMonthFromDate', this.fromDate);
          storage.set('savedMonthToDate', this.toDate);
          this.goBack();
        }
      }
    },

    clearSelection() {
      this.fromDate = null;
      this.toDate = null;
    },

    showPrivacyPolicyAlert() {
      this.isPrivacyPolicyOpen = true;
    }
  }
};
</script>

<style scoped>
.month {
  margin-bottom: 20px;
  font-size: 16px;
}
.month h5 {
  color: var(--ion-color-primary);
  font-size: 16px;
  text-align: center;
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
}
.start-date,
.end-date {
  background-color: var(--ion-color-primary);
  color: white;
  border-radius: 50%;
}
.in-range {
  background-color: var(--ion-color-primary);
  color: white;
}
.disabled {
  background-color: var(--app-surface-muted);
  color: var(--app-text-secondary);
  pointer-events: none;
}
.custom-button {
  --background: var(--ion-color-primary);
  --border-radius: var(--app-radius-pill);
  --border-color: transparent;
  --border-width: 0;
  --color: var(--ion-color-primary-contrast);
}

.done-toolbar {
  --min-height: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --padding-end: 0;
  padding: 0 0 env(safe-area-inset-bottom, 0px);
  background: white;
}

.done-toolbar ion-button {
  display: block;
  width: 100%;
  margin: 0;
}

.network-status-bar {
  background-color: var(--ion-color-primary);
  color: white;
  text-align: center;
  padding: 5px;
  font-size: 14px;
}


.network-status-bar.connected {
  background-color: green;
}
</style>
