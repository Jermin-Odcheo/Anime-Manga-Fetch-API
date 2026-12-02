<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { ArrowRight, Flame, Trophy, Calendar, BookOpen, Sparkles, Search } from '@lucide/vue';
import { useDiscoveryStore } from '@/stores/discoveryStore.js';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import StatBar from '@/components/common/StatBar.vue';
import MediaGrid from '@/components/common/MediaGrid.vue';
import SkeletonGrid from '@/components/common/SkeletonGrid.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import RecommendationPairCard from '@/components/common/RecommendationPairCard.vue';

const router = useRouter();
const discovery = useDiscoveryStore();
const prefs = usePreferencesStore();

const heroQuery = ref('');

const spotlight = computed(() => discovery.seasonalAnime[0] || discovery.topAnime[0] || null);

const homeStats = computed(() => {
  const counts = discovery.uniqueCount();
  return [
    { label: 'Unique Titles Loaded', value: counts.total },
    { label: 'Anime Titles', value: counts.anime },
    { label: 'Manga Titles', value: counts.manga },
    { label: 'Average Score', value: counts.avgScore },
  ];
});

function submitHeroSearch() {
  const q = heroQuery.value.trim();
  router.push({ name: 'search', query: q ? { q } : {} });
}

onMounted(() => {
  discovery.loadHomepage();
});

watch(
  () => prefs.sfwMode,
  () => discovery.loadHomepage(true)
);
</script>

<template>
  <div class="container home-page">
    <!-- Hero Spotlight -->
    <section class="hero">
      <div class="hero__content">
        <span class="hero__eyebrow">Powered by Tenrai API v1</span>
        <h1 class="hero__title">
          Discover <span class="hero__accent">Anime</span> &amp; <span class="hero__accent">Manga</span> Worth Watching
        </h1>
        <p class="hero__subtitle">
          Explore seasonal premieres, MyAnimeList top rankings, weekly broadcast schedules, and community recommendations in one clean archive.
        </p>

        <form class="hero__search" @submit.prevent="submitHeroSearch">
          <label for="hero-search-input" class="sr-only">Search anime or manga</label>
          <Search :size="18" class="hero__search-icon" aria-hidden="true" />
          <input
            id="hero-search-input"
            v-model="heroQuery"
            type="search"
            class="hero__search-input"
            placeholder="Search by title, e.g. Frieren, Berserk, Cowboy Bebop..."
          />
          <button type="submit" class="btn btn-primary">Search</button>
        </form>

        <div class="hero__cta-row">
          <RouterLink :to="{ name: 'anime-browse' }" class="btn btn-secondary">
            Browse Anime
          </RouterLink>
          <RouterLink :to="{ name: 'manga-browse' }" class="btn btn-secondary">
            Browse Manga
          </RouterLink>
          <RouterLink :to="{ name: 'anime-browse', query: { tab: 'schedule' } }" class="btn btn-ghost">
            Weekly Schedule
          </RouterLink>
        </div>
      </div>

      <RouterLink
        v-if="spotlight"
        :to="{ name: 'anime-detail', params: { id: spotlight.malId } }"
        class="hero__spotlight"
      >
        <img :src="spotlight.image" :alt="spotlight.title" class="hero__spotlight-img" />
        <div class="hero__spotlight-meta">
          <span class="hero__spotlight-tag">Seasonal Spotlight</span>
          <h2 class="hero__spotlight-title">{{ spotlight.title }}</h2>
          <p class="hero__spotlight-info">
            {{ spotlight.format || 'TV' }}
            <template v-if="spotlight.score"> • ★ {{ spotlight.score.toFixed(2) }}</template>
            <template v-if="spotlight.year"> • {{ spotlight.year }}</template>
          </p>
        </div>
      </RouterLink>
    </section>

    <StatBar :stats="homeStats" :loading="discovery.loading && !discovery.topAnime.length" />

    <ErrorBanner
      v-if="discovery.error"
      title="Could not load discovery catalog"
      :message="discovery.error.message"
      @retry="discovery.loadHomepage(true)"
    />

    <template v-else>
      <!-- Top 10 Anime -->
      <section class="home-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">
              <Trophy :size="20" class="title-icon" aria-hidden="true" />
              Top 10 Anime
            </h2>
            <p class="section-subtitle">Highest-rated anime across the MyAnimeList catalogue</p>
          </div>
          <RouterLink :to="{ name: 'anime-browse', query: { tab: 'top' } }" class="section-link">
            View Full Ranking <ArrowRight :size="15" aria-hidden="true" />
          </RouterLink>
        </div>
        <SkeletonGrid v-if="discovery.loading && !discovery.topAnime.length" :count="10" />
        <MediaGrid v-else :items="discovery.topAnime" ranked />
      </section>

      <!-- Top Airing / Trending Anime -->
      <section class="home-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">
              <Flame :size="20" class="title-icon" aria-hidden="true" />
              Trending &amp; Currently Airing
            </h2>
            <p class="section-subtitle">Top-ranked series broadcasting right now</p>
          </div>
          <RouterLink :to="{ name: 'anime-browse', query: { tab: 'airing' } }" class="section-link">
            Explore Airing <ArrowRight :size="15" aria-hidden="true" />
          </RouterLink>
        </div>
        <SkeletonGrid v-if="discovery.loading && !discovery.topAiring.length" :count="10" />
        <MediaGrid v-else :items="discovery.topAiring" />
      </section>

      <!-- Current Season -->
      <section class="home-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">
              <Calendar :size="20" class="title-icon" aria-hidden="true" />
              {{ discovery.seasonLabel }} Anime
            </h2>
            <p class="section-subtitle">Fresh releases from the current anime season</p>
          </div>
          <RouterLink :to="{ name: 'anime-browse', query: { tab: 'seasonal' } }" class="section-link">
            Full Season <ArrowRight :size="15" aria-hidden="true" />
          </RouterLink>
        </div>
        <SkeletonGrid v-if="discovery.loading && !discovery.seasonalAnime.length" :count="10" />
        <MediaGrid v-else :items="discovery.seasonalAnime" />
      </section>

      <!-- Top 10 Manga -->
      <section class="home-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">
              <BookOpen :size="20" class="title-icon" aria-hidden="true" />
              Top 10 Manga
            </h2>
            <p class="section-subtitle">Highest-rated manga, light novels, and manhwa</p>
          </div>
          <RouterLink :to="{ name: 'manga-browse' }" class="section-link">
            Browse Manga <ArrowRight :size="15" aria-hidden="true" />
          </RouterLink>
        </div>
        <SkeletonGrid v-if="discovery.loading && !discovery.topManga.length" :count="10" />
        <MediaGrid v-else :items="discovery.topManga" ranked />
      </section>

      <!-- Community Recommendations -->
      <section v-if="discovery.recommendations.length" class="home-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">
              <Sparkles :size="20" class="title-icon" aria-hidden="true" />
              Community Recommendations
            </h2>
            <p class="section-subtitle">Popular anime pairings recommended by fans</p>
          </div>
        </div>
        <div class="recs-grid">
          <RecommendationPairCard
            v-for="pair in discovery.recommendations"
            :key="pair.id"
            :pair="pair"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: 2.25rem;
}

