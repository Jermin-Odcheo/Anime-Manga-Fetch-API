<script setup>
import { ref } from 'vue';
import { Play, Music, Tv, ExternalLink, ChevronLeft, ChevronRight } from '@lucide/vue';
import { formatDate } from '@/utils/formatters.js';

defineProps({
  anime: { type: Object, required: true },
  staff: { type: Array, default: () => [] },
  episodes: { type: Array, default: () => [] },
  episodesPagination: { type: Object, default: () => ({ currentPage: 1, lastVisiblePage: 1 }) },
  episodesLoading: { type: Boolean, default: false },
});

const emit = defineEmits(['episode-page']);
const playTrailer = ref(false);
</script>

<template>
  <div class="anime-extras">
    <!-- Trailer & Streaming -->
    <section v-if="anime.trailer || anime.streamingLinks?.length" class="split-panel">
      <div v-if="anime.trailer" class="panel-box">
        <div class="section-header">
          <div>
            <h2 class="section-title">Trailer</h2>
            <p class="section-subtitle">{{ anime.trailer.title || 'Official Promotional Video' }}</p>
          </div>
        </div>

        <div v-if="playTrailer && anime.trailer.embedUrl" class="trailer-frame-wrap">
          <iframe
            :src="anime.trailer.embedUrl"
            title="Anime Trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            class="trailer-frame"
          ></iframe>
        </div>

        <div v-else class="trailer-poster" @click="playTrailer = Boolean(anime.trailer.embedUrl)">
          <img
            v-if="anime.trailer.thumbnail"
            :src="anime.trailer.thumbnail"
            :alt="anime.trailer.title || anime.title"
            class="trailer-poster__img"
          />
          <button
            v-if="anime.trailer.embedUrl"
            type="button"
            class="trailer-play-btn"
            aria-label="Play trailer"
          >
            <Play :size="26" fill="currentColor" aria-hidden="true" />
            <span>Watch Trailer</span>
          </button>
          <a
            v-else-if="anime.trailer.url"
            :href="anime.trailer.url"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            Open on YouTube <ExternalLink :size="15" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div v-if="anime.streamingLinks?.length || anime.externalLinks?.length" class="panel-box">
        <div v-if="anime.streamingLinks?.length" class="links-group">
          <div class="section-header">
            <div>
              <h2 class="section-title">
                <Tv :size="18" aria-hidden="true" />
                Where to Stream
              </h2>
            </div>
          </div>
          <div class="links-chips">
            <a
              v-for="link in anime.streamingLinks"
              :key="`${link.name}-${link.url}`"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="ext-chip ext-chip--accent"
            >
              <span>{{ link.name }}</span>
              <ExternalLink :size="13" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div v-if="anime.externalLinks?.length" class="links-group">
          <h3 class="sub-heading">External Resources</h3>
          <div class="links-chips">
            <a
              v-for="link in anime.externalLinks"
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
        </div>
      </div>
    </section>

    <!-- Theme Songs -->
    <section
      v-if="anime.themeSongs && (anime.themeSongs.openings.length || anime.themeSongs.endings.length)"
      class="split-panel"
    >
      <div v-if="anime.themeSongs.openings.length" class="panel-box">
        <div class="section-header">
          <h2 class="section-title">
            <Music :size="18" aria-hidden="true" />
            Opening Themes
          </h2>
        </div>
        <ul class="theme-list">
          <li v-for="(op, idx) in anime.themeSongs.openings" :key="`op-${idx}`">{{ op }}</li>
        </ul>
      </div>

      <div v-if="anime.themeSongs.endings.length" class="panel-box">
        <div class="section-header">
          <h2 class="section-title">
            <Music :size="18" aria-hidden="true" />
            Ending Themes
          </h2>
        </div>
        <ul class="theme-list">
          <li v-for="(ed, idx) in anime.themeSongs.endings" :key="`ed-${idx}`">{{ ed }}</li>
        </ul>
      </div>
    </section>

    <!-- Staff -->
    <section v-if="staff.length">
      <div class="section-header">
        <div>
          <h2 class="section-title">Key Staff</h2>
          <p class="section-subtitle">Directors, creators, and production staff</p>
        </div>
      </div>

      <div class="staff-grid">
        <div v-for="person in staff.slice(0, 8)" :key="person.malId" class="staff-card">
          <img :src="person.image" :alt="person.name" class="staff-card__img" loading="lazy" />
          <div class="staff-card__info">
            <strong class="staff-card__name">{{ person.name }}</strong>
            <span class="staff-card__pos">{{ person.positions.join(', ') }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Episodes -->
    <section v-if="episodes.length">
      <div class="section-header">
        <div>
          <h2 class="section-title">Episodes</h2>
          <p class="section-subtitle">Episode list and air dates</p>
        </div>

        <div v-if="episodesPagination.lastVisiblePage > 1" class="ep-pager">
          <button
            type="button"
            class="btn btn-secondary"
            :disabled="episodesLoading || episodesPagination.currentPage <= 1"
            @click="emit('episode-page', episodesPagination.currentPage - 1)"
          >
            <ChevronLeft :size="15" aria-hidden="true" /> Prev
          </button>
          <span class="ep-pager__label">
            Page {{ episodesPagination.currentPage }} / {{ episodesPagination.lastVisiblePage }}
          </span>
          <button
            type="button"
            class="btn btn-secondary"
            :disabled="episodesLoading || episodesPagination.currentPage >= episodesPagination.lastVisiblePage"
            @click="emit('episode-page', episodesPagination.currentPage + 1)"
          >
            Next <ChevronRight :size="15" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="episodes-list" :class="{ 'episodes-list--loading': episodesLoading }">
        <div v-for="ep in episodes" :key="ep.number" class="episode-row">
          <span class="episode-row__num">EP {{ ep.number }}</span>
          <div class="episode-row__main">
            <strong class="episode-row__title">{{ ep.title }}</strong>
            <span v-if="ep.aired" class="episode-row__date">{{ formatDate(ep.aired) }}</span>
          </div>
          <div class="episode-row__badges">
            <span v-if="ep.filler" class="ep-flag ep-flag--filler">Filler</span>
            <span v-if="ep.recap" class="ep-flag ep-flag--recap">Recap</span>
            <span v-if="ep.score" class="ep-score">★ {{ ep.score.toFixed(2) }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.anime-extras {
  display: flex;
  flex-direction: column;
  gap: 2.25rem;
}

.split-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.panel-box {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.trailer-frame-wrap,
.trailer-poster {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--bg-strip);
  border: 1px solid var(--border-subtle);
}

.trailer-frame {
  width: 100%;
  height: 100%;
  border: 0;
}

.trailer-poster {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trailer-poster__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.7);
}

.trailer-play-btn {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.8rem 1.35rem;
  border-radius: var(--radius-full);
  background: var(--primary-color);
  color: var(--text-on-brand);
  font-weight: 800;
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow);
}

