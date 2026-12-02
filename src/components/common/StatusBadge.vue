<script setup>
import { computed } from 'vue';

const props = defineProps({
  status: { type: String, default: 'unknown' },
  label: { type: String, default: '' },
});

const displayLabel = computed(() => {
  if (props.label) return props.label;
  switch (props.status) {
    case 'ongoing':
      return 'Ongoing';
    case 'completed':
      return 'Completed';
    case 'upcoming':
      return 'Upcoming';
    case 'hiatus':
      return 'On Hiatus';
    case 'discontinued':
      return 'Discontinued';
    default:
      return 'Unknown';
  }
});

const badgeClass = computed(() => `status-badge--${props.status || 'unknown'}`);
</script>

<template>
  <span class="status-badge" :class="badgeClass">{{ displayLabel }}</span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.18rem 0.5rem;
  border-radius: var(--radius-sm);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  border: 1px solid transparent;
}

.status-badge--ongoing {
  background: rgba(34, 197, 94, 0.14);
  color: #4ade80;
  border-color: rgba(34, 197, 94, 0.3);
}

.status-badge--completed {
  background: rgba(59, 130, 246, 0.14);
  color: #60a5fa;
  border-color: rgba(59, 130, 246, 0.3);
}

.status-badge--upcoming {
  background: rgba(255, 164, 4, 0.14);
  color: var(--primary-color);
  border-color: rgba(255, 164, 4, 0.3);
}

.status-badge--hiatus {
  background: rgba(234, 179, 8, 0.14);
  color: #facc15;
  border-color: rgba(234, 179, 8, 0.3);
}

.status-badge--discontinued,
.status-badge--unknown {
  background: rgba(161, 160, 159, 0.12);
  color: var(--text-muted);
  border-color: rgba(161, 160, 159, 0.25);
}
</style>
