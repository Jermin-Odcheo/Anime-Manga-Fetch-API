<script setup>
import { AlertTriangle, RefreshCw } from '@lucide/vue';

defineProps({
  title: { type: String, default: 'Something went wrong' },
  message: { type: String, default: 'Unable to load data from Tenrai API.' },
  showRetry: { type: Boolean, default: true },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div class="error-banner" role="alert">
    <div class="error-banner__icon">
      <AlertTriangle :size="22" aria-hidden="true" />
    </div>
    <div class="error-banner__content">
      <h3 class="error-banner__title">{{ title }}</h3>
      <p class="error-banner__message">{{ message }}</p>
    </div>
    <button v-if="showRetry" type="button" class="btn btn-secondary" @click="emit('retry')">
      <RefreshCw :size="15" aria-hidden="true" />
      <span>Retry</span>
    </button>
  </div>
</template>

<style scoped>
.error-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding: 1.15rem 1.25rem;
  border-radius: var(--radius-lg);
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: var(--text-highlight);
}

.error-banner__icon {
  color: var(--danger-color);
  display: flex;
  align-items: center;
}

.error-banner__content {
  flex: 1;
  min-width: 200px;
}

.error-banner__title {
  font-size: 0.98rem;
  font-weight: 700;
}

.error-banner__message {
  font-size: 0.88rem;
  color: var(--text-muted);
  margin-top: 0.15rem;
}
</style>
