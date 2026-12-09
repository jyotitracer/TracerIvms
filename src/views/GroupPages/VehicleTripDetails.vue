<template>
  <ion-page>
  
<ion-content fullscreen class="no-safe-bottom">
      <!-- Button group for filter -->
      <div class="button-group" role="group" aria-label="Trip date range">
        <ion-button
          v-for="(label, index) in labels"
          :key="index"
          class="trip-period-button"
          :class="{ selected: selectedLabel === label }"
          :aria-pressed="selectedLabel === label"
          @click="selectButton(label)"
        >
          {{ label }}
        </ion-button>
      </div>

      <div v-if="showSection" class="new-section">
        <div ref="mapContainer" style="width: 100%; height: 250px;"></div>
      </div>

      <!-- Play/Pause animation controls (shown after route builds) -->
      <div v-if="showSection && canPlay" class="play-pause-section">
        <ion-icon :icon="closeCircleIcon" class="control-close-icon" @click="closeSection"></ion-icon>
        <div class="first-div">
          <ion-button
            @click="togglePlayPause"
            class="play-pause-icon"
            :disabled="!canPlay">
            <ion-icon :icon="isPlaying ? pauseCircleIcon : playCircleIcon" style="color: white;"></ion-icon>
          </ion-button> 
        </div>   
        <div class="second-div">
          <div class="label-and-range">
            <ion-label style="width: 60px; color: white; font-size: 14px;">Progress</ion-label>
            <ion-range
              :key="routePoints.length"
              class="progress-bar"
              :min="0"
              :step="1"
              :max="Math.max(routePoints.length - 1, 0)"
              v-model="animationProgress"
              @ionChange="updateAnimationProgress"
            />
          </div>
          <div class="label-and-range">
            <ion-label style="width: 60px; color: white; font-size: 14px;">Speed</ion-label>
            <ion-range
              class="progress-bar"
              :min="1"
              :max="10"
              :step="1"
              :value="speedValue"
              @ionChange="updateSpeed"
            />
          </div>
        </div>
      </div>

      <section
        v-if="selectedItems.length > 0 && hasDataForSelectedLabel"
        class="summary-section"
        aria-label="Trip overview"
      >
        <div class="summary-heading">
          <h2>Trip overview</h2>
          <span>{{ selectedLabel }}</span>
        </div>
        <div class="grid-container">
          <div class="detail-right">
            <span class="Total-Lable">Total trips</span>
            <span class="Total_Values">{{ TotalCount }}</span>
          </div>

          <div class="detail-right">
            <span class="Total-Lable">Distance</span>
            <span class="Total_Values">{{ formatDistance(TotalDist) }}</span>
          </div>

          <div class="detail-right">
            <span class="Total-Lable">Duration</span>
            <span class="Total_Values">{{ formatDuration(TotalDur) }}</span>
          </div>
        </div>
      </section>

      <!-- Display for Today -->
      <div v-if="selectedLabel === 'Today'">
        <!-- Check if todayItems is empty -->
        <AppCard v-if="todayItems.length === 0" variant="content" class="trip-empty-card">
          <AppEmptyState
            icon="list-sharp"
            title="No trips recorded today"
            description="Try another date range to view recorded trips."
          />
        </AppCard>
        <div v-for="(item, index) in todayItems" :key="index" class="item" >
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance"><span class="trip-value-label">Distance:</span> {{ formatDistance(detail.distance) }}</span>
                    <span class="detail-duration"><span class="trip-value-label">Duration:</span> {{ formatDuration(detail.tot_duration) }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Display for Yesterday -->
      <div v-else-if="selectedLabel === 'Yesterday'">
        <!-- Check if yesterdayItems is empty -->
        <AppCard v-if="yesterdayItems.length === 0" variant="content" class="trip-empty-card">
          <AppEmptyState
            icon="list-sharp"
            title="No trips recorded yesterday"
            description="Try another date range to view recorded trips."
          />
        </AppCard>
        <div v-for="(item, index) in yesterdayItems" :key="index" class="item" >
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance"><span class="trip-value-label">Distance:</span> {{ formatDistance(detail.distance) }}</span>
                    <span class="detail-duration"><span class="trip-value-label">Duration:</span> {{ formatDuration(detail.tot_duration) }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Display for Week -->
      <div v-else-if="selectedLabel === 'Week'">
        <!-- Check if weekItems is empty -->
        <AppCard v-if="weekItems.length === 0" variant="content" class="trip-empty-card">
          <AppEmptyState
            icon="list-sharp"
            title="No trips recorded this week"
            description="Try another date range to view recorded trips."
          />
        </AppCard>
        <div v-for="(item, index) in weekItems" :key="index" class="item" >
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance"><span class="trip-value-label">Distance:</span> {{ formatDistance(detail.distance) }}</span>
                    <span class="detail-duration"><span class="trip-value-label">Duration:</span> {{ formatDuration(detail.tot_duration) }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Display for Month -->
      <div v-else-if="selectedLabel === 'Month'">
        <!-- Check if monthItems is empty -->
        <AppCard v-if="monthItems.length === 0" variant="content" class="trip-empty-card">
          <AppEmptyState
            icon="list-sharp"
            title="No trips recorded this month"
            description="Try another date range to view recorded trips."
          />
        </AppCard>
        <div v-for="(item, index) in monthItems" :key="index" class="item">
          <div class="item-header">
            <span>{{ item.dateString }}</span>
          </div>
          <div class="item-details">
            <ul>
              <li v-for="(detail, idx) in item.details" :key="idx" class="detail-row"  @click="openSection(detail)">
                <div class="detail-container">
                  <span class="detail-time">{{ formatTripTime(detail.st_date) }}</span>
                  <span class="detail-location">{{ detail.st_loc }}</span>
                  <div class="detail-right">
                    <span class="detail-distance"><span class="trip-value-label">Distance:</span> {{ formatDistance(detail.distance) }}</span>
                    <span class="detail-duration"><span class="trip-value-label">Duration:</span> {{ formatDuration(detail.tot_duration) }}</span>
                  </div>
                </div>
                <ion-item-divider v-if="idx < item.details.length - 1" class="custom-divider"></ion-item-divider>
              </li>
            </ul>
          </div>
        </div>
      </div>

    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue';
import { IonButton, IonItemDivider, IonPage, IonHeader, IonContent, IonToolbar, IonIcon, loadingController, IonRange, IonLabel } from '@ionic/vue';
import { close, closeCircle, playCircle, pauseCircle } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import Constants from "@/common/constants";
import { formatDistance, formatDuration } from '@/common/fuelReport';
import { fetchData } from "@/services/ApiService";
import { Network } from '@capacitor/network';
import { showToast, showToastMessage } from '@/services/toast';
import { defineComponent, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { loadGoogleMaps } from '@/services/googleMapsLoader';
import storage from "@/services/storagefile";
import { getStatusColorPalette, resolveStatusColor } from '@/services/statusColors';
import AppCard from '@/components/AppCard.vue';
import AppEmptyState from '@/components/AppEmptyState.vue';
import { formatDate, formatTime } from '@/utils/formatters';

addIcons({ close, closeCircle, playCircle, pauseCircle });

// Shared across mounts: show the spinner only for this page's first data
// request in the current app session, not every time the page is opened.
let isFirstTimeDataCall = true;

export default defineComponent({
  name: 'DateFilterButtons',
  components: {
    AppCard, AppEmptyState,
    IonButton, IonItemDivider, IonPage, IonHeader, IonContent, IonToolbar, loadingController, IonIcon, IonRange, IonLabel
  },
  props: {
    vehicleId: { type: String, required: true },
    vehicleName: { type: String, required: true },
    groupname: { type: String },
  },
  setup(props) {
    const router = useRouter();

    // ─── Filter/UI state ──────────────────────────────────────────────
    const labels = ['Today', 'Yesterday', 'Week', 'Month'];
    const selectedLabel = ref('Month');
    const showSection = ref(false);
    const closeIcon = close;
    const selectedItems = ref([]);
    const todayItems = ref([]);
    const yesterdayItems = ref([]);
    const weekItems = ref([]);
    const monthItems = ref([]);
    const TotalCount = ref(0);
    const TotalDist = ref(0);
    const TotalDur = ref(0);

    // ─── Map state ────────────────────────────────────────────────────
    let newMap: google.maps.Map | null = null;
    const mapContainer = ref<HTMLElement | null>(null);
    const mapRef = ref<google.maps.Map | null>(null);
    const historyarray = ref<any[]>([]);

    // ─── Markers ──────────────────────────────────────────────────────
    let markerId1: google.maps.Marker | null = null;
    let markerId2: google.maps.Marker | null = null;
    let markerMovingIcon: google.maps.Marker | null = null;
    const markersDotsArray: google.maps.Marker[] = [];

    // ─── Polyline ─────────────────────────────────────────────────────
    let polylinePathsForShowPath: google.maps.Polyline | null = null;

    // ─── Animation state ──────────────────────────────────────────────
    const routePoints = ref<google.maps.LatLng[]>([]);
    const animationIndex = ref(0);
    const animationProgress = ref(0);
    const isPlaying = ref(false);
    const canPlay = ref(false);
    const animationSpeed = ref(220); // default speed level 5 = 220ms per step
    const speedValue = ref(5);
    const animationTimer = ref<ReturnType<typeof setTimeout> | null>(null);
    let animationFrameId: number | null = null;

    const hasDataForSelectedLabel = computed(() => {
      if (selectedLabel.value === 'Today') return todayItems.value.length > 0;
      if (selectedLabel.value === 'Yesterday') return yesterdayItems.value.length > 0;
      if (selectedLabel.value === 'Week') return weekItems.value.length > 0;
      if (selectedLabel.value === 'Month') return monthItems.value.length > 0;
      return false;
    });

    // Trip rows are already grouped by date, so only the time is shown inline.
    const formatTripTime = (value: any) => formatTime(value) || String(value ?? '');

    // ═══ OSRM ROAD ROUTING ════════════════════════════════════════════
    async function fetchOSRMRoute(points: Array<{ lat: number; lon: number }>): Promise<google.maps.LatLng[]> {
      if (!points || points.length < 2) return [];
      const resultPoints: google.maps.LatLng[] = [];
      const CHUNK_SIZE = 25;

      for (let i = 0; i < points.length - 1; i += CHUNK_SIZE - 1) {
        const chunk = points.slice(i, i + CHUNK_SIZE);
        if (chunk.length < 2) break;
        const coordsString = chunk.map(p => `${p.lon},${p.lat}`).join(';');
        const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;
        try {
          const resp = await fetch(url);
          if (resp.ok) {
            const data = await resp.json();
            if (data.routes?.[0]?.geometry?.coordinates) {
              const coords = data.routes[0].geometry.coordinates.map(
                (c: [number, number]) => new google.maps.LatLng(c[1], c[0])
              );
              if (resultPoints.length > 0) resultPoints.push(...coords.slice(1));
              else resultPoints.push(...coords);
              continue;
            }
          }
        } catch (err) {
          console.warn('OSRM chunk failed:', err);
        }
        chunk.forEach(p => resultPoints.push(new google.maps.LatLng(p.lat, p.lon)));
      }
      return resultPoints;
    }

    function interpolatePathPoints(pts: google.maps.LatLng[]): google.maps.LatLng[] {
      const result: google.maps.LatLng[] = [];
      if (pts.length < 2) return pts;
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i], p2 = pts[i + 1];
        const dist = google.maps.geometry.spherical.computeDistanceBetween(p1, p2);
        // Cap at 20 steps max between OSRM road points
        const steps = Math.min(20, Math.max(1, Math.floor(dist / 40)));
        for (let s = 0; s < steps; s++)
          result.push(google.maps.geometry.spherical.interpolate(p1, p2, s / steps));
      }
      result.push(pts[pts.length - 1]);
      return result;
    }

    function processWaypointsWithoutAPI(historyPoints: Array<{ lat: number; lon: number }>) {
      routePoints.value = [];
      for (let i = 0; i < historyPoints.length - 1; i++) {
        const p1 = new google.maps.LatLng(historyPoints[i].lat, historyPoints[i].lon);
        const p2 = new google.maps.LatLng(historyPoints[i + 1].lat, historyPoints[i + 1].lon);
        const dist = google.maps.geometry.spherical.computeDistanceBetween(p1, p2);
        // Cap at 20 steps max so far-apart dots don't slow down the animation
        const steps = Math.min(20, Math.max(5, Math.floor(dist / 40)));
        for (let s = 0; s < steps; s++)
          routePoints.value.push(google.maps.geometry.spherical.interpolate(p1, p2, s / steps));
      }
      const last = historyPoints[historyPoints.length - 1];
      routePoints.value.push(new google.maps.LatLng(last.lat, last.lon));
      animationIndex.value = 0; animationProgress.value = 0;
    }

    async function processWaypointsWithRoads(historyPoints: Array<{ lat: number; lon: number }>) {
      routePoints.value = [];
      if (!historyPoints || historyPoints.length < 2) return;
      try {
        const roadPoints = await fetchOSRMRoute(historyPoints);
        if (roadPoints && roadPoints.length >= 2) routePoints.value = interpolatePathPoints(roadPoints);
        else processWaypointsWithoutAPI(historyPoints);
      } catch {
        processWaypointsWithoutAPI(historyPoints);
      }
      animationIndex.value = 0; animationProgress.value = 0;
    }

    // ═══ ANIMATION ════════════════════════════════════════════════════
    function animateRoute() {
      if (!isPlaying.value || animationIndex.value >= routePoints.value.length) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        isPlaying.value = false;

        // Keep vehicle at destination (point B) with full polyline drawn
        if (routePoints.value.length > 0) {
          const lastIndex = routePoints.value.length - 1;
          animationIndex.value = lastIndex;
          animationProgress.value = lastIndex;
          markerMovingIcon?.setPosition(routePoints.value[lastIndex]);
          newMap?.panTo(routePoints.value[lastIndex]);

          const path = polylinePathsForShowPath?.getPath();
          if (path && path.getLength() !== routePoints.value.length) {
            path.clear();
            for (let i = 0; i < routePoints.value.length; i++) {
              path.push(routePoints.value[i]);
            }
          }
        }
        return;
      }
      const cur = routePoints.value[animationIndex.value];
      const nxt = animationIndex.value < routePoints.value.length - 1 ? routePoints.value[animationIndex.value + 1] : cur;
      const heading = google.maps.geometry.spherical.computeHeading(cur, nxt);
      markerMovingIcon?.setPosition(cur);
      markerMovingIcon?.setIcon({ path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW, scale: 3.5, strokeColor: '#FF0000', rotation: heading });
      newMap?.panTo(cur);
      polylinePathsForShowPath?.getPath()?.push(cur);
      animationProgress.value = animationIndex.value;
      animationIndex.value++;
      // Schedule next frame using the speed directly as the delay (ms)
      animationTimer.value = setTimeout(() => {
        animationFrameId = requestAnimationFrame(animateRoute);
      }, animationSpeed.value);
    }

    function togglePlayPause() {
      if (
        animationIndex.value >= routePoints.value.length - 1 ||
        (animationIndex.value === 0 && animationProgress.value === 0)
      ) {
        animationIndex.value = 0;
        animationProgress.value = 0;
        polylinePathsForShowPath?.setPath([]);
      }
      isPlaying.value = !isPlaying.value;
      if (isPlaying.value) animateRoute();
      else { if (animationFrameId) cancelAnimationFrame(animationFrameId); if (animationTimer.value) clearTimeout(animationTimer.value); }
    }

    function updateSpeed(event: { detail: { value: number } }) {
      const val = event.detail.value;
      speedValue.value = val;
      // Lower ms = faster animation; speed 1 = 800ms/step, speed 10 = 30ms/step
      const speeds: Record<number, number> = { 1: 800, 2: 600, 3: 450, 4: 320, 5: 220, 6: 150, 7: 100, 8: 70, 9: 50, 10: 30 };
      animationSpeed.value = speeds[val] ?? 220;
    }

    function applyAnimationProgress(index: number) {
      if (!markerMovingIcon || !newMap || index >= routePoints.value.length) return;
      markerMovingIcon.setPosition(routePoints.value[index]);
      newMap.panTo(routePoints.value[index]);
      const path = polylinePathsForShowPath?.getPath();
      path?.clear();
      for (let i = 0; i <= index; i++) path?.push(routePoints.value[i]);
    }

    function updateAnimationProgress(event: { detail: { value: number } }) {
      const index = event.detail.value;
      animationIndex.value = index; animationProgress.value = index;
      applyAnimationProgress(index);
    }

    // ═══ DOT MARKERS ══════════════════════════════════════════════════
    function createDotMarker(position: { lat: number; lon?: number; lng?: number }, color: string): google.maps.Marker {
      return new google.maps.Marker({
        position: { lat: parseFloat(String(position.lat)), lng: parseFloat(String(position.lng ?? position.lon)) },
        map: newMap,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 4, strokeColor: color, fillColor: color, fillOpacity: 0.8, strokeWeight: 1 },
      });
    }

    // Helper: return dot color from the API status palette based on GPS event_type.
    function getDotColor(eventType: string, palette: Awaited<ReturnType<typeof getStatusColorPalette>>): string {
      return resolveStatusColor(palette, eventType);
    }

    // ═══ CLEANUP ══════════════════════════════════════════════════════
    function cleanupAnimation() {
      isPlaying.value = false; canPlay.value = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (animationTimer.value) clearTimeout(animationTimer.value);
      routePoints.value = []; animationIndex.value = 0; animationProgress.value = 0;
      if (markerMovingIcon) { markerMovingIcon.setMap(null); markerMovingIcon = null; }
      if (polylinePathsForShowPath) { polylinePathsForShowPath.setPath([]); polylinePathsForShowPath.setMap(null); polylinePathsForShowPath = null; }
      if (markerId1) { markerId1.setMap(null); markerId1 = null; }
      if (markerId2) { markerId2.setMap(null); markerId2 = null; }
      markersDotsArray.forEach(m => m.setMap(null));
      markersDotsArray.length = 0;
    }

    // Find the nearest point on the OSRM road route for a given raw GPS coordinate
    function findNearestPointOnRoute(lat: number, lon: number): { lat: number; lng: number } {
      const pts = routePoints.value;
      if (!pts || pts.length === 0) return { lat, lng: lon };
      const rawPoint = new google.maps.LatLng(lat, lon);
      let nearestLat = lat;
      let nearestLng = lon;
      let minDist = Infinity;
      for (let i = 0; i < pts.length; i++) {
        const dist = google.maps.geometry.spherical.computeDistanceBetween(rawPoint, pts[i]);
        if (dist < minDist) {
          minDist = dist;
          nearestLat = pts[i].lat();
          nearestLng = pts[i].lng();
        }
      }
      return { lat: nearestLat, lng: nearestLng };
    }

    // ═══ TRIP PATH API ════════════════════════════════════════════════
    const CallTripPath = async (st_date_1: any, ed_date: any, veh_id: any) => {
      const statusPalette = await getStatusColorPalette();
      let loading: HTMLIonLoadingElement | null = null;
      try {
        loading = await loadingController.create({ message: 'Loading trip...', spinner: 'circles', backdropDismiss: true });
        await loading.present();

        const response = await fetchData(Constants.CONT.Mobile_Contro, Constants.CMD.Req_trip_path, { veh_id, fdate: st_date_1, edate: ed_date });
        const responsejson = response.data;

        if (response.status === 200) {
          historyarray.value = (responsejson.arr_data || [])
            .filter((item: any) => item.lat && item.lon)
            .map((item: any) => ({
              recId: item.rec_id, lat: parseFloat(item.lat), lon: parseFloat(item.lon),
              location: item.location, speed: parseInt(item.speed, 10),
              vehNo: item.veh_no, rtcDate: item.rtcdate, rtcTime: item.rtctime,
              driverName: item.driver_name, event_type: item.event_type,
              label: item.label, stoppage: item.stoppage_dur,
            }));

          if (historyarray.value.length === 0) {
            showToastMessage('No trip data available', 'medium');
            showSection.value = false;
            return;
          }

          cleanupAnimation();

          // Single-point response: start and end are the same location, so no trip path.
          if (historyarray.value.length === 1) {
            const pt = historyarray.value[0];
            const pos = { lat: pt.lat, lng: pt.lon };
            newMap?.setCenter(new google.maps.LatLng(pos.lat, pos.lng));
            newMap?.setZoom(16);
            markerId1 = new google.maps.Marker({ position: pos, map: newMap, icon: { url: '/ic_end.png', scaledSize: new google.maps.Size(25, 25) } });
            markerId2 = new google.maps.Marker({ position: pos, map: newMap, icon: { url: '/ic_st.png', scaledSize: new google.maps.Size(25, 25) } });
            markersDotsArray.push(createDotMarker(pos, getDotColor(pt.event_type, statusPalette)));
            canPlay.value = false;
            showToastMessage('Start and end point are the same. No trip available.', 'medium');
            return;
          }

          const origin = { lat: historyarray.value[0].lat, lng: historyarray.value[0].lon };
          const destination = { lat: historyarray.value[historyarray.value.length - 1].lat, lng: historyarray.value[historyarray.value.length - 1].lon };

          newMap?.setCenter(new google.maps.LatLng(origin.lat, origin.lng));
          newMap?.setZoom(14);

          markerId1 = new google.maps.Marker({ position: origin, map: newMap, icon: { url: '/ic_end.png', scaledSize: new google.maps.Size(25, 25) } });
          markerId2 = new google.maps.Marker({ position: destination, map: newMap, icon: { url: '/ic_st.png', scaledSize: new google.maps.Size(25, 25) } });

          historyarray.value.forEach((pt: any) => markersDotsArray.push(createDotMarker({ lat: pt.lat, lon: pt.lon }, getDotColor(pt.event_type, statusPalette))));

          polylinePathsForShowPath = new google.maps.Polyline({ path: [], geodesic: true, strokeColor: '#FF0000', strokeOpacity: 0.8, strokeWeight: 3, map: newMap });
          markerMovingIcon = new google.maps.Marker({ map: newMap, position: origin, icon: { path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW, scale: 3.5, strokeColor: '#FF0000' } });

          await loading.dismiss(); loading = null;

          const loadingPlay = await loadingController.create({ message: 'Building road route...', spinner: 'circles' });
          await loadingPlay.present();
          await processWaypointsWithRoads(historyarray.value);
          await loadingPlay.dismiss();

          // Snap start/end markers to nearest point on road route
          const snappedOrigin = findNearestPointOnRoute(historyarray.value[0].lat, historyarray.value[0].lon);
          const snappedDest = findNearestPointOnRoute(historyarray.value[historyarray.value.length - 1].lat, historyarray.value[historyarray.value.length - 1].lon);
          markerId1?.setPosition(snappedOrigin);
          markerId2?.setPosition(snappedDest);
          newMap?.setCenter(new google.maps.LatLng(snappedOrigin.lat, snappedOrigin.lng));

          // Re-place dot markers snapped to road route
          markersDotsArray.forEach(m => m.setMap(null));
          markersDotsArray.length = 0;
          historyarray.value.forEach((pt: any) => {
            const snapped = findNearestPointOnRoute(pt.lat, pt.lon);
            markersDotsArray.push(createDotMarker({ lat: snapped.lat, lng: snapped.lng }, getDotColor(pt.event_type, statusPalette)));
          });

          markerMovingIcon?.setPosition(snappedOrigin);

          canPlay.value = true;
        } else if (response.status === 204) {
          // ApiService already surfaced "No data available." for this response.
          historyarray.value = [];
          showSection.value = false;
        } else if (response.status === 401) {
          console.error('Unauthorized:', responsejson.message);
          showSection.value = false;
        } else {
          showToastMessage('Failed to load trip path', 'danger');
          showSection.value = false;
        }
      } catch (error) {
        console.error('Error in CallTripPath:', error);
        showToastMessage('Unable to load the trip path. Please try again.', 'danger');
        showSection.value = false;
      } finally {
        if (loading) await loading.dismiss();
      }
    };

    // ═══ BUTTON SELECT ════════════════════════════════════════════════
    const selectButton = async (label: string) => {
      selectedLabel.value = label;
      const status = await Network.getStatus();
      if (status.connected) CallAPIForData(); else showToast();
    };

    // ═══ MAP INIT ═════════════════════════════════════════════════════
    const callMapInit = async () => {
      if (!mapContainer.value) return;
      const storedMapType = (await storage.get('groupmapType')) || 'roadmap';
      newMap = new google.maps.Map(mapContainer.value, {
        center: { lat: 0, lng: 0 }, zoom: 14, mapTypeId: storedMapType,
        zoomControl: true, mapTypeControl: false, fullscreenControl: false, streetViewControl: false,
      });
      mapRef.value = newMap;
    };

    const openSection = async (itemDetails: any) => {
      cleanupAnimation();
      showSection.value = true;
      await nextTick();
      if (!mapContainer.value) return;
      await loadGoogleMaps();
      await callMapInit();
      CallTripPath(itemDetails.st_date_1, itemDetails.ed_date, itemDetails.veh_id);
    };

    const closeSection = () => {
      cleanupAnimation();
      showSection.value = false;
      newMap = null; mapRef.value = null;
    };

    // ═══ TRIP LIST API ════════════════════════════════════════════════
    const CallAPIForData = async () => {
      let loading: HTMLIonLoadingElement | null = null;
      let loadingPresented = false;
      let req_period_type = '';

      try {
        loading = await loadingController.create({ message: 'Loading...', backdropDismiss: true });
        // Only block the screen for the first trip-list load of this session.
        if (isFirstTimeDataCall) {
          await loading.present();
          loadingPresented = true;
        }

        if (selectedLabel.value === 'Today') req_period_type = '1';
        else if (selectedLabel.value === 'Yesterday') req_period_type = '2';
        else if (selectedLabel.value === 'Week') req_period_type = '3';
        else if (selectedLabel.value === 'Month') req_period_type = '4';

        const response: any = await fetchData(
          Constants.CONT.Mobile_Contro,
          Constants.CMD.Req_Vehi_trip,
          { element_id: props.vehicleId, rpt_type: '1', is_smry: '0', req_period: req_period_type }
        );

        const responsejson = response.data;
        if (response.status === 200) {
          const arrData = responsejson.arr_data;
          todayItems.value = []; yesterdayItems.value = []; weekItems.value = []; monthItems.value = [];
          TotalCount.value = 0; TotalDist.value = 0; TotalDur.value = 0; selectedItems.value = [];
          if (arrData) {
            arrData.arr_trip.forEach((trip: any) => {
              Object.keys(trip).forEach(timestamp => {
                const details = trip[timestamp];
                const date = new Date(+timestamp * 1000);
                const dateString = formatDate(date);
                if (req_period_type === '1') { todayItems.value.push({ dateString, details } as never); selectedItems.value = todayItems.value; }
                else if (req_period_type === '2') { yesterdayItems.value.push({ dateString, details } as never); selectedItems.value = yesterdayItems.value; }
                else if (req_period_type === '3') { weekItems.value.push({ dateString, details } as never); selectedItems.value = weekItems.value; }
                else if (req_period_type === '4') { monthItems.value.push({ dateString, details } as never); selectedItems.value = monthItems.value; }
              });
            });
            TotalCount.value = arrData.smry.trip_count;
            TotalDist.value = arrData.smry.smry_dist;
            TotalDur.value = arrData.smry.smry_dur;
          }
        } else {
          console.error('Error:', responsejson?.message);
        }
      } catch (error: any) {
        console.error('API Error:', error);
      } finally {
        // First request is done; later refreshes stay silent.
        isFirstTimeDataCall = false;
        if (loadingPresented && loading) {
          await loading.dismiss();
        }
      }
    };

    onMounted(async () => {
      const status = await Network.getStatus();
      if (status.connected) CallAPIForData(); else showToast();
    });

    onUnmounted(() => { cleanupAnimation(); });

    return {
      vehicleId: props.vehicleId, vehicleName: props.vehicleName, groupname: props.groupname,
      mapContainer, mapRef, historyarray,
      labels, selectedLabel, showSection, closeIcon,
      TotalCount, TotalDist, TotalDur,
      formatDistance, formatDuration,
      formatTripTime,
      todayItems, yesterdayItems, weekItems, monthItems,
      selectedItems, selectButton, openSection, closeSection,
      hasDataForSelectedLabel,
      isPlaying, canPlay, speedValue, routePoints, animationProgress,
      togglePlayPause, updateSpeed, updateAnimationProgress,
      closeCircleIcon: closeCircle,
      playCircleIcon: playCircle,
      pauseCircleIcon: pauseCircle,
    };
  },
});
</script>

