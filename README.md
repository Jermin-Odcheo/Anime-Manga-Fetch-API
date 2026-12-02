# Media Archives — Anime & Manga Discovery

A modern Anime & Manga discovery platform inspired by MyAnimeList, built with **Vue 3**, **Vue Router**, **Pinia**, and **Vite**, and powered by the **Tenrai REST API v1** (`https://api.tenrai.org/v1`).

## Features

- **Homepage Discovery**: Seasonal spotlight, Top 10 Anime, Currently Airing / Trending, Current Season releases, Top 10 Manga, Community Recommendations, and a live catalog statistics strip.
- **Anime Discovery (`/anime`)**: Explore the full catalog, Top rankings (by score, popularity, favorites, airing, upcoming), Seasonal archive (by year & season), Upcoming premieres, and Weekly JST broadcast schedules.
- **Manga Discovery (`/manga`)**: Browse Manga, Light Novels, Novels, Manhwa, Manhua, One-shots, and Doujinshi by format, genre, publication status, and ranking.
- **Unified Search & Filtering (`/search`)**: URL-synced search across Anime and Manga with dynamic Tenrai genres, `min_year` / `max_year` range, minimum score, status, sorting, and single-request pagination.
- **Dedicated Detail Pages (`/anime/:id`, `/manga/:id`)**: Full metadata (`/full`), synopsis, background, characters & voice actors, staff, paginated episodes, trailers, streaming/external links, opening/ending themes, related entries, recommendations, and community reviews.
- **SFW Controls & Rate-Limit Protection**: Configurable `SFW`, `Strict SFW`, and `Unfiltered` modes paired with a serialized Tenrai request queue (< 4 req/s), TTL caching, `AbortController` cancellation, and `429 Retry-After` handling.

## Project Structure

```text
src/
├── assets/               # Design tokens and global styles
├── components/
│   ├── anime/            # Trailer, streaming links, themes, staff, episodes
│   ├── common/           # Navbar, Footer, MediaCard, MediaGrid, PaginationBar, StatBar, etc.
│   ├── detail/           # DetailHero, CharactersGrid, RelationsList, RecommendationsGrid, ReviewsList
│   └── manga/            # Manga external resource links
├── composables/          # Reusable async & debounce utilities
├── router/               # Lazy-loaded Vue Router configuration
├── services/api/         # Centralized Tenrai API client, mappers, and services
├── stores/               # Pinia stores (preferences, catalog genres/seasons, discovery)
├── utils/                # Season & formatting helpers
├── views/                # Page views (Home, BrowseAnime, BrowseManga, Search, Details, 404)
├── App.vue
└── main.js
```

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## API & Limitations

- **API**: [Tenrai API v1](https://tenrai.org/documentation) (`https://api.tenrai.org/v1`)
- **Public Tier Limits**: 4 requests/second, 120 requests/minute (enforced client-side via `tenraiClient.js`).
- **Scope**: Tenrai serves public MyAnimeList catalog data only; user accounts, personal MAL watchlists, and clubs are not supported by the Tenrai API.
