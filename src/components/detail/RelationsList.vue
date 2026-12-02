<script setup>
import { RouterLink } from 'vue-router';
import { ExternalLink } from '@lucide/vue';

defineProps({
  relations: { type: Array, required: true },
});

function internalRoute(entry) {
  if (entry.type === 'anime') {
    return { name: 'anime-detail', params: { id: entry.mal_id } };
  }
  if (entry.type === 'manga') {
    return { name: 'manga-detail', params: { id: entry.mal_id } };
  }
  return null;
}
</script>

<template>
  <section v-if="relations.length" class="detail-section">
    <div class="section-header">
      <div>
        <h2 class="section-title">Related Entries</h2>
        <p class="section-subtitle">Adaptations, sequels, prequels, and spin-offs</p>
      </div>
    </div>

    <div class="relations-list">
      <div v-for="rel in relations" :key="rel.relation" class="relation-row">
        <span class="relation-row__type">{{ rel.relation }}</span>
        <div class="relation-row__entries">
          <template v-for="entry in rel.entry" :key="`${entry.type}-${entry.mal_id}`">
            <RouterLink
              v-if="internalRoute(entry)"
              :to="internalRoute(entry)"
              class="relation-chip"
            >
              <span>{{ entry.name }}</span>
              <small>({{ entry.type }})</small>
            </RouterLink>
            <a
              v-else
              :href="entry.url"
              target="_blank"
              rel="noopener noreferrer"
              class="relation-chip"
            >
              <span>{{ entry.name }}</span>
              <ExternalLink :size="12" aria-hidden="true" />
            </a>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.relations-list {
  display: grid;
  gap: 0.65rem;
}

.relation-row {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 0.75rem;
  align-items: baseline;
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 0.75rem 1rem;
}

.relation-row__type {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--primary-color);
}

.relation-row__entries {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.relation-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-sm);
  background: var(--bg-strip);
  border: 1px solid var(--border-color);
  font-size: 0.84rem;
  color: var(--text-light);
  transition: border-color 0.18s ease, color 0.18s ease;
}

.relation-chip small {
  color: var(--text-muted);
  text-transform: uppercase;
  font-size: 0.7rem;
}

.relation-chip:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

@media (max-width: 640px) {
  .relation-row {
    grid-template-columns: 1fr;
    gap: 0.4rem;
  }
}
</style>
