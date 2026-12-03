/** Shared by the server and verified current-page reader; no mathematical projection. */
const P = '/projects/adelic-riemann-roch';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const avbR9Navigation = Object.freeze([
  ['/', 'Overview'], ['/theory/', 'Theory'], ['/results/', 'Results'],
  ['/conjecture/', 'Conjecture'], ['/monograph/', 'Monograph & Archive'], ['/collaboration/', 'Collaborate'],
]);

function currentSection(route) {
  if (typeof route !== 'string') return null;
  if (route === '/') return '/';
  if (/^\/(?:theory|map|concepts|guides|comparison)\//.test(route)) return '/theory/';
  if (/^\/(?:results|theorems|search|sources|supplement)\//.test(route)) return '/results/';
  if (/^\/(?:conjecture|conjectures|plan)\//.test(route)) return '/conjecture/';
  if (/^\/(?:monograph|papers|manuscripts|versions|edition)\//.test(route)) return '/monograph/';
  if (route.startsWith('/collaboration/')) return '/collaboration/';
  return null;
}

export function renderAvbR9Navigation({route='/', base=''} = {}) {
  const selected = currentSection(route);
  return '<nav class="avb-nav avb-r9-nav" aria-label="AVB project navigation">' + avbR9Navigation.map(([path,label]) =>
    `<a href="${esc(base + P + path)}"${selected === path ? ' aria-current="page"' : ''}>${esc(label)}</a>`
  ).join('') + '</nav>';
}

/** Current AVB pages only. Never run on a fixed mathematical or reading edition. */
export function applyAvbR9Navigation(html, {route='/', base='', current=true} = {}) {
  if (!current || route?.startsWith('/editions/') || route?.startsWith('/monograph/editions/')) return html;
  const selector = /<nav\b[^>]*class="[^"]*\b(?:avb-nav|research-collab-project-nav)\b[^"]*"[^>]*>[\s\S]*?<\/nav>/;
  if (!selector.test(html)) return html;
  html = html.replace(selector, renderAvbR9Navigation({route,base}));
  if (!html.includes('/assets/avb-r9.css')) html = html.replace('</head>', `<link rel="stylesheet" href="${esc(base)}/assets/avb-r9.css"></head>`);
  return html;
}
