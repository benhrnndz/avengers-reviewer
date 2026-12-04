// Single source of truth for Avengers: Doomsday theatrical release (Dec 18, 2026 00:00 EST)
export const DOOMSDAY_RELEASE_MS = new Date('2026-12-18T00:00:00-05:00').getTime();

export const DEFAULT_INVITE_NOTE =
  'We’re watching Avengers: Doomsday on Dec 18 — here’s the complete MCU catch-up guide so you don’t have to watch 60+ movies first:';

export interface CountdownState {
  isReleased: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDaysCeil: number;
}

export function computeDoomsdayCountdown(nowMs: number = Date.now()): CountdownState {
  const diff = DOOMSDAY_RELEASE_MS - nowMs;
  if (diff <= 0) {
    return {
      isReleased: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDaysCeil: 0,
    };
  }
  return {
    isReleased: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    totalDaysCeil: Math.ceil(diff / (1000 * 60 * 60 * 24)),
  };
}
