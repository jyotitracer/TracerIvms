import { ref } from 'vue';

/**
 * Bumped whenever a report selector (event, period, group, vehicle) saves a
 * new choice.
 *
 * The report screens live inside the menu page's plain <router-view>, so they
 * are not Ionic pages and cannot rely on `onIonViewWillEnter` firing when the
 * user comes back from a selector. Watching this counter lets the report
 * screens refresh their filter labels as soon as a selection is saved, whether
 * the report page stayed alive or was recreated.
 */
export const reportFiltersRevision = ref(0);

export const notifyReportFiltersChanged = () => {
  reportFiltersRevision.value += 1;
};
