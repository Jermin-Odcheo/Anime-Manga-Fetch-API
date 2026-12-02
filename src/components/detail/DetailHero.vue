<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { ExternalLink, Star, Users, Heart, Award, TrendingUp } from '@lucide/vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { formatScore, formatCompactNumber, formatNumber } from '@/utils/formatters.js';

const props = defineProps({
  item: { type: Object, required: true },
});

const allTags = computed(() => [
  ...(props.item.genres || []),
  ...(props.item.themes || []),
  ...(props.item.demographics || []),
]);

function tagRoute(tag) {
  return {
    name: 'search',
    query: {
      type: props.item.mediaType,
      genre: String(tag.malId),
    },
  };
}
</script>

<template>
  <section class="detail-hero">
    <aside class="detail-hero__sidebar">
      <div class="detail-hero__poster-wrap">
        <img :src="item.image" :alt="item.title" class="detail-hero__poster" />
      </div>

      <div class="score-panel">
        <div class="score-panel__main">
          <Star :size="20" fill="currentColor" class="score-panel__star" aria-hidden="true" />
          <span class="score-panel__value">{{ formatScore(item.score) }}</span>
        </div>
        <p class="score-panel__sub">
          <template v-if="item.scoredBy">{{ formatNumber(item.scoredBy) }} users</template>
          <template v-else>Score pending</template>
        </p>
      </div>

      <div class="quick-stats">
        <div class="quick-stat">
          <Award :size="15" aria-hidden="true" />
          <span>Ranked</span>
          <strong>{{ item.rank ? `#${formatNumber(item.rank)}` : 'N/A' }}</strong>
        </div>
        <div class="quick-stat">
          <TrendingUp :size="15" aria-hidden="true" />
          <span>Popularity</span>
          <strong>{{ item.popularity ? `#${formatNumber(item.popularity)}` : 'N/A' }}</strong>
        </div>
        <div class="quick-stat">
          <Users :size="15" aria-hidden="true" />
          <span>Members</span>
          <strong>{{ formatCompactNumber(item.members) }}</strong>
        </div>
        <div class="quick-stat">
          <Heart :size="15" aria-hidden="true" />
          <span>Favorites</span>
          <strong>{{ formatCompactNumber(item.favorites) }}</strong>
        </div>
      </div>

      <a
        v-if="item.malUrl"
        :href="item.malUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-primary detail-hero__mal-btn"
      >
        <span>View on MyAnimeList</span>
        <ExternalLink :size="15" aria-hidden="true" />
      </a>
    </aside>

    <div class="detail-hero__main">
      <div class="detail-hero__badges">
        <span class="format-pill">{{ item.format || item.mediaType.toUpperCase() }}</span>
        <StatusBadge :status="item.status" :label="item.statusLabel" />
        <span v-if="item.year" class="year-pill">{{ item.year }}</span>
      </div>

      <h1 class="detail-hero__title">{{ item.title }}</h1>

      <p v-if="item.titleEnglish && item.titleEnglish !== item.title" class="detail-hero__alt">
        {{ item.titleEnglish }}
      </p>
      <p v-if="item.titleJapanese" class="detail-hero__jp">
        {{ item.titleJapanese }}
      </p>

      <div v-if="allTags.length" class="detail-hero__tags">
        <RouterLink
          v-for="tag in allTags"
          :key="`${tag.malId}-${tag.name}`"
          :to="tagRoute(tag)"
          class="tag-chip"
        >
          {{ tag.name }}
        </RouterLink>
      </div>

      <div class="facts-card">
        <slot name="facts" />
      </div>

      <div class="synopsis-block">
        <h2>Synopsis</h2>
        <p>{{ item.synopsis || 'No synopsis available for this entry yet.' }}</p>
      </div>

      <div v-if="item.background" class="background-block">
        <h3>Background</h3>
        <p>{{ item.background }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.detail-hero {
  display: grid;
  grid-template-columns: 270px 1fr;
  gap: 2rem;
  align-items: start;
}

.detail-hero__sidebar {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.detail-hero__poster-wrap {
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow);
  background: var(--placeholder-gradient);
}

.detail-hero__poster {
  width: 100%;
  aspect-ratio: 5 / 7;
  object-fit: cover;
}

.score-panel {
  background: var(--surface-raised);
  border: 1px solid rgba(255, 164, 4, 0.3);
  border-radius: var(--radius-lg);
  padding: 0.9rem 1rem;
  text-align: center;
}

.score-panel__main {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.score-panel__star {
  color: var(--primary-color);
}

.score-panel__value {
  font-size: 1.7rem;
  font-weight: 800;
  color: var(--text-highlight);
}

.score-panel__sub {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 0.15rem;
}

.quick-stats {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 0.85rem 1rem;
  display: grid;
  gap: 0.55rem;
}

.quick-stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.86rem;
  color: var(--text-muted);
}

.quick-stat strong {
  margin-left: auto;
  color: var(--text-highlight);
}

.detail-hero__mal-btn {
  width: 100%;
}

.detail-hero__main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.detail-hero__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.format-pill,
.year-pill {
  padding: 0.2rem 0.6rem;
  border-radius: var(--radius-sm);
  font-size: 0.76rem;
  font-weight: 700;
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  color: var(--text-highlight);
}

.detail-hero__title {
  font-size: clamp(1.6rem, 3vw, 2.25rem);
  font-weight: 800;
  line-height: 1.2;
  color: var(--text-highlight);
}

.detail-hero__alt {
  font-size: 1.05rem;
  color: var(--text-light);
  font-weight: 500;
}

.detail-hero__jp {
  font-size: 0.9rem;
  color: var(--text-muted);
}

.detail-hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.tag-chip {
  padding: 0.28rem 0.68rem;
  border-radius: var(--radius-full);
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-light);
  transition: border-color 0.18s ease, color 0.18s ease;
}

.tag-chip:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.facts-card {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1rem 1.15rem;
}

.synopsis-block h2,
.background-block h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-highlight);
  margin-bottom: 0.45rem;
}

.synopsis-block p,
.background-block p {
  color: var(--text-light);
  white-space: pre-line;
  line-height: 1.7;
  font-size: 0.95rem;
}

.background-block {
  padding: 1rem 1.15rem;
  background: var(--bg-strip);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
}

@media (max-width: 820px) {
  .detail-hero {
    grid-template-columns: 1fr;
  }

  .detail-hero__sidebar {
    max-width: 300px;
  }
}
</style>
