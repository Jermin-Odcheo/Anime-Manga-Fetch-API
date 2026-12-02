<script setup>
defineProps({
  count: { type: Number, default: 10 },
});
</script>

<template>
  <div class="media-grid" aria-hidden="true">
    <div v-for="n in count" :key="n" class="skeleton-card">
      <div class="skeleton-card__poster skeleton-shimmer"></div>
      <div class="skeleton-card__body">
        <div class="skeleton-card__line skeleton-card__line--title skeleton-shimmer"></div>
        <div class="skeleton-card__line skeleton-card__line--short skeleton-shimmer"></div>
        <div class="skeleton-card__line skeleton-card__line--pill skeleton-shimmer"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-card {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.skeleton-card__poster {
  aspect-ratio: 5 / 7;
  width: 100%;
}

.skeleton-card__body {
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.skeleton-card__line {
  height: 0.85rem;
  border-radius: var(--radius-sm);
}

.skeleton-card__line--title {
  height: 1.05rem;
  width: 88%;
}

.skeleton-card__line--short {
  width: 54%;
}

.skeleton-card__line--pill {
  width: 40%;
  height: 1.2rem;
}
</style>
