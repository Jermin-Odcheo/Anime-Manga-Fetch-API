import { tenraiClient, buildSfwParams } from './tenraiClient.js';
import { mapGenre, mapPagination, mapRecommendationPair } from './mappers.js';

export async function getAnimeGenres({ filter = '', sfwMode = 'sfw' } = {}, options = {}) {
  const params = { ...buildSfwParams(sfwMode) };
  if (filter) params.filter = filter;
  const res = await tenraiClient.get('/genres/anime', params, options);
  return Array.isArray(res.data) ? res.data.map(mapGenre) : [];
}

export async function getMangaGenres({ filter = '', sfwMode = 'sfw' } = {}, options = {}) {
  const params = { ...buildSfwParams(sfwMode) };
  if (filter) params.filter = filter;
  const res = await tenraiClient.get('/genres/manga', params, options);
  return Array.isArray(res.data) ? res.data.map(mapGenre) : [];
}

export async function getAvailableSeasons(options = {}) {
  const res = await tenraiClient.get('/seasons', {}, options);
  return Array.isArray(res.data) ? res.data : [];
}

export async function getTopRecommendations(
  { type = 'anime', page = 1, limit = 12, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    type,
    page,
    limit,
    ...buildSfwParams(sfwMode),
  };
  const res = await tenraiClient.get('/top/recommendations', params, options);
  const items = Array.isArray(res.data)
    ? res.data.map((pair) => mapRecommendationPair(pair, type))
    : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}

export async function getLatestRecommendations(
  type = 'anime',
  { page = 1, limit = 12, sfwMode = 'sfw' } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    ...buildSfwParams(sfwMode),
  };
  const res = await tenraiClient.get(`/recommendations/${type}`, params, options);
  const items = Array.isArray(res.data)
    ? res.data.map((pair) => mapRecommendationPair(pair, type))
    : [];
  return {
    items,
    pagination: mapPagination(res.pagination, page, items.length),
  };
}
