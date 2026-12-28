export function onboardingKey(id) { return `meenprep-study-setup-${id || 'guest'}`; }
export function readStudyPreferences(id) {
  try { return JSON.parse(localStorage.getItem(onboardingKey(id)) || 'null'); }
  catch { return null; }
}
