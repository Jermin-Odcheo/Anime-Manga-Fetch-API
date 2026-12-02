<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  getTopAnime,
  getSeasonalAnime,
  getUpcomingAnime,
  getSchedules,
  searchAnime,
} from '@/services/api';
import { useCatalogStore } from '@/stores/catalogStore.js';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import { getCurrentSeason } from '@/utils/season.js';
import MediaGrid from '@/components/common/MediaGrid.vue';
import SkeletonGrid from '@/components/common/SkeletonGrid.vue';
import PaginationBar from '@/components/common/PaginationBar.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const catalog = useCatalogStore();
const prefs = usePreferencesStore();

const currentSeasonInfo = getCurrentSeason();

const tabs = [
  { key: 'catalog', label: 'Explore All' },
  { key: 'top', label: 'Top Ranked' },
  { key: 'airing', label: 'Airing Now' },
  { key: 'seasonal', label: 'Seasons' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'schedule', label: 'Weekly Schedule' },
];

const weekdays = [
  { key: 'today', label: 'Today (JST)' },
  { key: 'monday', label: 'Mon' },
  { key: 'tuesday', label: 'Tue' },
  { key: 'wednesday', label: 'Wed' },
  { key: 'thursday', label: 'Thu' },
  { key: 'friday', label: 'Fri' },
  { key: 'saturday', label: 'Sat' },
  { key: 'sunday', label: 'Sun' },
];

const animeFormats = [
  { value: 'all', label: 'All Formats' },
  { value: 'tv', label: 'TV Series' },
  { value: 'movie', label: 'Movie' },
  { value: 'ova', label: 'OVA' },
  { value: 'ona', label: 'ONA' },
  { value: 'special', label: 'Special' },
];

const activeTab = ref('catalog');
const currentPage = ref(1);
const items = ref([]);
const pagination = ref({ total: 0, lastVisiblePage: 1, perPage: 24 });
const loading = ref(false);
const error = ref(null);

const state = reactive({
  format: 'all',
  genre: 'all',
  status: 'all',
  sort: 'popularity-asc',
  topFilter: '',
  seasonYear: currentSeasonInfo.year,
  seasonName: currentSeasonInfo.season,
  scheduleDay: 'today',
});

let activeController = null;

const seasonYears = computed(() => {
  if (catalog.availableSeasons.length) {
    return catalog.availableSeasons.map((s) => s.year);
  }
  const years = [];
  for (let y = currentSeasonInfo.year + 1; y >= 1990; y--) years.push(y);
  return years;
});

const isRanked = computed(() => activeTab.value === 'top');

function syncFromRoute() {
  const tab = typeof route.query.tab === 'string' ? route.query.tab : 'catalog';
  activeTab.value = tabs.some((t) => t.key === tab) ? tab : 'catalog';
  const page = Number.parseInt(route.query.page, 10);
  currentPage.value = Number.isFinite(page) && page > 0 ? page : 1;
  if (typeof route.query.genre === 'string') state.genre = route.query.genre;
}

function selectTab(tabKey) {
  router.replace({ name: 'anime-browse', query: { tab: tabKey } });
}

