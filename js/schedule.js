// Tagesplan Dezember 2026: jedes Türchen ab 0:00 Uhr seines Tages (Ortszeit des Handys).

export const YEAR = 2026;
export const MEETING_DAYS = [7, 14, 21]; // Montage = Leitungsrunde

export function unlockAt(day) {
  return new Date(YEAR, 11, day, 0, 0, 0, 0);
}

export function isUnlocked(day, now) {
  return now.getTime() >= unlockAt(day).getTime();
}

const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

export function weekday(day) {
  return WEEKDAYS[unlockAt(day).getDay()];
}

export function unlockLabel(day) {
  return `${weekday(day)}, ${day}.12.`;
}

export function todayDoor(now) {
  if (now.getFullYear() !== YEAR || now.getMonth() !== 11) return null;
  const d = now.getDate();
  return d >= 1 && d <= 24 ? d : null;
}
