const FALLBACK_POSTER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">` +
      `<rect width="300" height="420" fill="#1f1f1f"/>` +
      `<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#a1a09f" font-family="sans-serif" font-size="18">No Cover</text>` +
    `</svg>`
  );

export function pickImage(images) {
  return (
    images?.webp?.large_image_url ||
    images?.jpg?.large_image_url ||
    images?.webp?.image_url ||
    images?.jpg?.image_url ||
    images?.webp?.small_image_url ||
    images?.jpg?.small_image_url ||
    FALLBACK_POSTER
  );
}

export function extractYear(dateRange, explicitYear = null) {
  if (explicitYear && Number.isFinite(explicitYear)) return explicitYear;
  if (dateRange?.prop?.from?.year) return dateRange.prop.from.year;
  if (dateRange?.from) {
    const parsed = new Date(dateRange.from);
    if (!Number.isNaN(parsed.getTime())) return parsed.getUTCFullYear();
  }
  return null;
}

export function normalizeStatusKey(rawStatus, mediaType = 'anime') {
  if (!rawStatus) return 'unknown';
  const s = rawStatus.toLowerCase();
  if (s.includes('currently airing') || s === 'airing') return 'ongoing';
  if (s.includes('publishing') && !s.includes('not yet')) return 'ongoing';
  if (s.includes('finished')) return 'completed';
  if (s.includes('not yet')) return 'upcoming';
  if (s.includes('hiatus')) return 'hiatus';
  if (s.includes('discontinued')) return 'discontinued';
  return mediaType === 'manga' && s.includes('publish') ? 'ongoing' : 'unknown';
}

export function mapPagination(pagination, fallbackPage = 1, fallbackCount = 0) {
  return {
    currentPage: pagination?.current_page ?? fallbackPage,
    lastVisiblePage: pagination?.last_visible_page ?? 1,
    hasNextPage: Boolean(pagination?.has_next_page),
    total: pagination?.items?.total ?? fallbackCount,
    count: pagination?.items?.count ?? fallbackCount,
    perPage: pagination?.items?.per_page ?? 25,
  };
}

function mapBaseEntry(entry, mediaType) {
  const dateRange = mediaType === 'anime' ? entry.aired : entry.published;
  const genres = Array.isArray(entry.genres) ? entry.genres : [];
  const themes = Array.isArray(entry.themes) ? entry.themes : [];
  const demographics = Array.isArray(entry.demographics) ? entry.demographics : [];

  return {
    id: `${mediaType}-${entry.mal_id}`,
    malId: entry.mal_id,
    mediaType,
    format: entry.type || null,
    title: entry.title || 'Unknown Title',
    titleEnglish: entry.title_english || null,
    titleJapanese: entry.title_japanese || null,
    titleSynonyms: Array.isArray(entry.title_synonyms) ? entry.title_synonyms : [],
    image: pickImage(entry.images),
    smallImage: entry.images?.webp?.small_image_url || entry.images?.jpg?.small_image_url || pickImage(entry.images),
    score: typeof entry.score === 'number' ? entry.score : null,
    scoredBy: entry.scored_by ?? null,
    rank: entry.rank ?? null,
    popularity: entry.popularity ?? null,
    members: entry.members ?? null,
    favorites: entry.favorites ?? null,
    status: normalizeStatusKey(entry.status, mediaType),
    statusLabel: entry.status || 'Unknown',
    year: extractYear(dateRange, entry.year ?? null),
    dateString: dateRange?.string || null,
    genres: genres.map((g) => ({ malId: g.mal_id, name: g.name, url: g.url })),
    themes: themes.map((t) => ({ malId: t.mal_id, name: t.name, url: t.url })),
    demographics: demographics.map((d) => ({ malId: d.mal_id, name: d.name, url: d.url })),
    genreNames: genres.map((g) => g.name),
    synopsis: entry.synopsis || null,
    background: entry.background || null,
    malUrl: entry.url,
  };
}