.hero {
  display: grid;
  grid-template-columns: 1fr 290px;
  gap: 2rem;
  align-items: center;
  padding: 2rem;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, var(--bg-strip) 0%, var(--surface-raised) 100%);
  border: 1px solid rgba(255, 164, 4, 0.22);
  box-shadow: var(--shadow);
}

.hero__eyebrow {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.hero__title {
  font-size: clamp(1.75rem, 3vw, 2.55rem);
  font-weight: 800;
  line-height: 1.18;
  color: var(--text-highlight);
}

.hero__accent {
  color: var(--primary-color);
}

.hero__subtitle {
  margin-top: 0.75rem;
  color: var(--text-muted);
  font-size: 0.98rem;
  max-width: 600px;
}

.hero__search {
  position: relative;
  display: flex;
  gap: 0.55rem;
  margin-top: 1.35rem;
  max-width: 580px;
}

.hero__search-icon {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.hero__search-input {
  flex: 1;
  padding: 0.72rem 0.9rem 0.72rem 2.45rem;
  border-radius: var(--radius-md);
  background: var(--bg-deep);
  border: 1px solid var(--border-color);
  color: var(--text-light);
  font-size: 0.95rem;
}

.hero__search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.hero__cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.15rem;
}

.hero__spotlight {
  display: flex;
  flex-direction: column;
  background: var(--bg-deep);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.hero__spotlight:hover {
  transform: translateY(-3px);
  border-color: var(--primary-color);
}

.hero__spotlight-img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}

.hero__spotlight-meta {
  padding: 0.85rem 1rem;
}

.hero__spotlight-tag {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--primary-color);
  letter-spacing: 0.05em;
}

.hero__spotlight-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-highlight);
  margin-top: 0.2rem;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hero__spotlight-info {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 0.15rem;
}

.title-icon {
  color: var(--primary-color);
}

.recs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));
  gap: 1rem;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 1.4rem;
  }

  .hero__spotlight {
    max-width: 360px;
  }
}

@media (max-width: 520px) {
  .hero__search {
    flex-direction: column;
  }

  .hero__search-icon {
    top: 1.35rem;
  }

  .recs-grid {
    grid-template-columns: 1fr;
  }
}
</style>
