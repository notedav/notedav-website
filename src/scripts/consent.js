// Counting visits with Umami, only after a yes (Section 25 TDDDG). Without one nothing is loaded and nothing is counted.
// The answer stays in the browser, otherwise the question would come back on every page.
const card = document.querySelector('.consent');
const read = () => { try { return localStorage.getItem('count'); } catch { return null; } };
const counter = () => document.querySelector('script[data-website-id]');
const count = () => {
  if (counter()) return;
  const s = document.createElement('script');
  s.src = 'https://stats.hzwd.xyz/script.js';
  s.dataset.websiteId = '9a2f1870-f298-4044-b391-a04b04b08a29';
  s.dataset.domains = 'notedav.com'; // previews and local builds never count
  document.head.append(s);
};

// Whoever opens the card again sees the answer given before
const show = () => {
  const answer = read();
  if (answer) card.querySelectorAll('[data-count]').forEach(b => b.setAttribute('aria-pressed', b.dataset.count === answer));
  card.hidden = false;
  stepAside(); // the first scroll can come from the tab key
};
let opener;
card.addEventListener('click', ({ target }) => {
  const answer = target.closest('[data-count]')?.dataset.count;
  if (!answer) return;
  try { localStorage.setItem('count', answer); } catch { /* storage blocked: the question comes back on the next page */ }
  card.hidden = true;
  opener?.focus();
  opener = null;
  if (answer === 'yes') count(); else if (counter()) location.reload(); // the script is already running, only a new page gets rid of it
});
document.querySelectorAll('.count-change').forEach(b => b.addEventListener('click', () => { opener = b; show(); card.focus(); }));

// With the keyboard the card must not cover what has the focus. In the capture phase, so stack.js already sees the page without it
const stepAside = () => {
  if (card.hidden) return;
  const e = document.activeElement, r = e.getBoundingClientRect(), c = card.getBoundingClientRect();
  const left = Math.max(r.left, c.left), right = Math.min(r.right, c.right), top = Math.max(r.top, c.top), bottom = Math.min(r.bottom, c.bottom);
  const below = left < right && top < bottom && document.elementsFromPoint((left + right) / 2, (top + bottom) / 2).find(x => !card.contains(x));
  card.classList.toggle('aside', !!below && e !== document.body && !card.contains(e) && e.matches(':focus-visible') && e.contains(below));
};
document.addEventListener('focusin', stepAside, true);
addEventListener('scroll', stepAside, { passive: true });

// A page loaded in advance is not a visit yet. The question waits for the first scroll, so the first screen stays free;
// pages without anything to scroll ask right away
if (read() === 'yes') { if (document.prerendering) document.addEventListener('prerenderingchange', count, { once: true }); else count(); }
else if (read() !== 'no') addEventListener('load', () => {
  if (document.documentElement.scrollHeight > innerHeight) addEventListener('scroll', show, { once: true, passive: true }); else show();
}, { once: true });
// Back in the history to a page that still shows the question, answered on another one in the meantime
addEventListener('pageshow', e => { if (e.persisted && read()) card.hidden = true; });
