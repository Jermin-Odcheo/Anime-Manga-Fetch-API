<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getTopManga, searchManga } from '@/services/api';
import { useCatalogStore } from '@/stores/catalogStore.js';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import MediaGrid from '@/components/common/MediaGrid.vue';
import SkeletonGrid from '@/components/common/SkeletonGrid.vue';
import PaginationBar from '@/components/common/PaginationBar.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const catalog = useCatalogStore();
const prefs = usePreferencesStore();

const tabs = [
  { key: 'catalog', label: 'Explore All' },
  { key: 'top', label: 'Top Ranked' },
  { key: 'publishing', label: 'Publishing Now' },
];

const mangaFormats = [
  { value: 'all', label: 'All Formats' },
  { value: 'manga', label: 'Manga' },
  { value: 'lightnovel', label: 'Light Novel' },
  { value: 'novel', label: 'Novel' },
  { value: 'manhwa', label: 'Manhwa' },
  { value: 'manhua', label: 'Manhua' },
  { value: 'oneshot', label: 'One-shot' },
  { value: 'doujin', label: 'Doujinshi' },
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
});

let activeController = null;

const isRanked = computed(() => activeTab.value === 'top');

function syncFromRoute() {
  const tab = typeof route.query.tab === 'string' ? route.query.tab : 'catalog';
  activeTab.value = tabs.some((t) => t.key === tab) ? tab : 'catalog';
  const page = Number.parseInt(route.query.page, 10);
  currentPage.value = Number.isFinite(page) && page > 0 ? page : 1;
  if (typeof route.query.genre === 'string') state.genre = route.query.genre;
}

function selectTab(tabKey) {
  router.replace({ name: 'manga-browse', query: { tab: tabKey } });
}

function goToPage(page) {
  router.replace({
    name: 'manga-browse',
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
      res = await getTopManga(
        {
          filter: state.topFilter,
          type: state.format,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else if (activeTab.value === 'publishing') {
      res = await getTopManga(
        {
          filter: 'publishing',
          type: state.format,
          page: currentPage.value,
          limit: 24,
          sfwMode,
        },
        { signal: controller.signal }
      );
    } else {
      res = await searchManga(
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
  await catalog.ensureGenresLoaded();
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
        <h1 class="section-title">Manga &amp; Light Novel Discovery</h1>
        <p class="section-subtitle">Explore top-ranked manga, light novels, manhwa, and ongoing serializations</p>
      </div>
    </div>

    <div class="tabs-bar" role="tablist" aria-label="Manga discovery views">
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

    <section class="controls-bar">
      <template v-if="activeTab === 'catalog'">
        <div class="control-item">
          <label for="m-format">Format</label>
          <select id="m-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in mangaFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>

        <div class="control-item">
          <label for="m-genre">Genre</label>
          <select id="m-genre" v-model="state.genre" class="select-control" @change="resetPageAndReload">
            <option value="all">All Genres</option>
            <option v-for="g in catalog.mangaGenres" :key="g.malId" :value="String(g.malId)">
              {{ g.name }}
            </option>
          </select>
        </div>

        <div class="control-item">
          <label for="m-status">Publication Status</label>
          <select id="m-status" v-model="state.status" class="select-control" @change="resetPageAndReload">
            <option value="all">All</option>
            <option value="ongoing">Publishing</option>
            <option value="completed">Finished</option>
            <option value="upcoming">Upcoming</option>
            <option value="hiatus">On Hiatus</option>
            <option value="discontinued">Discontinued</option>
          </select>
        </div>

        <div class="control-item">
          <label for="m-sort">Sort</label>
          <select id="m-sort" v-model="state.sort" class="select-control" @change="resetPageAndReload">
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
          <label for="m-top-filter">Ranking Subset</label>
          <select id="m-top-filter" v-model="state.topFilter" class="select-control" @change="resetPageAndReload">
            <option value="">Top Rated (Score)</option>
            <option value="bypopularity">Most Popular</option>
            <option value="favorite">Most Favorited</option>
            <option value="publishing">Top Publishing</option>
            <option value="upcoming">Top Upcoming</option>
          </select>
        </div>

        <div class="control-item">
          <label for="m-top-format">Format</label>
          <select id="m-top-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in mangaFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>
      </template>

      <template v-else>
        <div class="control-item">
          <label for="m-pub-format">Format</label>
          <select id="m-pub-format" v-model="state.format" class="select-control" @change="resetPageAndReload">
            <option v-for="f in mangaFormats" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </div>
      </template>
    </section>

    <ErrorBanner v-if="error" title="Failed to load manga" :message="error.message" @retry="fetchViewData" />
    <SkeletonGrid v-else-if="loading" :count="12" />
    <EmptyState
      v-else-if="items.length === 0"
      title="No manga found"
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

