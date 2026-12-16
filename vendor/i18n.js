// Two-language pages. Elements with data-t="key" get dict[lang][key] as HTML; data-ta="key" sets aria-label.
// The button #lang flips between the two languages. Choice is kept per page.
export function i18n(dict, langs) {
  const [a, b] = langs, btn = document.getElementById('lang'), store = 'lang:' + location.pathname, root = document.documentElement;
  const q = new URLSearchParams(location.search).get('lang');
  let cur = [q, localStorage.getItem(store)].find(l => langs.includes(l)) || a;
  const api = { get lang() { return cur; }, t: k => dict[cur][k] ?? dict[a][k] ?? k, rtl: () => cur === 'ar' };
  function set(l) {
    cur = l; const d = dict[l];
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach(e => { const v = d[e.dataset.t]; if (v != null) e.innerHTML = v; });
    document.querySelectorAll('[data-ta]').forEach(e => { const v = d[e.dataset.ta]; if (v != null) e.setAttribute('aria-label', v); });
    if (d.title) document.title = d.title;
    const o = l === a ? b : a; btn.textContent = dict[o].langName; btn.lang = o; btn.setAttribute('aria-label', dict[o].langSwitch || dict[o].langName);
    try { localStorage.setItem(store, l); } catch (e) {}
    dispatchEvent(new CustomEvent('lang', { detail: l })); dispatchEvent(new Event('resize'));
  }
  btn.addEventListener('click', () => set(cur === a ? b : a));
  set(cur);
  return api;
}
// Text of the label for the checked radio in a group, in whatever language is showing.
export const picked = (form, name) => { const i = form.querySelector(`input[name="${name}"]:checked`); return i ? i.nextElementSibling.textContent.trim() : ''; };
export const photo = (id, w = 900) => `https://lh3.googleusercontent.com/${id}=w${w}-h${Math.round(w * .78)}-k-no`;
