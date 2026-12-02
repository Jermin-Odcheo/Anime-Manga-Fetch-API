<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft } from '@lucide/vue';
import {
  getMangaFull,
  getMangaCharacters,
  getMangaRecommendations,
  getMangaReviews,
} from '@/services/api';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import DetailHero from '@/components/detail/DetailHero.vue';
import CharactersGrid from '@/components/detail/CharactersGrid.vue';
import RelationsList from '@/components/detail/RelationsList.vue';
import RecommendationsGrid from '@/components/detail/RecommendationsGrid.vue';
import ReviewsList from '@/components/detail/ReviewsList.vue';
import MangaExtras from '@/components/manga/MangaExtras.vue';
import DetailSkeleton from '@/components/detail/DetailSkeleton.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';

const route = useRoute();
const router = useRouter();
const prefs = usePreferencesStore();

const manga = ref(null);
const characters = ref([]);
const recommendations = ref([]);
const reviews = ref([]);

const loading = ref(true);
const error = ref(null);

let activeController = null;

async function loadManga() {
  const id = Number(route.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    error.value = { message: 'Invalid manga ID.' };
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
    const full = await getMangaFull(id, { sfwMode }, { signal: controller.signal });
    if (!full) throw new Error('Manga entry not found.');
    manga.value = full;
    document.title = `${full.title} — Media Archives`;

    const [charsRes, recsRes, revRes] = await Promise.allSettled([
      getMangaCharacters(id, { signal: controller.signal }),
      getMangaRecommendations(id, { sfwMode }, { signal: controller.signal }),
      getMangaReviews(id, { page: 1 }, { signal: controller.signal }),
    ]);

    if (controller.signal.aborted) return;

    characters.value = charsRes.status === 'fulfilled' ? charsRes.value : [];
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

onMounted(loadManga);

watch(() => route.params.id, loadManga);
watch(() => prefs.sfwMode, loadManga);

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

    <ErrorBanner v-if="error" title="Unable to load manga details" :message="error.message" @retry="loadManga" />

    <DetailSkeleton v-else-if="loading" />

    <template v-else-if="manga">
      <DetailHero :item="manga">
        <template #facts>
          <dl class="facts-grid">
            <div>
              <dt>Volumes</dt>
              <dd>{{ manga.volumes ?? 'Unknown' }}</dd>
            </div>
            <div>
              <dt>Chapters</dt>
              <dd>{{ manga.chapters ?? 'Unknown' }}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{{ manga.dateString || 'TBA' }}</dd>
            </div>
            <div>
              <dt>Serialization</dt>
              <dd>
                {{ manga.serializations.length ? manga.serializations.map((s) => s.name).join(', ') : 'Unknown' }}
              </dd>
            </div>
            <div class="facts-grid__wide">
              <dt>Authors</dt>
              <dd>
                {{
                  manga.authors.length
                    ? manga.authors.map((a) => (a.role ? `${a.name} (${a.role})` : a.name)).join(' • ')
                    : 'Unknown'
                }}
              </dd>
            </div>
          </dl>
        </template>
      </DetailHero>

      <MangaExtras :manga="manga" />
      <CharactersGrid :characters="characters" :show-voices="false" />
      <RelationsList :relations="manga.relations" />
      <RecommendationsGrid :recommendations="recommendations" media-type="manga" />
      <ReviewsList :reviews="reviews" />
    </template>
  </div>
</template>

