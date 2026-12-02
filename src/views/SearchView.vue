<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search, SlidersHorizontal, RotateCcw } from '@lucide/vue';
import { searchAnime, searchManga } from '@/services/api';
import { useCatalogStore } from '@/stores/catalogStore.js';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import StatBar from '@/components/common/StatBar.vue';
import MediaGrid from '@/components/common/MediaGrid.vue';
import SkeletonGrid from '@/components/common/SkeletonGrid.vue';
import PaginationBar from '@/components/common/PaginationBar.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const catalog = useCatalogStore();
const prefs = usePreferencesStore();

const filtersOpen = ref(true);
const loading = ref(false);
const error = ref(null);
const results = ref([]);
const totalAnime = ref(0);
const totalManga = ref(0);
const lastPage = ref(1);
const currentPage = ref(1);

const filters = reactive({
  q: '',
  type: 'all',
  status: 'all',
  genre: 'all',
  minYear: '',
  maxYear: '',
  minScore: '0',
  sort: 'rating-desc',
});

let searchDebounceTimer = null;
let activeController = null;

const availableGenres = computed(() => {
  if (filters.type === 'manga') return catalog.mangaGenres;
  return catalog.animeGenres;
});

const grandTotal = computed(() => {
  if (filters.type === 'anime') return totalAnime.value;
  if (filters.type === 'manga') return totalManga.value;
  return totalAnime.value + totalManga.value;
});

const searchStats = computed(() => {
  const scored = results.value.filter((i) => typeof i.score === 'number' && i.score > 0);
  const avg = scored.length
    ? (scored.reduce((sum, i) => sum + i.score, 0) / scored.length).toFixed(2)
    : 'N/A';

  return [
    { label: 'Total Results', value: grandTotal.value.toLocaleString() },
    { label: 'Anime Matches', value: filters.type === 'manga' ? '0' : totalAnime.value.toLocaleString() },
    { label: 'Manga Matches', value: filters.type === 'anime' ? '0' : totalManga.value.toLocaleString() },
    { label: 'Page Avg Score', value: avg },
  ];
});

function syncFromRoute() {
  const q = route.query;
  filters.q = typeof q.q === 'string' ? q.q : '';
  filters.type = ['all', 'anime', 'manga'].includes(q.type) ? q.type : 'all';
  filters.status = ['all', 'ongoing', 'completed', 'upcoming'].includes(q.status) ? q.status : 'all';
  filters.genre = typeof q.genre === 'string' && q.genre ? q.genre : 'all';
  filters.minYear = typeof q.minYear === 'string' ? q.minYear : '';
  filters.maxYear = typeof q.maxYear === 'string' ? q.maxYear : '';
  filters.minScore = typeof q.minScore === 'string' ? q.minScore : '0';
  filters.sort = typeof q.sort === 'string' ? q.sort : (filters.q ? 'relevance' : 'rating-desc');
  const parsedPage = Number.parseInt(q.page, 10);
  currentPage.value = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
}

function pushQuery(page = 1) {
  const query = {};
  if (filters.q.trim()) query.q = filters.q.trim();
  if (filters.type !== 'all') query.type = filters.type;
  if (filters.status !== 'all') query.status = filters.status;
  if (filters.genre !== 'all') query.genre = filters.genre;
  if (filters.minYear) query.minYear = String(filters.minYear);
  if (filters.maxYear) query.maxYear = String(filters.maxYear);
  if (filters.minScore !== '0') query.minScore = filters.minScore;
  if (filters.sort && filters.sort !== 'rating-desc') query.sort = filters.sort;
  if (page > 1) query.page = String(page);
  router.replace({ name: 'search', query });
}

function sortCombined(items, sortKey) {
  const copy = [...items];
  switch (sortKey) {
    case 'rating-asc':
      return copy.sort((a, b) => (a.score ?? 99) - (b.score ?? 99));
    case 'popularity-asc':
      return copy.sort((a, b) => (a.popularity ?? 999999) - (b.popularity ?? 999999));
    case 'members-desc':
      return copy.sort((a, b) => (b.members ?? 0) - (a.members ?? 0));
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'title-desc':
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    case 'year-desc':
      return copy.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    case 'year-asc':
      return copy.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    case 'relevance':
      return copy;
    default:
      return copy.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }
}

