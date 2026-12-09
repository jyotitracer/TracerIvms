<template>
  <div class="app-empty-state" role="status">
    <ion-icon v-if="icon" :icon="icon" class="app-empty-state-icon" aria-hidden="true"></ion-icon>
    <h2>{{ title }}</h2>
    <p v-if="description">{{ description }}</p>
    <div v-if="$slots.action" class="app-empty-state-action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';

withDefaults(defineProps<{
  title: string;
  description?: string;
  icon?: string;
}>(), {
  description: '',
  icon: '',
});
</script>

<style scoped>
.app-empty-state {
  display: flex;
  min-height: 30vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 18px 20px;
  padding: 26px 22px;
  color: var(--app-text-muted);
  text-align: center;
}

.app-empty-state-icon {
  display: grid;
  box-sizing: border-box;
  width: 48px;
  height: 48px;
  padding: 12px;
  place-items: center;
  border-radius: var(--app-radius-16);
  background: rgba(var(--ion-color-primary-rgb), 0.09);
  color: var(--ion-color-primary);
  font-size: 24px;
}

.app-empty-state h2 {
  margin: 12px 0 5px;
  color: var(--ion-text-color);
  font-family: 'Manrope', sans-serif;
  font-size: 1rem;
}

.app-empty-state p {
  max-width: 300px;
  margin: 0;
  color: var(--app-text-muted);
  font-size: 0.82rem;
  line-height: 1.5;
}

.app-empty-state-action {
  margin-top: 16px;
}
</style>
