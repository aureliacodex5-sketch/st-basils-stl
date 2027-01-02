const cards = [...document.querySelectorAll('.photos article')];
const filters = document.querySelector('.filters');
const lightbox = document.getElementById('lightbox');
const image = lightbox.querySelector('.full-photo');
const [previous, next] = lightbox.querySelectorAll('.pager button');
let active = cards;
let current = 0;

function filter(category) {
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(category === button.dataset.filter));
  }
  active = cards.filter(card => {
    card.hidden = category !== 'All' && card.dataset.category !== category;
    return !card.hidden;
  });
  document.querySelector('.tally').textContent = active.length + STLlang.text(" photos"," foto");
}

function show(index) {
  current = (index + active.length) % active.length;
  const card = active[current];
  image.src = card.querySelector('.shot').href;
  image.alt = card.querySelector('img').alt;
  lightbox.querySelector('h2').textContent = card.querySelector('h3').textContent;
  lightbox.querySelector('.pager span').textContent = (current + 1) + ' / ' + active.length;
  lightbox.querySelector('.light-credit').replaceChildren(card.querySelector('small').cloneNode(true));
  if (!lightbox.open) lightbox.showModal();
}

filters.hidden = false;
filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filter(button.dataset.filter);
});
for (const card of cards) {
  card.querySelector('.shot').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !lightbox.showModal) return;
    event.preventDefault();
    show(active.indexOf(card));
  });
}
document.querySelector('.byline').addEventListener('click', () => filter('All'));
lightbox.querySelector('.light-head button').onclick = () => lightbox.close();
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close();
});
previous.onclick = () => show(current - 1);
next.onclick = () => show(current + 1);
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') show(current + 1);
  if (event.key === 'ArrowLeft') show(current - 1);
});