async function runSearch() {
  if (activeController) activeController.abort();
  const controller = new AbortController();
  activeController = controller;

  loading.value = true;
  error.value = null;

  try {
    const commonParams = {
      q: filters.q,
      page: currentPage.value,
      status: filters.status,
      genres: filters.genre !== 'all' ? [filters.genre] : [],
      minYear: filters.minYear ? Number(filters.minYear) : null,
      maxYear: filters.maxYear ? Number(filters.maxYear) : null,
      minScore: Number(filters.minScore) || null,
      sort: filters.sort,
      sfwMode: prefs.sfwMode,
    };

    if (filters.type === 'anime') {
      const res = await searchAnime({ ...commonParams, limit: 24 }, { signal: controller.signal });
      results.value = res.items;
      totalAnime.value = res.pagination.total;
      totalManga.value = 0;
      lastPage.value = res.pagination.lastVisiblePage;
    } else if (filters.type === 'manga') {
      const res = await searchManga({ ...commonParams, limit: 24 }, { signal: controller.signal });
      results.value = res.items;
      totalAnime.value = 0;
      totalManga.value = res.pagination.total;
      lastPage.value = res.pagination.lastVisiblePage;
    } else {
      const [animeRes, mangaRes] = await Promise.all([
        searchAnime({ ...commonParams, limit: 15 }, { signal: controller.signal }),
        searchManga({ ...commonParams, limit: 15 }, { signal: controller.signal }),
      ]);
      totalAnime.value = animeRes.pagination.total;
      totalManga.value = mangaRes.pagination.total;
      lastPage.value = Math.max(
        animeRes.pagination.lastVisiblePage,
        mangaRes.pagination.lastVisiblePage,
        1
      );
      results.value = sortCombined([...animeRes.items, ...mangaRes.items], filters.sort);
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
    error.value = err;
    results.value = [];
  } finally {
    if (activeController === controller) {
      loading.value = false;
      activeController = null;
    }
  }
}

function scheduleSearch() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    pushQuery(1);
  }, 420);
}

function applyImmediate() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  pushQuery(1);
}

function clearFilters() {
  filters.q = '';
  filters.type = 'all';
  filters.status = 'all';
  filters.genre = 'all';
  filters.minYear = '';
  filters.maxYear = '';
  filters.minScore = '0';
  filters.sort = 'rating-desc';
  pushQuery(1);
}