<style scoped>
.custom-divider {
  display: block;
  height: 1px;
  background-color: var(--app-border, #e2e8f0);
  margin: 8px 0;
  min-height: 1px;
}

.button-group {
  display: flex;
  gap: 4px;
  position: sticky;
  top: 0;
  z-index: 20;
  margin: 0 0 10px;
  padding: 8px 4px 4px;
  border: 0;
  border-bottom: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-radius: 0 0 16px 16px;
  background: var(--app-surface, #ffffff);
  box-shadow: none;
}

.button-group::before,
.button-group::after {
  content: "";
  flex: 1;
  max-width: 10px;
}

.trip-period-button {
  --background: transparent;
  --background-activated: rgba(var(--ion-color-primary-rgb), 0.12);
  --background-focused: rgba(var(--ion-color-primary-rgb), 0.08);
  --background-hover: rgba(var(--ion-color-primary-rgb), 0.08);
  --border-radius: var(--app-radius-12);
  --box-shadow: none;
  --color: var(--app-text-muted, var(--ion-color-primary));
  --padding-bottom: 0;
  --padding-top: 0;
  min-height: 44px;
  margin: 0;
  flex: 1;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}

.trip-period-button.selected {
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --background-focused: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --color: #ffffff;
}

.summary-section {
  margin: 14px 14px 18px;
}

.summary-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 2px 9px;
}

.summary-heading h2 {
  margin: 0;
  color: var(--ion-text-color);
  font-size: 1rem;
  font-weight: 700;
}

.summary-heading > span {
  padding: 5px 9px;
  border-radius: var(--app-radius-pill);
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--ion-color-primary);
  font-size: 0.7rem;
  font-weight: 700;
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.14));
  border-radius: var(--app-radius-16);
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.06));
}

