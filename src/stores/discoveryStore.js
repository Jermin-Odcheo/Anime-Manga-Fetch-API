import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  getTopAnime,
  getSeasonalNow,
  getTopManga,
  getTopRecommendations,
} from '@/services/api';
import { usePreferencesStore } from './preferencesStore.js';
import { getCurrentSeason, formatSeasonLabel } from '@/utils/season.js';

export const useDiscoveryStore = defineStore('discovery', () => {
  const topAnime = ref([]);
  const topAiring = ref([]);
  const seasonalAnime = ref([]);
  const topManga = ref([]);
  const recommendations = ref([]);

  const loading = ref(false);
  const error = ref(null);
  const lastSfwMode = ref(null);

  const { year, season } = getCurrentSeason();
  const seasonLabel = ref(formatSeasonLabel(year, season));

  function uniqueCount() {
    const seen = new Set();
    const all = [...topAnime.value, ...topAiring.value, ...seasonalAnime.value, ...topManga.value];
    for (const item of all) seen.add(item.id);
    return {
      total: seen.size,
      anime: new Set([...topAnime.value, ...topAiring.value, ...seasonalAnime.value].map((i) => i.id)).size,
      manga: topManga.value.length,
      avgScore: (() => {
        const scored = all.filter((i) => typeof i.score === 'number' && i.score > 0);
        if (!scored.length) return 'N/A';
        const deduped = Array.from(new Map(scored.map((i) => [i.id, i])).values());
        const sum = deduped.reduce((acc, i) => acc + i.score, 0);
        return (sum / deduped.length).toFixed(2);
      })(),
    };
  }

  async function loadHomepage(force = false) {
    const prefs = usePreferencesStore();
    if (!force && lastSfwMode.value === prefs.sfwMode && topAnime.value.length > 0) {
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      const sfwMode = prefs.sfwMode;
      const [topAnimeRes, airingRes, seasonalRes, topMangaRes, recsRes] = await Promise.all([
        getTopAnime({ limit: 10, sfwMode }),
        getTopAnime({ filter: 'airing', limit: 10, sfwMode }),
        getSeasonalNow({ limit: 10, sfwMode }),
        getTopManga({ limit: 10, sfwMode }),
        getTopRecommendations({ type: 'anime', limit: 6, sfwMode }),
      ]);

      topAnime.value = topAnimeRes.items;
      topAiring.value = airingRes.items;
      seasonalAnime.value = seasonalRes.items;
      topManga.value = topMangaRes.items;
      recommendations.value = recsRes.items;
      lastSfwMode.value = sfwMode;
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  }

  return {
    topAnime,
    topAiring,
    seasonalAnime,
    topManga,
    recommendations,
    seasonLabel,
    loading,
    error,
    uniqueCount,
    loadHomepage,
  };
});