function handlePageChange(page) {
  pushQuery(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

onMounted(async () => {
  await catalog.ensureGenresLoaded();
  syncFromRoute();
  runSearch();
});

watch(
  () => route.query,
  () => {
    syncFromRoute();
    runSearch();
  }
);

watch(
  () => prefs.sfwMode,
  async () => {
    await catalog.ensureGenresLoaded(true);
    runSearch();
  }
);

onUnmounted(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  if (activeController) activeController.abort();
});
</script>

<template>
  <div class="container search-page">
    <div class="section-header">
      <div>
        <h1 class="section-title">Search &amp; Filter Catalogue</h1>
        <p class="section-subtitle">Search across anime and manga with live Tenrai API parameters</p>
      </div>
      <button type="button" class="btn btn-secondary" @click="filtersOpen = !filtersOpen">
        <SlidersHorizontal :size="16" aria-hidden="true" />
        <span>{{ filtersOpen ? 'Hide Filters' : 'Show Filters' }}</span>
      </button>
    </div>

    <section class="search-panel">
      <form class="search-panel__bar" @submit.prevent="applyImmediate">
        <label for="search-page-input" class="sr-only">Search titles</label>
        <div class="search-panel__input-wrap">
          <Search :size="18" class="search-panel__icon" aria-hidden="true" />
          <input
            id="search-page-input"
            v-model="filters.q"
            type="search"
            class="input-control search-panel__input"
            placeholder="Search anime or manga titles..."
            @input="scheduleSearch"
          />
        </div>
        <button type="submit" class="btn btn-primary">Search</button>
        <button type="button" class="btn btn-ghost" @click="clearFilters">
          <RotateCcw :size="15" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </form>

      <div v-if="filtersOpen" class="filters-grid">
        <div class="filter-field">
          <label for="f-type">Media Type</label>
          <select id="f-type" v-model="filters.type" class="select-control" @change="applyImmediate">
            <option value="all">All (Anime &amp; Manga)</option>
            <option value="anime">Anime Only</option>
            <option value="manga">Manga Only</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="f-status">Status</label>
          <select id="f-status" v-model="filters.status" class="select-control" @change="applyImmediate">
            <option value="all">All Statuses</option>
            <option value="ongoing">Currently Airing / Publishing</option>
            <option value="completed">Completed</option>
            <option value="upcoming">Upcoming</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="f-genre">Genre / Theme</label>
          <select id="f-genre" v-model="filters.genre" class="select-control" @change="applyImmediate">
            <option value="all">All Genres</option>
            <option v-for="g in availableGenres" :key="g.malId" :value="String(g.malId)">
              {{ g.name }} ({{ g.count.toLocaleString() }})
            </option>
          </select>
        </div>

        <div class="filter-field">
          <label for="f-min-score">Minimum Score</label>
          <select id="f-min-score" v-model="filters.minScore" class="select-control" @change="applyImmediate">
            <option value="0">Any Score</option>
            <option value="5">5.0+</option>
            <option value="6">6.0+</option>
            <option value="7">7.0+ (Good)</option>
            <option value="8">8.0+ (Great)</option>
            <option value="9">9.0+ (Masterpiece)</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="f-min-year">Year From</label>
          <input
            id="f-min-year"
            v-model="filters.minYear"
            type="number"
            min="1917"
            max="2030"
            class="input-control"
            placeholder="e.g. 2000"
            @input="scheduleSearch"
          />
        </div>

        <div class="filter-field">
          <label for="f-max-year">Year To</label>
          <input
            id="f-max-year"
            v-model="filters.maxYear"
            type="number"
            min="1917"
            max="2030"
            class="input-control"
            placeholder="e.g. 2026"
            @input="scheduleSearch"
          />
        </div>

        <div class="filter-field">
          <label for="f-sort">Sort By</label>
          <select id="f-sort" v-model="filters.sort" class="select-control" @change="applyImmediate">
            <option v-if="filters.q.trim()" value="relevance">Best Match</option>
            <option value="rating-desc">Score (Highest First)</option>
            <option value="rating-asc">Score (Lowest First)</option>
            <option value="popularity-asc">Most Popular</option>
            <option value="members-desc">Most Members</option>
            <option value="title-asc">Title (A → Z)</option>
            <option value="title-desc">Title (Z → A)</option>
            <option value="year-desc">Release Year (Newest)</option>
            <option value="year-asc">Release Year (Oldest)</option>
          </select>
        </div>
      </div>
    </section>

    <StatBar :stats="searchStats" :loading="loading" />

    <ErrorBanner
      v-if="error"
      title="Search failed"
      :message="error.message"
      @retry="runSearch"
    />

    <SkeletonGrid v-else-if="loading" :count="12" />

    <EmptyState
      v-else-if="results.length === 0"
      title="No matching titles found"
      description="Try broadening your search terms, clearing year bounds, or choosing another genre."
      action-label="Clear All Filters"
      @action="clearFilters"
    />

    <template v-else>
      <MediaGrid :items="results" />
      <PaginationBar
        :current-page="currentPage"
        :last-page="lastPage"
        :total-items="grandTotal"
        @page-change="handlePageChange"
      />
    </template>
  </div>
</template>

<style scoped>
.search-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.search-panel {
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.search-panel__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.search-panel__input-wrap {
  position: relative;
  flex: 1;
  min-width: 240px;
}

.search-panel__icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-panel__input {
  padding-left: 2.4rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
  gap: 0.9rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-subtle);
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.filter-field label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
}
</style>
