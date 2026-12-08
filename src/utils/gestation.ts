const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function getCurrentGestationWeek(
  currentWeek: number,
  recordedWeek?: number,
  recordedOn?: string | null,
  now: Date = new Date()
): number {
  if (!recordedWeek || !recordedOn) return currentWeek;

  const recordedDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(recordedOn);
  if (!recordedDate) return currentWeek;

  const recordedAt = Date.UTC(
    Number(recordedDate[1]),
    Number(recordedDate[2]) - 1,
    Number(recordedDate[3])
  );
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const elapsedDays = Math.max(
    0,
    Math.floor((today - recordedAt) / MILLISECONDS_PER_DAY)
  );

  return Math.min(45, recordedWeek + Math.floor(elapsedDays / 7));
}
