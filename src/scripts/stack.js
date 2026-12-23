// Height of each sheet in the stack for site.css (.stack>.sheet): tall sheets scroll through first and stop then
const measure = new ResizeObserver(es => es.forEach(({ target, borderBoxSize: [b] }) => target.style.setProperty('--height', b.blockSize + 'px')));
document.querySelectorAll('.stack>.sheet').forEach(s => measure.observe(s));

// Going back with the tab key to a sheet that already lies under another one: the browser thinks the target is visible, because the sheet
// is sticky. So scroll to its anchor, and in tall sheets as far down as the target needs to be on the screen
// Coming back to the window focuses the same element once more. Nobody pressed a key then, so the page stays where it is
let left;
addEventListener('blur', () => { left = document.activeElement; });
document.querySelector('.stack')?.addEventListener('focusin', ({ target }) => {
  const returned = target === left;
  left = null;
  if (returned || !target.matches(':focus-visible')) return;
  const sheet = target.closest('.sheet'), t = target.getBoundingClientRect();
  if (sheet.contains(document.elementFromPoint(t.x + t.width / 2, t.y + t.height / 2))) return;
  const header = document.querySelector('.site-header').offsetHeight, start = sheet.previousElementSibling?.getBoundingClientRect().bottom ?? sheet.parentElement.getBoundingClientRect().top;
  const depth = t.bottom - sheet.getBoundingClientRect().top - (innerHeight - header - 24);
  scrollTo({ top: scrollY + start - header + Math.max(0, depth), behavior: 'instant' });
});

// Close the menu on the phone when the link stays on the same page (/#sync), otherwise it would cover the section
document.getElementById('menu').addEventListener('click', e => { if (e.target.closest('a') && e.currentTarget.matches(':popover-open')) e.currentTarget.hidePopover(); });
