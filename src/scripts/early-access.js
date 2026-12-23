// Early access list by mail: the choices become a finished mail. Without a script the plain mailto link stays.
const TO = 'hello@notedav.com';
const PLAN = { basic: 'Basic', plus: 'Plus', household: 'Household', unsure: 'not sure yet' };
const TODAY = { own: 'my own server', service: 'another service', none: 'no sync' };
const mail = c => 'mailto:' + TO + '?subject=' + encodeURIComponent('Early access: ' + (PLAN[c.plan] || PLAN.unsure)) +
  '&body=' + encodeURIComponent(`Plan: ${PLAN[c.plan] || PLAN.unsure}\r\nWhat I use today: ${TODAY[c.today] || '-'}\r\nI live in the EU: ${c.eu || '-'}\r\n\r\n`); // line break %0D%0A, RFC 6068
globalThis.mail = mail; // for check.sh

const f = globalThis.document?.getElementById('early-access');
if (f) {
  const a = document.getElementById('early-access-mail');
  const value = name => f.querySelector(`[name=${name}]:checked`)?.value;
  const update = () => { a.href = mail({ plan: value('plan'), today: value('today'), eu: value('eu') }); };
  f.addEventListener('change', update);
  // "Choose Basic" on a plan selects it here
  document.querySelectorAll('[data-plan]').forEach(l => l.addEventListener('click', () => { f.querySelector(`[name=plan][value=${l.dataset.plan}]`).checked = true; update(); }));
  update();
}