.item {
  margin: 12px 14px;
  border: 1px solid var(--app-border, rgba(22, 75, 50, 0.09));
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
  overflow: hidden;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 40px;
  padding: 9px 13px;
  border-bottom: 1px solid var(--app-border, rgba(22, 75, 50, 0.08));
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.06));
  color: var(--ion-color-primary);
  font-size: 0.88rem;
  font-weight: 700;
}

.item-header::before {
  content: "";
  width: 7px;
  height: 7px;
  margin-right: 9px;
  border-radius: 50%;
  background: var(--ion-color-primary);
  box-shadow: 0 0 0 4px rgba(var(--ion-color-primary-rgb), 0.1);
}

.item-details {
  padding: 3px 9px;
  background: var(--app-surface, #ffffff);
}

.item-details ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.detail-row {
  display: block;
  padding: 4px 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.detail-row:active .detail-container {
  background: var(--app-surface-muted, rgba(var(--ion-color-primary-rgb), 0.06));
}

.detail-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  flex: 0 0 94px;
  text-align: right;
}

.detail-container {
  display: flex;
  gap: 8px;
  width: 100%;
  align-items: center;
  min-height: 56px;
  padding: 7px;
  border-radius: var(--app-radius-12);
  transition: background-color 0.15s ease;
}

.detail-time {
  flex: 0 0 48px;
  padding: 6px 4px;
  border-radius: var(--app-radius-8);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary);
  font-size: 0.76rem;
  font-weight: 700;
  text-align: center;
}

