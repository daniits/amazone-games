import { DAILY_REWARDS } from '../constants/gameConfig';

const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

/** Local calendar day as 'YYYY-MM-DD' (the player's own midnight, not UTC). */
export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The day before `key` ('YYYY-MM-DD'), handling month and year boundaries. */
export function previousDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

/**
 * Daily reward state for today. `daily` = { lastClaim: 'YYYY-MM-DD' | null, streak: 1..7 | 0 }.
 * Returns { canClaim, day } where `day` (1..7) is the calendar day claimed today (or already claimed).
 * Missing a day restarts the streak at day 1; after day 7 the calendar starts again at day 1.
 */
export function dailyRewardStatus(daily, today = dateKey()) {
  const streak = daily && daily.streak ? daily.streak : 0;
  const last = daily ? daily.lastClaim : null;
  if (last === today) return { canClaim: false, day: Math.max(1, streak) };
  if (last && last === previousDateKey(today)) return { canClaim: true, day: (streak % DAILY_REWARDS.length) + 1 };
  return { canClaim: true, day: 1 };
}
