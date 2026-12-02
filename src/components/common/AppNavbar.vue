<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { Search, Shuffle, Menu, X, ShieldCheck } from '@lucide/vue';
import { usePreferencesStore } from '@/stores/preferencesStore.js';
import { getRandomAnime } from '@/services/api';

const router = useRouter();
const prefs = usePreferencesStore();

const quickQuery = ref('');
const mobileMenuOpen = ref(false);
const randomLoading = ref(false);

const navLinks = [
  { label: 'Home', to: { name: 'home' } },
  { label: 'Anime', to: { name: 'anime-browse' } },
  { label: 'Manga', to: { name: 'manga-browse' } },
  { label: 'Seasonal', to: { name: 'anime-browse', query: { tab: 'seasonal' } } },
  { label: 'Schedules', to: { name: 'anime-browse', query: { tab: 'schedule' } } },
  { label: 'Search', to: { name: 'search' } },
];

function handleQuickSearch() {
  const q = quickQuery.value.trim();
  mobileMenuOpen.value = false;
  router.push({ name: 'search', query: q ? { q } : {} });
}

async function handleRandomAnime() {
  if (randomLoading.value) return;
  randomLoading.value = true;
  try {
    const entry = await getRandomAnime({ sfwMode: prefs.sfwMode });
    if (entry?.malId) {
      mobileMenuOpen.value = false;
      router.push({ name: 'anime-detail', params: { id: entry.malId } });
    }
  } catch {
    // Fallback to search view if random fails transiently
    router.push({ name: 'anime-browse' });
  } finally {
    randomLoading.value = false;
  }
}
</script>

<template>
  <header class="navbar">
    <div class="container navbar__inner">
      <RouterLink :to="{ name: 'home' }" class="navbar__brand" @click="mobileMenuOpen = false">
        <span class="navbar__brand-accent">Media</span>Archives
      </RouterLink>

      <nav class="navbar__links" aria-label="Main navigation">
        <RouterLink
          v-for="item in navLinks"
          :key="item.label"
          :to="item.to"
          class="navbar__link"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <form class="navbar__search" @submit.prevent="handleQuickSearch">
        <label for="navbar-search" class="sr-only">Search anime or manga</label>
        <Search :size="16" class="navbar__search-icon" aria-hidden="true" />
        <input
          id="navbar-search"
          v-model="quickQuery"
          type="search"
          class="navbar__search-input"
          placeholder="Search anime, manga..."
        />
      </form>

      <div class="navbar__actions">
        <div class="sfw-select-wrap" title="Content filtering mode">
          <ShieldCheck :size="15" aria-hidden="true" />
          <label for="sfw-mode-select" class="sr-only">SFW Filter Mode</label>
          <select
            id="sfw-mode-select"
            :value="prefs.sfwMode"
            class="sfw-select"
            @change="prefs.setSfwMode($event.target.value)"
          >
            <option value="sfw">SFW</option>
            <option value="sfw-strict">Strict SFW</option>
            <option value="off">Unfiltered</option>
          </select>
        </div>

        <button
          type="button"
          class="btn btn-secondary navbar__random"
          :disabled="randomLoading"
          title="Open a random anime"
          @click="handleRandomAnime"
        >
          <Shuffle :size="15" aria-hidden="true" />
          <span class="navbar__random-label">{{ randomLoading ? 'Picking…' : 'Random' }}</span>
        </button>

        <button
          type="button"
          class="navbar__toggle"
          :aria-expanded="mobileMenuOpen"
          aria-label="Toggle navigation menu"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" :size="22" />
          <Menu v-else :size="22" />
        </button>
      </div>
    </div>

    <div v-if="mobileMenuOpen" class="navbar__mobile">
      <div class="container navbar__mobile-inner">
        <form class="navbar__mobile-search" @submit.prevent="handleQuickSearch">
          <input
            v-model="quickQuery"
            type="search"
            class="input-control"
            placeholder="Search anime or manga..."
          />
          <button type="submit" class="btn btn-primary">Search</button>
        </form>

        <nav class="navbar__mobile-links" aria-label="Mobile navigation">
          <RouterLink
            v-for="item in navLinks"
            :key="item.label"
            :to="item.to"
            class="navbar__mobile-link"
            @click="mobileMenuOpen = false"
          >
            {{ item.label }}
          </RouterLink>
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(24, 25, 28, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 164, 4, 0.22);
}

.navbar__inner {
  height: var(--nav-height);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.navbar__brand {
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--text-highlight);
  letter-spacing: -0.02em;
  flex-shrink: 0;
}

.navbar__brand-accent {
  color: var(--primary-color);
}

.navbar__links {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.navbar__link {
  padding: 0.45rem 0.7rem;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-muted);
  transition: color 0.18s ease, background-color 0.18s ease;
}

.navbar__link:hover,
.navbar__link.router-link-exact-active {
  color: var(--text-highlight);
  background: var(--surface-raised);
}

.navbar__link.router-link-exact-active {
  color: var(--primary-color);
}

.navbar__search {
  position: relative;
  flex: 1;
  max-width: 300px;
  margin-left: auto;
}

.navbar__search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.navbar__search-input {
  width: 100%;
  padding: 0.48rem 0.8rem 0.48rem 2.2rem;
  border-radius: var(--radius-full);
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  color: var(--text-light);
  font-size: 0.88rem;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.navbar__search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.navbar__actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-shrink: 0;
}

.sfw-select-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.6rem;
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}

.sfw-select {
  background: transparent;
  border: none;
  color: var(--text-light);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.sfw-select option {
  background: var(--surface-raised);
  color: var(--text-light);
}

.sfw-select:focus {
  outline: none;
}

.navbar__random {
  padding: 0.45rem 0.8rem;
  font-size: 0.84rem;
}

.navbar__toggle {
  display: none;
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  color: var(--text-highlight);
  padding: 0.42rem;
  border-radius: var(--radius-md);
  cursor: pointer;
}

.navbar__mobile {
  display: none;
  background: var(--surface-base);
  border-top: 1px solid var(--border-subtle);
  padding: 1rem 0;
}

.navbar__mobile-inner {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.navbar__mobile-search {
  display: flex;
  gap: 0.5rem;
}

.navbar__mobile-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.navbar__mobile-link {
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  font-weight: 600;
  color: var(--text-light);
}

@media (max-width: 980px) {
  .navbar__links,
  .navbar__search {
    display: none;
  }

  .navbar__actions {
    margin-left: auto;
  }

  .navbar__toggle {
    display: inline-flex;
  }

  .navbar__mobile {
    display: block;
  }
}

@media (max-width: 520px) {
  .navbar__random-label {
    display: none;
  }
}
</style>
