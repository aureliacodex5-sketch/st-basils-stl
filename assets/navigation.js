// The standalone site is in English. Respect the language of a visit from the collection.
try {
  if (sessionStorage.getItem('stl3design.language') === 'it') {
    for (const link of document.querySelectorAll('.wordmark')) link.search = '';
  }
} catch {}

const toggle = document.querySelector('.menu-button');
const menu = document.getElementById('primary');
const closeMenu = () => toggle.setAttribute('aria-expanded', 'false');
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
menu.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-head')) closeMenu();
});
