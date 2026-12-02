import { tenraiClient, buildSfwParams } from './tenraiClient.js';
import {
  mapManga,
  mapPagination,
  mapCharacterRole,
  mapRecommendationEntry,
  mapReview,
} from './mappers.js';

const MANGA_STATUS_MAP = {
  ongoing: 'publishing',
  publishing: 'publishing',
  completed: 'complete',
  complete: 'complete',
  upcoming: 'upcoming',
  hiatus: 'hiatus',
  discontinued: 'discontinued',
};

export const MANGA_SORT_OPTIONS = {
  'rating-desc': { orderBy: 'score', sort: 'desc', nulls: 'last' },
  'rating-asc': { orderBy: 'score', sort: 'asc', nulls: 'last' },
  'popularity-asc': { orderBy: 'popularity', sort: 'asc', nulls: 'last' },
  'rank-asc': { orderBy: 'rank', sort: 'asc', nulls: 'last' },
  'members-desc': { orderBy: 'members', sort: 'desc', nulls: 'last' },
  'favorites-desc': { orderBy: 'favorites', sort: 'desc', nulls: 'last' },
  'title-asc': { orderBy: 'title', sort: 'asc', nulls: 'last' },
  'title-desc': { orderBy: 'title', sort: 'desc', nulls: 'last' },
  'year-desc': { orderBy: 'start_date', sort: 'desc', nulls: 'last' },
  'year-asc': { orderBy: 'start_date', sort: 'asc', nulls: 'last' },
};

export function resolveMangaSort(sortKey = 'rating-desc', hasQuery = false) {
  if (sortKey === 'relevance' && hasQuery) {
    return {};
  }
  const resolved = MANGA_SORT_OPTIONS[sortKey] || MANGA_SORT_OPTIONS['rating-desc'];
  return {
    order_by: resolved.orderBy,
    sort: resolved.sort,
    nulls: resolved.nulls,
  };
}

export async function searchManga(filters = {}, options = {}) {
  const {
    q = '',
    page = 1,
    limit = 24,
    status = 'all',
    type = 'all',
    genres = [],
    minYear = null,
    maxYear = null,
    minScore = null,
    sort = 'rating-desc',
    sfwMode = 'sfw',
  } = filters;

  const trimmedQ = q.trim();
  const params = {
    page,
    limit,
    ...buildSfwParams(sfwMode),
    ...resolveMangaSort(sort, Boolean(trimmedQ)),
  };

  if (trimmedQ) params.q = trimmedQ.slice(0, 300);
  if (status && status !== 'all') params.status = MANGA_STATUS_MAP[status] || status;
  if (type && type !== 'all') params.type = type;
  if (Array.isArray(genres) ? genres.length > 0 : genres && genres !== 'all') {
    params.genres = genres;
  }
  if (minYear) params.min_year = minYear;
  if (maxYear) params.max_year = maxYear;
  if (minScore && Number(minScore) > 0) params.min_score = Number(minScore);

  const res = await tenraiClient.get('/manga', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapManga) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getTopManga(
  { filter = '', type = '', page = 1, limit = 10, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    ...buildSfwParams(sfwMode),
  };
  if (filter) params.filter = filter;
  if (type && type !== 'all') params.type = type;

  const res = await tenraiClient.get('/top/manga', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapManga) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getMangaFull(id, { sfwMode = 'sfw' } = {}, options = {}) {
  const res = await tenraiClient.get(`/manga/${id}/full`, buildSfwParams(sfwMode), options);
  return res.data ? mapManga(res.data) : null;
}

export async function getMangaCharacters(id, options = {}) {
  const res = await tenraiClient.get(`/manga/${id}/characters`, {}, options);
  return Array.isArray(res.data) ? res.data.map(mapCharacterRole) : [];
}

export async function getMangaRecommendations(id, { sfwMode = 'sfw' } = {}, options = {}) {
  const res = await tenraiClient.get(
    `/manga/${id}/recommendations`,
    buildSfwParams(sfwMode),
    options
  );
  return Array.isArray(res.data) ? res.data.map(mapRecommendationEntry) : [];
}

export async function getMangaReviews(
  id,
  { page = 1, sort = 'most_helpful', sentiment = '', preliminary = true, spoilers = false } = {},
  options = {}
) {
  const params = { page, sort, preliminary, spoilers };
  if (sentiment) params.sentiment = sentiment;
  const res = await tenraiClient.get(`/manga/${id}/reviews`, params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapReview) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getRandomManga({ sfwMode = 'sfw' } = {}, options = {}) {
  const res = await tenraiClient.get('/random/manga', buildSfwParams(sfwMode), {
    ...options,
    skipCache: true,
  });
  return res.data ? mapManga(res.data) : null;
}