.detail-location {
  flex: 1;
  min-width: 0;
  color: var(--ion-text-color);
  font-size: 0.8rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.detail-distance,
.detail-duration {
  max-width: 100%;
  color: var(--ion-text-color);
  font-size: 0.72rem;
  line-height: 1.3;
}

.detail-distance {
  padding: 4px 7px;
  border-radius: var(--app-radius-8);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  color: var(--ion-color-primary);
  font-weight: 700;
}

.trip-value-label {
  margin-right: 4px;
  color: var(--app-text-muted, #66736b);
  font-weight: 500;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  align-items: stretch;
}

.new-section {
  width: 100%;
  height: 250px;
  background: var(--app-surface-muted, #f1f5f2);
  margin-bottom: 10px;
  position: relative;
  overflow: hidden;
}

.play-pause-section {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 8px;
  background: #173c2c;
  position: relative;
  padding: 22px 12px 10px;
}

.first-div {
  white-space: nowrap;
  margin-left: 2px;
}

.second-div {
  flex-grow: 1;
  min-width: 0;
  margin-right: 4px;
}

.label-and-range {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.progress-bar {
  flex-grow: 1;
  min-width: 0;
  margin: 0;
  --knob-size: 16px;
  --height: 38px;
  --bar-background: rgba(255, 255, 255, 0.3);
  --bar-background-active: #48c58c;
  --knob-background: #48c58c;
  --pin-background: #48c58c;
}

.play-pause-icon {
  border-radius: 50%;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --color: #ffffff;
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --padding-end: 0;
  margin: 0;
}

.play-pause-icon ion-icon {
  font-size: 24px;
}

.control-close-icon {
  position: absolute;
  right: 12px;
  top: 5px;
  font-size: 22px;
  color: rgba(255, 255, 255, 0.82);
  cursor: pointer;
  z-index: 10;
}

.trip-empty-card {
  margin: 14px;
}

.trip-empty-card :deep(.app-empty-state) {
  min-height: 0;
  margin: 0;
  padding: 20px 16px;
}

.Total-Lable {
  color: var(--app-text-muted, #66736b);
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1.3;
}

.Total_Values {
  margin-top: 4px;
  color: var(--ion-color-primary);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.grid-container > .detail-right {
  min-width: 0;
  min-height: 82px;
  align-items: flex-start;
  justify-content: center;
  padding: 11px 9px;
  border-top: 2px solid rgba(var(--ion-color-primary-rgb), 0.55);
  border: 1px solid var(--app-border, rgba(var(--ion-color-primary-rgb), 0.12));
  border-top-width: 3px;
  border-top-color: var(--ion-color-primary);
  border-radius: var(--app-radius-16);
  background: var(--app-surface, #ffffff);
  box-shadow: none;
  text-align: left;
}

@media (max-width: 380px) {
  .item {
    margin-right: 10px;
    margin-left: 10px;
  }

  .detail-container {
    gap: 6px;
    padding: 7px 5px;
  }

  .detail-right {
    flex-basis: 78px;
  }

  .detail-time {
    flex-basis: 42px;
    font-size: 0.7rem;
  }

  .detail-location {
    font-size: 0.75rem;
  }

  .detail-distance,
  .detail-duration {
    font-size: 0.67rem;
  }

  .grid-container {
    gap: 5px;
  }

  .grid-container > .detail-right {
    min-height: 76px;
    padding: 9px 7px;
  }

  .Total-Lable {
    font-size: 0.64rem;
  }

  .Total_Values {
    font-size: 0.86rem;
  }
}
</style>
