// The button for day and night in the header. The page follows the device until someone uses it. Choosing what the device says anyway
// forgets the choice again. Loaded in the head without defer, so the page never shows the wrong colours first.
const root = document.documentElement;
const device = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : device.matches;

// Browsers can block the storage. The button still works then, only until the next page
const load = () => {
  let saved;
  try { saved = localStorage.getItem('theme'); } catch { return; }
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved; else delete root.dataset.theme;
};
// The colours follow data-theme (site.css). Screenshots and the colour of the browser bar hang on media queries, which only know the device
const show = () => {
  const { theme } = root.dataset;
  document.querySelectorAll('[media*="prefers-color-scheme"],[data-media]').forEach(e => {
    e.dataset.media ??= e.getAttribute('media');
    e.setAttribute('media', !theme ? e.dataset.media : e.dataset.media.includes(theme) ? 'screen' : 'not all');
  });
  document.querySelectorAll('.theme [data-to]').forEach(e => { e.hidden = (e.dataset.to === 'dark') === isDark(); });
};
load();
addEventListener('DOMContentLoaded', () => {
  show();
  document.querySelector('.theme').addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark', followsDevice = (next === 'dark') === device.matches;
    if (followsDevice) delete root.dataset.theme; else root.dataset.theme = next;
    try { if (followsDevice) localStorage.removeItem('theme'); else localStorage.setItem('theme', next); } catch { /* see above */ }
    show();
  });
});
device.addEventListener('change', show);
// Going back in the history shows the page as it was left, maybe before the button was used on another one
addEventListener('pageshow', e => { if (e.persisted) { load(); show(); } });
