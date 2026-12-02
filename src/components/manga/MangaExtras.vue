<script setup>
import { ExternalLink } from '@lucide/vue';

defineProps({
  manga: { type: Object, required: true },
});
</script>

<template>
  <section v-if="manga.externalLinks?.length" class="manga-extras">
    <div class="section-header">
      <div>
        <h2 class="section-title">External Resources</h2>
        <p class="section-subtitle">Official sites and reference databases</p>
      </div>
    </div>

    <div class="links-chips">
      <a
        v-for="link in manga.externalLinks"
        :key="`${link.name}-${link.url}`"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        class="ext-chip"
      >
        <span>{{ link.name }}</span>
        <ExternalLink :size="13" aria-hidden="true" />
      </a>
    </div>
  </section>
</template>

<style scoped>
.links-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.ext-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.85rem;
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-light);
  transition: border-color 0.18s ease, color 0.18s ease;
}

.ext-chip:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}
</style>
