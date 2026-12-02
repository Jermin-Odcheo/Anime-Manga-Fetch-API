<script setup>
import { SearchX } from '@lucide/vue';

defineProps({
  title: { type: String, default: 'No results found' },
  description: {
    type: String,
    default: 'Try adjusting your search keywords or active filters.',
  },
  actionLabel: { type: String, default: '' },
});

const emit = defineEmits(['action']);
</script>

<template>
  <div class="empty-state">
    <SearchX :size="40" class="empty-state__icon" aria-hidden="true" />
    <h3 class="empty-state__title">{{ title }}</h3>
    <p class="empty-state__desc">{{ description }}</p>
    <button v-if="actionLabel" type="button" class="btn btn-secondary" @click="emit('action')">
      {{ actionLabel }}
    </button>
  </div>
</template>

<style scoped>
.empty-state {
  text-align: center;
  padding: 3.25rem 1.5rem;
  background: var(--surface-raised);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.empty-state__icon {
  color: var(--text-muted);
  opacity: 0.85;
}

.empty-state__title {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-highlight);
}

.empty-state__desc {
  font-size: 0.92rem;
  color: var(--text-muted);
  max-width: 440px;
}
</style>
