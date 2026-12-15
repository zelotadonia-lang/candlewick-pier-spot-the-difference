// The scoring and hit-testing rules, kept apart from rendering so they can
// be exercised on their own. Coordinates are panel coordinates (560 x 420).

export const WRONG_CLICK_SECONDS = 6;
export const FOUND_BONUS_SECONDS = 2;
export const HINT_COST = 150;
export const HINTS_PER_RUN = 3;

/** The unfound difference a click at (x, y) lands on, or null. */
export function hitDifference(level, x, y, found) {
  let best = null;
  let bestScore = Infinity;
  for (const diff of level.differences) {
    if (found.has(diff.id)) continue;
    const dx = (x - diff.x) / diff.r;
    const dy = (y - diff.y) / (diff.r * 0.86);
    const score = dx * dx + dy * dy;
    if (score <= 1 && score < bestScore) {
      best = diff;
      bestScore = score;
    }
  }
  return best;
}

/** Points for a find, given the streak before it (0 for the first). */
export function pointsForFind(streak) {
  return 100 + Math.min(streak, 8) * 25;
}

/** Bonus for finishing a scene with time to spare. */
export function timeBonus(secondsLeft) {
  return Math.max(0, Math.round(secondsLeft)) * 10;
}

/** Which quarter of the panel a point sits in, for hints. */
export function quadrantOf(x, y) {
  return {
    col: x < 280 ? 0 : 1,
    row: y < 210 ? 0 : 1,
  };
}

export function quadrantName(quad) {
  const vertical = quad.row === 0 ? 'upper' : 'lower';
  const horizontal = quad.col === 0 ? 'left' : 'right';
  return `${vertical} ${horizontal}`;
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
