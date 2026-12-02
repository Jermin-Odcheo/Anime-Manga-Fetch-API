export function getCurrentSeason(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  let season = 'winter';
  if (month >= 4 && month <= 6) season = 'spring';
  else if (month >= 7 && month <= 9) season = 'summer';
  else if (month >= 10 && month <= 12) season = 'fall';
  return { year, season };
}

export function formatSeasonLabel(year, season) {
  if (!season || !year) return 'Current Season';
  const capitalized = season.charAt(0).toUpperCase() + season.slice(1).toLowerCase();
  return `${capitalized} ${year}`;
}
