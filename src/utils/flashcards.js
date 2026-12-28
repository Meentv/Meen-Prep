export function scheduleCard(previous, rating, now = Date.now()) {
  const streak = rating === 'known' ? (previous?.streak || 0) + 1 : 0;
  const days = rating === 'known' ? Math.min(30, 2 ** (streak - 1)) : 0;
  return { streak, dueAt: now + (days ? days * 86400000 : 600000), reviewedAt: now, rating };
}

export function readCards(userId) {
  try { return JSON.parse(localStorage.getItem('meenprep-cards-' + (userId || 'guest')) || '{}'); }
  catch { return {}; }
}

export function saveCards(userId, data) {
  localStorage.setItem('meenprep-cards-' + (userId || 'guest'), JSON.stringify(data));
}
