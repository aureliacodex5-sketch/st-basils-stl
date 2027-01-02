// All projects share one origin. Only a deliberate selection is persistent.
window.STLlang = (() => {
  const key = 'stl3design.language';
  const valid = code => code === 'it' || code === 'en';
  const saved = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const automatic = () => /^it(?:$|[-_])/i.test(navigator.language || '') ? 'it' : 'en';
  const query = () => new URL(location.href).searchParams.get('lang');
  const resolve = () => {
    const requested = query(), preference = saved();
    if (valid(requested)) return requested;
    return valid(preference) ? preference : automatic();
  };
  const root = document.documentElement;
  root.lang = resolve();
  const text = (en, it) => root.lang === 'it' ? it : en;
  function select(code) {
    if (!valid(code)) return;
    try { localStorage.setItem(key, code); } catch {}
    root.lang = code;
  }
  function metadata() {
    for (const meta of document.querySelectorAll('meta[data-meta-it]')) meta.content = text(meta.dataset.metaEn,meta.dataset.metaIt);
  }
  // Apply the original Italian text before the viewer reads the labels.
  function translate(strings) {
    if (root.lang === 'it') {
      const dict = new Map(Object.entries(strings));
      const local = s => {
        const key = s.trim().replace(/\s+/g,' ');
        return dict.has(key) ? s.replace(/\S[\s\S]*\S|\S/, () => dict.get(key)) : s;
      };
      const nodes = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
      while (nodes.nextNode()) {
        const n = nodes.currentNode;
        if (n.parentElement?.matches('script,style')) continue;
        const translated = local(n.data);
        if (translated !== n.data) n.data = translated;
      }
      for (const attr of ['aria-label','alt','data-alt','placeholder','title','content']) {
        for (const el of document.querySelectorAll('['+attr+']')) {
          const s = el.getAttribute(attr), translated = local(s);
          if (translated !== s) el.setAttribute(attr,translated);
        }
      }
    }
    for (const b of document.querySelectorAll('[data-locale]')) {
      b.setAttribute('aria-pressed', String(root.lang === b.dataset.locale));
      b.addEventListener('click', () => {
        const before = root.lang;
        select(b.dataset.locale);
        const url = new URL(location.href);
        url.searchParams.set('lang',root.lang);
        history.replaceState(history.state,'',url);
        if (before !== root.lang) location.reload();
      });
    }
  }
  // Explicit language links should keep working even if browser storage is disabled.
  function follow(e) {
    const a = e.target.closest?.('a[href]');
    const code = root.hasAttribute('data-full-resolution') ? root.lang : query();
    if (!a || !valid(code) || !a.getAttribute('href') || a.getAttribute('href').startsWith('#') || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== 'https://aureliacodex5-sketch.github.io' || !/^\/(stl3design|st-basils-stl)\//.test(u.pathname) || !/(\/|\.html)$/.test(u.pathname)) return;
    u.searchParams.set('lang', code);
    a.href = u.href;
  }
  document.addEventListener('click', follow, true);
  document.addEventListener('auxclick', follow, true);
  let before;
  addEventListener('pagehide', () => {before=saved()});
  addEventListener('pageshow', e => {
    if (e.persisted && valid(saved()) && before !== saved() && saved() !== root.lang) {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(history.state,'',url);
      location.reload();
    }
  });
  return {text, select, translate, metadata, get current(){return root.lang}};
})();
