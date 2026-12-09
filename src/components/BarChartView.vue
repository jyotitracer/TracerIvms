<template>
  <div class="chart-scroll-wrapper">
    <canvas ref="barChart"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue';
import { Chart, registerables } from 'chart.js';
import { getStatusColorPalette } from '@/services/statusColors';


// Register Chart.js components
Chart.register(...registerables);

 
export default {
  name: 'BarChartView',
  props: {
    data: Object, // Data passed to configure the chart
    height: {
      type: Number,
      default: 150,
    },
  },
   setup(props) {

    const barChart = ref(null);

    // Initialize chart when component is mounted
    onMounted(async () => {
  console.log("Data:", props.data[0]);

  const labels = [];
  const activeData = [];
  const idleData = [];
  const stoppedData = [];
  const offlineData = [];

  // Iterate over response data
  for (const [date, counts] of Object.entries(props.data[0])) {
    labels.push(date.slice(-2)); // Extract the day from the date
    activeData.push(Math.max(0, parseInt(counts.act_cnt, 10)));
    const idleCount = counts.idle_cnt ?? counts.idl_cnt ?? counts.idle ?? counts.iv_cnt ?? 0;
    idleData.push(Math.max(0, parseInt(idleCount, 10) || 0));
    stoppedData.push(Math.max(0, parseInt(counts.stopped_cnt, 10)));
    offlineData.push(Math.max(0, parseInt(counts.oflne_cnt, 10)));
  }

  // Determine maximum value to configure chart steps
  const maxValue = Math.max(...activeData, ...idleData, ...stoppedData, ...offlineData);
  const stepSize = Math.ceil(maxValue / 4.5);


  const statusColors = await getStatusColorPalette();
  const moving_color = statusColors.moving;
  const idle_color = statusColors.idle;
  const stopped_color = statusColors.stopped;
  const offline_color = statusColors.offline;

  await nextTick();

  if (barChart.value) {

    // ✅ KEY FIX: Give each date 45px of canvas space so labels never overlap
    // The wrapper div scrolls horizontally to show all dates
    const BAR_WIDTH = 45;
    const canvasWidth = Math.max(labels.length * BAR_WIDTH, 300);
    barChart.value.width  = canvasWidth;
    barChart.value.height = props.height;
    barChart.value.style.width  = canvasWidth + 'px';
    barChart.value.style.height = props.height + 'px';

    new Chart(barChart.value, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Moving',
            data: activeData,
            backgroundColor: moving_color,
          },
          {
            label: 'Idle',
            data: idleData,
            backgroundColor: idle_color,
          },
          {
            label: 'Stopped',
            data: stoppedData,
            backgroundColor: stopped_color,
          },
          {
            label: 'Offline',
            data: offlineData,
            backgroundColor: offline_color,
          },
        ],
      },
      options: {
        responsive: false,          // ✅ false = respect the explicit canvas width we set
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: false,
            },
            ticks: {
              autoSkip: false,    // ✅ Show every label — canvas is wide enough
              maxRotation: 45,    // ✅ Rotate if still tight
              minRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            title: {
              display: true,
              text: 'Vehicle Count',
            },
            beginAtZero: true,
            max: stepSize * 5,
            ticks: {
              stepSize: stepSize,
            },
          },
        },
        plugins: {
          datalabels: {
            display: true,
            color: '#000',
            anchor: 'end',
            align: 'top',
            formatter: (value) => {
              return value > 0 ? value : '';
            },
            font: {
              size: 8,
              weight: 'normal',
            },
            offset: 1,
          },
          zoom: {
            pan:  { enabled: false },
            zoom: {
              wheel:  { enabled: false },
              drag:   { enabled: false },
              pinch:  { enabled: false },
              mode: 'x',
            },
          },
          legend: {
            display: false,
          },
        },
      },
    });
  }
});

    return { barChart };
  },
};
</script>

<style scoped>
/* ✅ Scrollable wrapper — swipe left/right to see all dates */
.chart-scroll-wrapper {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch; /* smooth scroll on iOS */
  padding-bottom: 4px;
}
</style>
