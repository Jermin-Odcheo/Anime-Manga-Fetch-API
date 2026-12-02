import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getAnimeGenres, getMangaGenres, getAvailableSeasons } from '@/services/api';
import { usePreferencesStore } from './preferencesStore.js';

export const useCatalogStore = defineStore('catalog', () => {
  const animeGenres = ref([]);
  const mangaGenres = ref([]);
  const availableSeasons = ref([]);
  const genresLoading = ref(false);
  const genresError = ref(null);
  const loadedSfwMode = ref(null);

  async function ensureGenresLoaded(force = false) {
    const prefs = usePreferencesStore();
    if (
      !force &&
      animeGenres.value.length > 0 &&
      mangaGenres.value.length > 0 &&
      loadedSfwMode.value === prefs.sfwMode
    ) {
      return;
    }

    genresLoading.value = true;
    genresError.value = null;
    try {
      const [anime, manga] = await Promise.all([
        getAnimeGenres({ sfwMode: prefs.sfwMode }),
        getMangaGenres({ sfwMode: prefs.sfwMode }),
      ]);
      animeGenres.value = anime;
      mangaGenres.value = manga;
      loadedSfwMode.value = prefs.sfwMode;
    } catch (err) {
      genresError.value = err;
    } finally {
      genresLoading.value = false;
    }
  }

  async function ensureSeasonsLoaded(force = false) {
    if (!force && availableSeasons.value.length > 0) return;
    availableSeasons.value = await getAvailableSeasons();
  }

  return {
    animeGenres,
    mangaGenres,
    availableSeasons,
    genresLoading,
    genresError,
    ensureGenresLoaded,
    ensureSeasonsLoaded,
  };
});