.links-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sub-heading {
  font-size: 0.95rem;
  color: var(--text-muted);
  font-weight: 700;
  margin-top: 0.5rem;
}

.links-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.ext-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.8rem;
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-light);
  transition: border-color 0.18s ease, color 0.18s ease;
}

.ext-chip--accent {
  border-color: rgba(255, 164, 4, 0.4);
}

.ext-chip:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.theme-list {
  list-style: none;
  display: grid;
  gap: 0.5rem;
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1rem 1.15rem;
  font-size: 0.88rem;
  color: var(--text-light);
}

.theme-list li {
  padding-bottom: 0.45rem;
  border-bottom: 1px solid var(--border-subtle);
}

.theme-list li:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.staff-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 0.8rem;
}

.staff-card {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 0.6rem;
}

.staff-card__img {
  width: 48px;
  height: 64px;
  object-fit: cover;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.staff-card__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.staff-card__name {
  font-size: 0.88rem;
  color: var(--text-highlight);
}

.staff-card__pos {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.ep-pager {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.ep-pager__label {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 600;
}

.episodes-list {
  display: grid;
  gap: 0.5rem;
}

.episodes-list--loading {
  opacity: 0.6;
}

.episode-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  padding: 0.75rem 1rem;
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.episode-row__num {
  min-width: 64px;
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--primary-color);
}

.episode-row__main {
  flex: 1;
  min-width: 200px;
  display: flex;
  flex-direction: column;
}

.episode-row__title {
  font-size: 0.92rem;
  color: var(--text-highlight);
}

.episode-row__date {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.episode-row__badges {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.ep-flag {
  padding: 0.15rem 0.45rem;
  border-radius: var(--radius-sm);
  font-size: 0.72rem;
  font-weight: 700;
}

.ep-flag--filler {
  background: rgba(255, 164, 4, 0.15);
  color: var(--primary-color);
}

.ep-flag--recap {
  background: rgba(59, 130, 246, 0.15);
  color: #60a5fa;
}

.ep-score {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--primary-color);
}
</style>