export function mapAnime(anime) {
  const base = mapBaseEntry(anime, 'anime');
  return {
    ...base,
    episodes: anime.episodes ?? null,
    airing: Boolean(anime.airing),
    duration: anime.duration || null,
    ageRating: anime.rating || null,
    source: anime.source || null,
    season: anime.season || null,
    broadcast: anime.broadcast?.string || null,
    broadcastDay: anime.broadcast?.day || null,
    studios: Array.isArray(anime.studios) ? anime.studios : [],
    producers: Array.isArray(anime.producers) ? anime.producers : [],
    licensors: Array.isArray(anime.licensors) ? anime.licensors : [],
    trailer: anime.trailer?.youtube_id || anime.trailer?.embed_url
      ? {
          youtubeId: anime.trailer.youtube_id || null,
          url: anime.trailer.url || null,
          embedUrl: anime.trailer.embed_url || null,
          title: anime.trailer.title || null,
          thumbnail:
            anime.trailer.images?.maximum_image_url ||
            anime.trailer.images?.large_image_url ||
            anime.trailer.images?.medium_image_url ||
            null,
        }
      : null,
    relations: Array.isArray(anime.relations) ? anime.relations : [],
    themeSongs: anime.theme
      ? {
          openings: Array.isArray(anime.theme.openings) ? anime.theme.openings : [],
          endings: Array.isArray(anime.theme.endings) ? anime.theme.endings : [],
        }
      : null,
    externalLinks: Array.isArray(anime.external) ? anime.external : [],
    streamingLinks: Array.isArray(anime.streaming) ? anime.streaming : [],
    moreInfo: anime.moreinfo || null,
  };
}

export function mapManga(manga) {
  const base = mapBaseEntry(manga, 'manga');
  return {
    ...base,
    chapters: manga.chapters ?? null,
    volumes: manga.volumes ?? null,
    publishing: Boolean(manga.publishing),
    authors: Array.isArray(manga.authors) ? manga.authors : [],
    serializations: Array.isArray(manga.serializations) ? manga.serializations : [],
    relations: Array.isArray(manga.relations) ? manga.relations : [],
    externalLinks: Array.isArray(manga.external) ? manga.external : [],
    moreInfo: manga.moreinfo || null,
  };
}

export function mapGenre(genre) {
  return {
    malId: genre.mal_id,
    name: genre.name,
    url: genre.url,
    count: genre.count ?? 0,
  };
}

export function mapRecommendationEntry(item) {
  const entry = item.entry || {};
  return {
    malId: entry.mal_id,
    title: entry.title || 'Unknown Title',
    image: pickImage(entry.images),
    malUrl: entry.url,
    votes: item.votes ?? 0,
    recommendationUrl: item.url || null,
  };
}

export function mapRecommendationPair(pair, mediaType = 'anime') {
  const entries = Array.isArray(pair.entry) ? pair.entry : [];
  return {
    id: pair.mal_id,
    mediaType,
    url: pair.url,
    votes: pair.votes ?? 1,
    content: pair.content || null,
    date: pair.date || null,
    username: pair.user?.username || null,
    entries: entries.map((e) => ({
      malId: e.mal_id,
      title: e.title || 'Unknown Title',
      image: pickImage(e.images),
      malUrl: e.url,
    })),
  };
}

export function mapCharacterRole(item) {
  const char = item.character || {};
  return {
    malId: char.mal_id,
    name: char.name || 'Unknown',
    image: pickImage(char.images),
    role: item.role || 'Supporting',
    favorites: item.favorites ?? 0,
    malUrl: char.url,
    voiceActors: Array.isArray(item.voice_actors)
      ? item.voice_actors.map((va) => ({
          malId: va.person?.mal_id,
          name: va.person?.name || 'Unknown',
          image: pickImage(va.person?.images),
          language: va.language || '',
          malUrl: va.person?.url,
        }))
      : [],
  };
}

export function mapStaffMember(item) {
  return {
    malId: item.person?.mal_id,
    name: item.person?.name || 'Unknown',
    image: pickImage(item.person?.images),
    positions: Array.isArray(item.positions) ? item.positions : [],
    malUrl: item.person?.url,
  };
}

export function mapEpisode(ep) {
  return {
    number: ep.mal_id,
    title: ep.title || `Episode ${ep.mal_id}`,
    titleJapanese: ep.title_japanese || null,
    titleRomanji: ep.title_romanji || null,
    aired: ep.aired || null,
    duration: ep.duration ?? null,
    score: typeof ep.score === 'number' ? ep.score : null,
    filler: Boolean(ep.filler),
    recap: Boolean(ep.recap),
    synopsis: ep.synopsis || null,
    url: ep.url || null,
  };
}

export function mapReview(review) {
  return {
    malId: review.mal_id,
    url: review.url,
    score: review.score ?? null,
    review: review.review || '',
    date: review.date || null,
    tags: Array.isArray(review.tags) ? review.tags : [],
    isSpoiler: Boolean(review.is_spoiler),
    isPreliminary: Boolean(review.is_preliminary),
    reactions: review.reactions || null,
    username: review.user?.username || 'Anonymous',
    userUrl: review.user?.url || null,
    userAvatar: pickImage(review.user?.images),
  };
}
