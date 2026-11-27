// 1 real MONTH (30 days) = 1 in-game year. The original 1-week scale made
// the calendar advance disorientingly fast for a game meant to be lived in
// over weeks/months, not sprinted through in a single sitting.
const MS_PER_GAME_YEAR = 30 * 24 * 60 * 60 * 1000;
const MS_PER_GAME_DAY = MS_PER_GAME_YEAR / 365;

const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'];

export function getGameClock(startTimestamp) {
  const elapsedMs = Date.now() - startTimestamp;
  const totalGameDays = elapsedMs / MS_PER_GAME_DAY;
  const gameYear = Math.floor(totalGameDays / 365) + 1;
  const dayOfYear = Math.floor(totalGameDays % 365);
  const seasonIndex = Math.floor(dayOfYear / 91.25) % 4;
  const dayOfSeason = Math.floor(dayOfYear % 91.25) + 1;

  // time-of-day cycles once per real ~24 minutes (arbitrary but lively - a
  // full in-game day passes roughly every 24 real minutes at this scale)
  const dayProgress = (elapsedMs % MS_PER_GAME_DAY) / MS_PER_GAME_DAY;
  const hour24 = Math.floor(dayProgress * 24);
  const minute = Math.floor((dayProgress * 24 * 60) % 60);
  const timeLabel = hour24 < 6 ? 'Night' : hour24 < 12 ? 'Morning' : hour24 < 18 ? 'Afternoon' : hour24 < 21 ? 'Evening' : 'Night';

  return {
    year: gameYear,
    season: SEASONS[seasonIndex],
    dayOfSeason,
    hour24,
    minute,
    timeLabel,
    display: `Year ${gameYear} · ${SEASONS[seasonIndex]}, Day ${dayOfSeason}`,
    timeDisplay: `${timeLabel} — ${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}
