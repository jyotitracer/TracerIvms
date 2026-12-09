<template>
  <ion-card class="app-card" :class="`app-card--${variant}`">
    <slot />
  </ion-card>
</template>

<script setup lang="ts">
import { IonCard } from '@ionic/vue';

withDefaults(defineProps<{
  variant?: 'content' | 'raised';
}>(), {
  variant: 'content',
});
</script>

<style scoped>
.app-card {
  width: auto;
  margin: 0;
}

.app-card--raised {
  /* Flat card language: elevation is reserved for overlays only. */
  box-shadow: none;
  border-color: var(--app-brand-50);
}
</style>
