import { tenraiClient, buildSfwParams } from './tenraiClient.js';
import {
  mapAnime,
  mapPagination,
  mapCharacterRole,
  mapStaffMember,
  mapEpisode,
  mapRecommendationEntry,
  mapReview,
} from './mappers.js';

const ANIME_STATUS_MAP = {
  ongoing: 'airing',
  airing: 'airing',
  completed: 'complete',
  complete: 'complete',
  upcoming: 'upcoming',
};

export const ANIME_SORT_OPTIONS = {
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

export function resolveAnimeSort(sortKey = 'rating-desc', hasQuery = false) {
  if (sortKey === 'relevance' && hasQuery) {
    return {};
  }
  const resolved = ANIME_SORT_OPTIONS[sortKey] || ANIME_SORT_OPTIONS['rating-desc'];
  return {
    order_by: resolved.orderBy,
    sort: resolved.sort,
    nulls: resolved.nulls,
  };
}

export async function searchAnime(filters = {}, options = {}) {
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
    season = '',
    seasonYear = null,
    sfwMode = 'sfw',
  } = filters;

  const trimmedQ = q.trim();
  const params = {
    page,
    limit,
    ...buildSfwParams(sfwMode),
    ...resolveAnimeSort(sort, Boolean(trimmedQ)),
  };

  if (trimmedQ) params.q = trimmedQ.slice(0, 300);
  if (status && status !== 'all') params.status = ANIME_STATUS_MAP[status] || status;
  if (type && type !== 'all') params.type = type;
  if (Array.isArray(genres) ? genres.length > 0 : genres && genres !== 'all') {
    params.genres = genres;
  }
  if (minYear) params.min_year = minYear;
  if (maxYear) params.max_year = maxYear;
  if (minScore && Number(minScore) > 0) params.min_score = Number(minScore);
  if (season) params.season = season.toLowerCase();
  if (seasonYear) params.season_year = seasonYear;

  const res = await tenraiClient.get('/anime', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapAnime) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getTopAnime(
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

  const res = await tenraiClient.get('/top/anime', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapAnime) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getSeasonalNow(
  { filter = '', continuing = false, page = 1, limit = 12, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    continuing,
    ...buildSfwParams(sfwMode),
  };
  if (filter && filter !== 'all') params.filter = filter;

  const res = await tenraiClient.get('/seasons/now', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapAnime) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getSeasonalAnime(
  { year, season, filter = '', continuing = false, page = 1, limit = 24, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    continuing,
    ...buildSfwParams(sfwMode),
  };
  if (filter && filter !== 'all') params.filter = filter;

  const res = await tenraiClient.get(
    `/seasons/${encodeURIComponent(year)}/${encodeURIComponent(season.toLowerCase())}`,
    params,
    options
  );
  const items = Array.isArray(res.data) ? res.data.map(mapAnime) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getUpcomingAnime(
  { filter = '', page = 1, limit = 24, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    ...buildSfwParams(sfwMode),
  };
  if (filter && filter !== 'all') params.filter = filter;

  const res = await tenraiClient.get('/seasons/upcoming', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapAnime) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getSchedules(
  { filter = '', page = 1, limit = 25, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    ...buildSfwParams(sfwMode),
  };
  if (filter && filter !== 'all') params.filter = filter;

  const res = await tenraiClient.get('/schedules', params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapAnime) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getAnimeFull(id, { sfwMode = 'sfw' } = {}, options = {}) {
  const res = await tenraiClient.get(`/anime/${id}/full`, buildSfwParams(sfwMode), options);
  return res.data ? mapAnime(res.data) : null;
}

export async function getAnimeCharacters(id, options = {}) {
  const res = await tenraiClient.get(`/anime/${id}/characters`, {}, options);
  return Array.isArray(res.data) ? res.data.map(mapCharacterRole) : [];
}

export async function getAnimeStaff(id, options = {}) {
  const res = await tenraiClient.get(`/anime/${id}/staff`, {}, options);
  return Array.isArray(res.data) ? res.data.map(mapStaffMember) : [];
}

export async function getAnimeEpisodes(id, { page = 1, orderBy = 'mal_id', sort = 'asc' } = {}, options = {}) {
  const res = await tenraiClient.get(
    `/anime/${id}/episodes`,
    { page, order_by: orderBy, sort },
    options
  );
  const items = Array.isArray(res.data) ? res.data.map(mapEpisode) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getAnimeRecommendations(id, { sfwMode = 'sfw' } = {}, options = {}) {
  const res = await tenraiClient.get(
    `/anime/${id}/recommendations`,
    buildSfwParams(sfwMode),
    options
  );
  return Array.isArray(res.data) ? res.data.map(mapRecommendationEntry) : [];
}

export async function getAnimeReviews(
  id,
  { page = 1, sort = 'most_helpful', sentiment = '', preliminary = true, spoilers = false } = {},
  options = {}
) {
  const params = { page, sort, preliminary, spoilers };
  if (sentiment) params.sentiment = sentiment;
  const res = await tenraiClient.get(`/anime/${id}/reviews`, params, options);
  const items = Array.isArray(res.data) ? res.data.map(mapReview) : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getRandomAnime({ sfwMode = 'sfw' } = {}, options = {}) {
  const res = await tenraiClient.get('/random/anime', buildSfwParams(sfwMode), {
    ...options,
    skipCache: true,
  });
  return res.data ? mapAnime(res.data) : null;
}
