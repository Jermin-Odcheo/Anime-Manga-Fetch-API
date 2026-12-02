<template>
  <div class="detail-skeleton" aria-hidden="true">
    <div class="detail-skeleton__poster skeleton-shimmer"></div>
    <div class="detail-skeleton__lines">
      <div class="sk-line sk-line--lg skeleton-shimmer"></div>
      <div class="sk-line sk-line--md skeleton-shimmer"></div>
      <div class="sk-box skeleton-shimmer"></div>
    </div>
  </div>
</template>

<style scoped>
.detail-skeleton {
  display: grid;
  grid-template-columns: 270px 1fr;
  gap: 2rem;
}

.detail-skeleton__poster {
  aspect-ratio: 5 / 7;
  border-radius: var(--radius-lg);
}

.detail-skeleton__lines {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.sk-line {
  border-radius: var(--radius-md);
}

.sk-line--lg {
  height: 2.4rem;
  width: 65%;
}

.sk-line--md {
  height: 1.4rem;
  width: 40%;
}

.sk-box {
  height: 240px;
  border-radius: var(--radius-lg);
}

@media (max-width: 820px) {
  .detail-skeleton {
    grid-template-columns: 1fr;
  }
}
</style>
