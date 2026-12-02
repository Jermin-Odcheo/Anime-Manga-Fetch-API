<script setup>
import { computed } from 'vue';
import { Star } from '@lucide/vue';

const props = defineProps({
  score: { type: Number, default: null },
  compact: { type: Boolean, default: false },
});

const displayScore = computed(() => {
  if (typeof props.score !== 'number' || Number.isNaN(props.score) || props.score <= 0) {
    return 'N/A';
  }
  return props.score.toFixed(props.compact ? 1 : 2);
});

const tierClass = computed(() => {
  if (typeof props.score !== 'number' || props.score <= 0) return 'score-badge--muted';
  if (props.score >= 8.0) return 'score-badge--high';
  if (props.score >= 6.5) return 'score-badge--mid';
  return 'score-badge--low';
});
</script>

<template>
  <span class="score-badge" :class="tierClass">
    <Star :size="13" fill="currentColor" aria-hidden="true" />
    <span>{{ displayScore }}</span>
  </span>
</template>

<style scoped>
.score-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-full);
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.2;
  background: rgba(24, 25, 28, 0.88);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.score-badge--high {
  color: var(--primary-color);
}

.score-badge--mid {
  color: #facc15;
}

.score-badge--low {
  color: var(--text-light);
}

.score-badge--muted {
  color: var(--text-muted);
}
</style>
