import { createRouter, createWebHistory } from 'vue-router';

const HomeView = () => import('@/views/HomeView.vue');
const BrowseAnimeView = () => import('@/views/BrowseAnimeView.vue');
const BrowseMangaView = () => import('@/views/BrowseMangaView.vue');
const SearchView = () => import('@/views/SearchView.vue');
const AnimeDetailView = () => import('@/views/AnimeDetailView.vue');
const MangaDetailView = () => import('@/views/MangaDetailView.vue');
const NotFoundView = () => import('@/views/NotFoundView.vue');

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'Media Archives — Anime & Manga Discovery' },
  },
  {
    path: '/anime',
    name: 'anime-browse',
    component: BrowseAnimeView,
    meta: { title: 'Browse Anime — Media Archives' },
  },
  {
    path: '/manga',
    name: 'manga-browse',
    component: BrowseMangaView,
    meta: { title: 'Browse Manga — Media Archives' },
  },
  {
    path: '/search',
    name: 'search',
    component: SearchView,
    meta: { title: 'Search Catalogue — Media Archives' },
  },
  {
    path: '/anime/:id(\\d+)',
    name: 'anime-detail',
    component: AnimeDetailView,
    meta: { title: 'Anime Details — Media Archives' },
  },
  {
    path: '/manga/:id(\\d+)',
    name: 'manga-detail',
    component: MangaDetailView,
    meta: { title: 'Manga Details — Media Archives' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { title: 'Page Not Found — Media Archives' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
});

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title;
  }
});

export default router;
