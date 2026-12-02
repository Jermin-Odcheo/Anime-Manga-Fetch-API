<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <div class="footer__brand">
        <span class="footer__logo"><span class="footer__accent">Media</span>Archives</span>
        <p class="footer__desc">
          Anime &amp; Manga discovery platform built with Vue 3 and powered by the Tenrai REST API v1.
        </p>
      </div>

      <div class="footer__links">
        <RouterLink :to="{ name: 'home' }">Home</RouterLink>
        <RouterLink :to="{ name: 'anime-browse' }">Browse Anime</RouterLink>
        <RouterLink :to="{ name: 'manga-browse' }">Browse Manga</RouterLink>
        <RouterLink :to="{ name: 'search' }">Advanced Search</RouterLink>
        <a href="https://tenrai.org/documentation" target="_blank" rel="noopener noreferrer">
          Tenrai API Docs
        </a>
      </div>

      <p class="footer__copy">
        Catalogue metadata sourced via Tenrai API from MyAnimeList. All trademarks belong to their respective owners.
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: auto;
  background: var(--bg-strip);
  border-top: 1px solid rgba(255, 164, 4, 0.18);
  padding: 2rem 0;
}

.footer__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1rem;
}

.footer__logo {
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--text-highlight);
}

.footer__accent {
  color: var(--primary-color);
}

.footer__desc {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-top: 0.25rem;
}

.footer__links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem 1.5rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-light);
}

.footer__links a:hover {
  color: var(--primary-color);
}

.footer__copy {
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>