function goToPage(page) {
  router.replace({
    name: 'anime-browse',
    query: { ...route.query, tab: activeTab.value, page: String(page) },
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function fetchViewData() {
  if (activeController) activeController.abort();
  const controller = new AbortController();
  activeController = controller;

  loading.value = true;
  error.value = null;

  try {
    const sfwMode = prefs.sfwMode;
    let res;

    if (activeTab.value === 'top') {
      res = await getTopAnime(
        {
          filter: state.topFilter,
          type: state.format,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else if (activeTab.value === 'airing') {
      res = await getTopAnime(
        {
          filter: 'airing',
          type: state.format,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else if (activeTab.value === 'seasonal') {
      res = await getSeasonalAnime(
        {
          year: state.seasonYear,
          season: state.seasonName,
          filter: state.format,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else if (activeTab.value === 'upcoming') {
      res = await getUpcomingAnime(
        {
          filter: state.format,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else if (activeTab.value === 'schedule') {
      res = await getSchedules(
        {
          filter: state.scheduleDay,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else {
      res = await searchAnime(
        {
          type: state.format,
          status: state.status,
          genres: state.genre !== 'all' ? [state.genre] : [],
          sort: state.sort,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    }

    items.value = res.items;
    pagination.value = res.pagination;
  } catch (err) {
    if (err?.name === 'AbortError') return;
    error.value = err;
    items.value = [];
  } finally {
    if (activeController === controller) {
      loading.value = false;
      activeController = null;
    }
  }
}

function resetPageAndReload() {
  if (currentPage.value !== 1) {
    goToPage(1);
  } else {
    fetchViewData();
  }
}

onMounted(async () => {
  await Promise.all([catalog.ensureGenresLoaded(), catalog.ensureSeasonsLoaded()]);
  syncFromRoute();
  fetchViewData();
});

watch(
  () => route.query,
  () => {
    syncFromRoute();
    fetchViewData();
  }
);

watch(
  () => prefs.sfwMode,
  async () => {
    await catalog.ensureGenresLoaded(true);
    fetchViewData();
  }
);

onUnmounted(() => {
  if (activeController) activeController.abort();
});
</script>

<template>
  <div class="container browse-page">
    <div class="section-header">
      <div>
        <h1 class="section-title">Anime Discovery</h1>
        <p class="section-subtitle">Explore rankings, seasonal archives, upcoming premieres, and broadcast schedules</p>
      </div>
    </div>

    <div class="tabs-bar" role="tablist" aria-label="Anime discovery views">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.key"
        class="tab-pill"
        :class="{ 'tab-pill--active': activeTab === tab.key }"
        @click="selectTab(tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Contextual Controls -->
    <section class="controls-bar">
      <template v-if="activeTab === 'catalog'">
        <div class="control-item">
          <label for="a-format">Format</label>
          <select id="a-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in animeFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>

        <div class="control-item">
          <label for="a-genre">Genre</label>
          <select id="a-genre" v-model="state.genre" class="select-control" @change="resetPageAndReload">
            <option value="all">All Genres</option>
            <option v-for="g in catalog.animeGenres" :key="g.malId" :value="String(g.malId)">
              {{ g.name }}
            </option>
          </select>
        </div>

        <div class="control-item">
          <label for="a-status">Status</label>
          <select id="a-status" v-model="state.status" class="select-control" @change="resetPageAndReload">
            <option value="all">All</option>
            <option value="ongoing">Currently Airing</option>
            <option value="completed">Finished Airing</option>
            <option value="upcoming">Upcoming</option>
          </select>
        </div>

        <div class="control-item">
          <label for="a-sort">Sort</label>
          <select id="a-sort" v-model="state.sort" class="select-control" @change="resetPageAndReload">
            <option value="popularity-asc">Most Popular</option>
            <option value="rating-desc">Highest Score</option>
            <option value="members-desc">Most Members</option>
            <option value="year-desc">Newest First</option>
            <option value="title-asc">Title (A → Z)</option>
          </select>
        </div>
      </template>

      <template v-else-if="activeTab === 'top'">
        <div class="control-item">
          <label for="top-filter">Ranking Subset</label>
          <select id="top-filter" v-model="state.topFilter" class="select-control" @change="resetPageAndReload">
            <option value="">Top Rated (Score)</option>
            <option value="bypopularity">Most Popular</option>
            <option value="favorite">Most Favorited</option>
            <option value="airing">Top Airing</option>
            <option value="upcoming">Top Upcoming</option>
          </select>
        </div>

        <div class="control-item">
          <label for="top-format">Format</label>
          <select id="top-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in animeFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>
      </template>

      <template v-else-if="activeTab === 'seasonal'">
        <div class="control-item">
          <label for="s-year">Year</label>
          <select id="s-year" v-model.number="state.seasonYear" class="select-control" @change="resetPageAndReload">
            <option v-for="y in seasonYears" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>

        <div class="control-item">
          <label for="s-season">Season</label>
          <select id="s-season" v-model="state.seasonName" class="select-control" @change="resetPageAndReload">
            <option value="winter">Winter</option>
            <option value="spring">Spring</option>
            <option value="summer">Summer</option>
            <option value="fall">Fall</option>
          </select>
        </div>

        <div class="control-item">
          <label for="s-format">Format</label>
          <select id="s-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in animeFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>
      </template>

      <template v-else-if="activeTab === 'schedule'">
        <div class="weekday-pills">
          <button
            v-for="day in weekdays"
            :key="day.key"
            type="button"
            class="day-pill"
            :class="{ 'day-pill--active': state.scheduleDay === day.key }"
            @click="state.scheduleDay = day.key; resetPageAndReload()"
          >
            {{ day.label }}
          </button>
        </div>
      </template>

      <template v-else>
        <div class="control-item">
          <label for="other-format">Format</label>
          <select id="other-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in animeFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>
      </template>
    </section>

    <ErrorBanner v-if="error" title="Failed to load anime" :message="error.message" @retry="fetchViewData" />
    <SkeletonGrid v-else-if="loading" :count="12" />
    <EmptyState
      v-else-if="items.length === 0"
      title="No anime found"
      description="No entries match the current selection."
    />
    <template v-else>
      <MediaGrid
        :items="items"
        :ranked="isRanked"
        :start-rank="(currentPage - 1) * 24 + 1"
      />
      <PaginationBar
        :current-page="currentPage"
        :last-page="pagination.lastVisiblePage"
        :total-items="pagination.total"
        @page-change="goToPage"
      />
    </template>
  </div>
</template>

<style scoped>
.weekday-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.day-pill {
  padding: 0.48rem 0.85rem;
  border-radius: var(--radius-md);
  background: var(--bg-strip);
  border: 1px solid var(--border-color);
  color: var(--text-light);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.day-pill:hover {
  border-color: var(--primary-color);
}

.day-pill--active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--text-on-brand);
}
</style>
