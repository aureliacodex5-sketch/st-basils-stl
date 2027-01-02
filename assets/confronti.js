// The fragment also opens the correct detail when the URL is shared.
const selector = document.querySelector('.subjects');
const links = [...selector.querySelectorAll('a')];
const panels = new Map(links.map(link => [link.hash, document.getElementById(link.hash.slice(1))]));

function showDetail(hash) {
  const active = panels.has(hash) ? hash : links[0].hash;
  for (const link of links) {
    const selected = link.hash === active;
    panels.get(link.hash).hidden = !selected;
    if (selected) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

document.documentElement.classList.add('enhanced');
showDetail(location.hash);
selector.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  showDetail(link.hash);
});
window.addEventListener('hashchange', () => {
  if (location.hash !== '#fotografie') showDetail(location.hash);
});

for (const link of document.querySelectorAll('.version-link')) {
  const figure = link.closest('figure');
  const label = figure.querySelector('figcaption span');
  const enlarge = figure.querySelector('.plate-image');
  const image = enlarge.querySelector('img');
  const latest = image.src;
  const previous = link.href;
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const showPrevious = image.src === latest;
    image.src = showPrevious ? previous : latest;
    enlarge.href = image.src;
    label.textContent = showPrevious ? STLlang.text("Previous STL","STL precedente") : STLlang.text("Revised STL","STL aggiornato");
    link.textContent = showPrevious ? STLlang.text("Show revised","Mostra aggiornato") : STLlang.text("Show previous","Mostra precedente");
    link.href = showPrevious ? latest : previous;
  });
}

const jointViews = document.querySelector('.joint-views');
const jointImage = document.querySelector('#kit-detail');
jointViews.addEventListener('click', event => {
  const view = event.target.closest('a');
  if (!view || event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  jointViews.querySelector('[aria-current]')?.removeAttribute('aria-current');
  view.setAttribute('aria-current', 'true');
  jointImage.href = view.href;
  const image = jointImage.querySelector('img');
  image.alt = view.dataset.alt;
  image.src = view.href;
});
