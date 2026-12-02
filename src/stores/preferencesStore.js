import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import { tenraiClient } from '@/services/api';

const STORAGE_KEY = 'media-archives:preferences';

function loadPreferences() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const usePreferencesStore = defineStore('preferences', () => {
  const initial = loadPreferences();
  /** @type {import('vue').Ref<'sfw'|'sfw-strict'|'off'>} */
  const sfwMode = ref(['sfw', 'sfw-strict', 'off'].includes(initial.sfwMode) ? initial.sfwMode : 'sfw');

  function setSfwMode(mode) {
    if (!['sfw', 'sfw-strict', 'off'].includes(mode)) return;
    if (sfwMode.value === mode) return;
    sfwMode.value = mode;
    tenraiClient.clearCache();
  }

  watch(
    sfwMode,
    (mode) => {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ sfwMode: mode }));
        }
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    },
    { immediate: false }
  );

  return { sfwMode, setSfwMode };
});
