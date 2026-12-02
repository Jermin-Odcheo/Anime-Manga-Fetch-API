<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft } from '@lucide/vue';
import {
  getAnimeFull,
  getAnimeCharacters,
  getAnimeStaff,
  getAnimeEpisodes,
  getAnimeRecommendations,
  getAnimeReviews,
} from '@/services/api';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import DetailHero from '@/components/detail/DetailHero.vue';
import CharactersGrid from '@/components/detail/CharactersGrid.vue';
import RelationsList from '@/components/detail/RelationsList.vue';
import RecommendationsGrid from '@/components/detail/RecommendationsGrid.vue';
import ReviewsList from '@/components/detail/ReviewsList.vue';
import AnimeExtras from '@/components/anime/AnimeExtras.vue';
import DetailSkeleton from '@/components/detail/DetailSkeleton.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';

const route = useRoute();
const router = useRouter();
const prefs = usePreferencesStore();

const anime = ref(null);
const characters = ref([]);
const staff = ref([]);
const episodes = ref([]);
const episodesPagination = ref({ currentPage: 1, lastVisiblePage: 1 });
const recommendations = ref([]);
const reviews = ref([]);

const loading = ref(true);
const episodesLoading = ref(false);
const error = ref(null);

let activeController = null;

async function loadAnime() {
  const id = Number(route.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    error.value = { message: 'Invalid anime ID.' };
    loading.value = false;
    return;
  }

  if (activeController) activeController.abort();
  const controller = new AbortController();
  activeController = controller;

  loading.value = true;
  error.value = null;

  try {
    const sfwMode = prefs.sfwMode;
    const full = await getAnimeFull(id, { sfwMode }, { signal: controller.signal });
    if (!full) throw new Error('Anime entry not found.');
    anime.value = full;
    document.title = `${full.title} — Media Archives`;

    const [charsRes, staffRes, epRes, recsRes, revRes] = await Promise.allSettled([
      getAnimeCharacters(id, { signal: controller.signal }),
      getAnimeStaff(id, { signal: controller.signal }),
      getAnimeEpisodes(id, { page: 1 }, { signal: controller.signal }),
      getAnimeRecommendations(id, { sfwMode }, { signal: controller.signal }),
      getAnimeReviews(id, { page: 1 }, { signal: controller.signal }),
    ]);

    if (controller.signal.aborted) return;

    characters.value = charsRes.status === 'fulfilled' ? charsRes.value : [];
    staff.value = staffRes.status === 'fulfilled' ? staffRes.value : [];
    episodes.value = epRes.status === 'fulfilled' ? epRes.value.items : [];
    episodesPagination.value = epRes.status === 'fulfilled'
      ? epRes.value.pagination
      : { currentPage: 1, lastVisiblePage: 1 };
    recommendations.value = recsRes.status === 'fulfilled' ? recsRes.value : [];
    reviews.value = revRes.status === 'fulfilled' ? revRes.value.items : [];
  } catch (err) {
    if (err?.name === 'AbortError') return;
    error.value = err;
  } finally {
    if (activeController === controller) {
      loading.value = false;
      activeController = null;
    }
  }
}

async function handleEpisodePage(page) {
  const id = Number(route.params.id);
  if (!id) return;
  episodesLoading.value = true;
  try {
    const res = await getAnimeEpisodes(id, { page });
    episodes.value = res.items;
    episodesPagination.value = res.pagination;
  } finally {
    episodesLoading.value = false;
  }
}

onMounted(loadAnime);

watch(() => route.params.id, loadAnime);
watch(() => prefs.sfwMode, loadAnime);

onUnmounted(() => {
  if (activeController) activeController.abort();
});
</script>

<template>
  <div class="container detail-page">
    <button type="button" class="btn btn-ghost back-btn" @click="router.back()">
      <ArrowLeft :size="16" aria-hidden="true" />
      <span>Back</span>
    </button>

    <ErrorBanner v-if="error" title="Unable to load anime details" :message="error.message" @retry="loadAnime" />

    <DetailSkeleton v-else-if="loading" />

    <template v-else-if="anime">
      <DetailHero :item="anime">
        <template #facts>
          <dl class="facts-grid">
            <div>
              <dt>Episodes</dt>
              <dd>{{ anime.episodes ?? 'Unknown' }}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{{ anime.duration || 'Unknown' }}</dd>
            </div>
            <div>
              <dt>Aired</dt>
              <dd>{{ anime.dateString || 'TBA' }}</dd>
            </div>
            <div>
              <dt>Season</dt>
              <dd>{{ anime.season ? `${anime.season.toUpperCase()} ${anime.year || ''}` : 'N/A' }}</dd>
            </div>
            <div>
              <dt>Broadcast</dt>
              <dd>{{ anime.broadcast || 'N/A' }}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{{ anime.source || 'Unknown' }}</dd>
            </div>
            <div>
              <dt>Age Rating</dt>
              <dd>{{ anime.ageRating || 'N/A' }}</dd>
            </div>
            <div>
              <dt>Studios</dt>
              <dd>{{ anime.studios.length ? anime.studios.map((s) => s.name).join(', ') : 'Unknown' }}</dd>
            </div>
          </dl>
        </template>
      </DetailHero>

      <AnimeExtras
        :anime="anime"
        :staff="staff"
        :episodes="episodes"
        :episodes-pagination="episodesPagination"
        :episodes-loading="episodesLoading"
        @episode-page="handleEpisodePage"
      />

      <CharactersGrid :characters="characters" show-voices />
      <RelationsList :relations="anime.relations" />
      <RecommendationsGrid :recommendations="recommendations" media-type="anime" />
      <ReviewsList :reviews="reviews" />
    </template>
  </div>
</template>

