// Groceries on the home page: ticked means packed, the item leaves the table
const list = document.getElementById('groceries'), checks = [...list.querySelectorAll('.check')];
const show = () => {
  checks.forEach(c => document.getElementById(c.value).classList.toggle('gone', c.checked));
  const done = checks.filter(c => c.checked).length;
  list.querySelector('.status').textContent = `${checks.length - done} open · ${done} done`;
};
list.addEventListener('change', show);
show(); // Firefox restores the ticks after a reload
