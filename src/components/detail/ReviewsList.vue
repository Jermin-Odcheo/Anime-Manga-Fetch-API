<script setup>
import { ref } from 'vue';
import { Star, ThumbsUp } from '@lucide/vue';
import { formatDate } from '@/utils/formatters.js';

defineProps({
  reviews: { type: Array, required: true },
});

const expandedIds = ref(new Set());

function toggleExpand(id) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expandedIds.value = next;
}
</script>

<template>
  <section v-if="reviews.length" class="detail-section">
    <div class="section-header">
      <div>
        <h2 class="section-title">Community Reviews</h2>
        <p class="section-subtitle">Most helpful reviews (spoilers excluded by default)</p>
      </div>
    </div>

    <div class="reviews-list">
      <article v-for="rev in reviews.slice(0, 6)" :key="rev.malId" class="review-card">
        <div class="review-card__header">
          <div class="review-card__user">
            <img :src="rev.userAvatar" :alt="rev.username" class="review-card__avatar" loading="lazy" />
            <div>
              <strong>{{ rev.username }}</strong>
              <span class="review-card__date">{{ formatDate(rev.date) }}</span>
            </div>
          </div>

          <div class="review-card__meta">
            <span v-if="rev.score" class="review-card__score">
              <Star :size="13" fill="currentColor" aria-hidden="true" />
              {{ rev.score }} / 10
            </span>
            <span v-if="rev.reactions?.overall" class="review-card__helpful">
              <ThumbsUp :size="13" aria-hidden="true" />
              {{ rev.reactions.overall }}
            </span>
          </div>
        </div>

        <div v-if="rev.tags?.length || rev.isPreliminary" class="review-card__tags">
          <span v-for="tag in rev.tags" :key="tag" class="review-tag">{{ tag }}</span>
          <span v-if="rev.isPreliminary && !rev.tags?.includes('Preliminary')" class="review-tag">
            Preliminary
          </span>
        </div>

        <p
          class="review-card__body"
          :class="{ 'review-card__body--clamped': !expandedIds.has(rev.malId) }"
        >
          {{ rev.review }}
        </p>

        <button
          v-if="rev.review && rev.review.length > 260"
          type="button"
          class="review-card__toggle"
          @click="toggleExpand(rev.malId)"
        >
          {{ expandedIds.has(rev.malId) ? 'Show less' : 'Read full review' }}
        </button>
      </article>
    </div>
  </section>
</template>

<style scoped>
.reviews-list {
  display: grid;
  gap: 1rem;
}

.review-card {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.review-card__header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.review-card__user {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.review-card__avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  object-fit: cover;
}

.review-card__user strong {
  display: block;
  font-size: 0.92rem;
  color: var(--text-highlight);
}

.review-card__date {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.review-card__meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.review-card__score,
.review-card__helpful {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.82rem;
  font-weight: 700;
}

.review-card__score {
  color: var(--primary-color);
}

.review-card__helpful {
  color: var(--text-muted);
}

.review-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.review-tag {
  padding: 0.16rem 0.5rem;
  border-radius: var(--radius-sm);
  background: var(--bg-strip);
  font-size: 0.74rem;
  color: var(--text-muted);
}

.review-card__body {
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--text-light);
  white-space: pre-line;
}

.review-card__body--clamped {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.review-card__toggle {
  align-self: flex-start;
  background: none;
  border: none;
  color: var(--primary-color);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
