// The 3D preview is independent of the temporary full-resolution files.
const base = new URL('https://dev.transizione-digital.it/san-basilio-5ju63n7u/');
const expiry = new Date('2027-01-28T06:58:13Z');
const links = document.querySelectorAll('[data-file]');
const part = document.getElementById('asset-download');
const status = document.getElementById('availability');
const end = expiry.toLocaleString('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric',
  hour: '2-digit', minute: '2-digit'
});
let timer;

function active() {
  return Date.now() < expiry.getTime();
}

function updateLinks() {
  const available = active();
  for (const link of links) {
    link.hidden = !available;
    if (available) {
      const url = new URL(link.dataset.file, base);
      if (link.dataset.file === 'model.html') url.search = location.search;
      link.href = url.href;
    }
    else link.removeAttribute('href');
  }
  if (part) part.hidden = !available;
  if (status) {
    status.textContent = available
      ? 'Print files available until ' + end + ' UTC'
      : 'The download period has ended. You can still explore all 40 parts in the 3D viewer.';
  }
  clearTimeout(timer);
  if (available) timer = setTimeout(updateLinks, Math.min(expiry.getTime() - Date.now(), 86400000));
}

if (part) {
  part.addEventListener('click', () => {
    const key = part.dataset.key;
    if (!active()) return updateLinks();
    if (key && /^[a-z-]+$/.test(key)) {
      location.assign(new URL('componenti/san-basilio-' + key + '.stl', base));
    }
  });
}
window.addEventListener('pageshow', updateLinks);
document.addEventListener('visibilitychange', updateLinks);
document.addEventListener('click', event => {
  if (!active() && event.target.closest('[data-file]')) {
    event.preventDefault();
    updateLinks();
  }
}, true);
updateLinks();
