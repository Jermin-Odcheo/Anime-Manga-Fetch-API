<script setup>
import { RouterLink } from 'vue-router';
import { ArrowRight, ThumbsUp } from '@lucide/vue';

defineProps({
  pair: { type: Object, required: true },
});

function entryRoute(malId, mediaType) {
  return {
    name: mediaType === 'manga' ? 'manga-detail' : 'anime-detail',
    params: { id: malId },
  };
}
</script>

<template>
  <article v-if="pair.entries.length >= 2" class="rec-pair">
    <div class="rec-pair__items">
      <RouterLink
        :to="entryRoute(pair.entries[0].malId, pair.mediaType)"
        class="rec-pair__entry"
      >
        <img :src="pair.entries[0].image" :alt="pair.entries[0].title" class="rec-pair__thumb" loading="lazy" />
        <div class="rec-pair__info">
          <span class="rec-pair__hint">If you liked</span>
          <span class="rec-pair__title">{{ pair.entries[0].title }}</span>
        </div>
      </RouterLink>

      <ArrowRight :size="18" class="rec-pair__arrow" aria-hidden="true" />

      <RouterLink
        :to="entryRoute(pair.entries[1].malId, pair.mediaType)"
        class="rec-pair__entry"
      >
        <img :src="pair.entries[1].image" :alt="pair.entries[1].title" class="rec-pair__thumb" loading="lazy" />
        <div class="rec-pair__info">
          <span class="rec-pair__hint">Try watching</span>
          <span class="rec-pair__title">{{ pair.entries[1].title }}</span>
        </div>
      </RouterLink>
    </div>

    <div class="rec-pair__footer">
      <span class="rec-pair__votes">
        <ThumbsUp :size="13" aria-hidden="true" />
        {{ pair.votes }} community {{ pair.votes === 1 ? 'vote' : 'votes' }}
      </span>
      <p v-if="pair.content" class="rec-pair__excerpt">{{ pair.content }}</p>
    </div>
  </article>
</template>

<style scoped>
.rec-pair {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: border-color 0.2s ease;
}

.rec-pair:hover {
  border-color: rgba(255, 164, 4, 0.4);
}

.rec-pair__items {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.6rem;
}

.rec-pair__entry {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.35rem;
  border-radius: var(--radius-md);
  transition: background-color 0.18s ease;
}

.rec-pair__entry:hover {
  background: var(--bg-strip);
}

.rec-pair__thumb {
  width: 46px;
  height: 64px;
  object-fit: cover;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.rec-pair__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.rec-pair__hint {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--primary-color);
  font-weight: 700;
}

.rec-pair__title {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-highlight);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.rec-pair__arrow {
  color: var(--text-muted);
  flex-shrink: 0;
}

.rec-pair__footer {
  border-top: 1px solid var(--border-subtle);
  padding-top: 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.rec-pair__votes {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
}

.rec-pair__excerpt {
  font-size: 0.82rem;
  color: var(--text-light);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 560px) {
  .rec-pair__items {
    grid-template-columns: 1fr;
  }

  .rec-pair__arrow {
    transform: rotate(90deg);
    justify-self: center;
  }
}
</style>
