<script setup>
defineProps({
  stats: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <section class="stats-grid" aria-label="Catalog statistics">
    <div v-for="stat in stats" :key="stat.label" class="stat-card">
      <div v-if="loading" class="stat-skeleton skeleton-shimmer"></div>
      <div v-else class="stat-card__value">{{ stat.value }}</div>
      <div class="stat-card__label">{{ stat.label }}</div>
    </div>
  </section>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.15rem 1.25rem;
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 164, 4, 0.35);
}

.stat-card__value {
  font-size: 1.65rem;
  font-weight: 800;
  color: var(--primary-color);
  line-height: 1.2;
}

.stat-card__label {
  font-size: 0.84rem;
  color: var(--text-muted);
  margin-top: 0.25rem;
}

.stat-skeleton {
  width: 55%;
  height: 1.8rem;
  border-radius: var(--radius-sm);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
