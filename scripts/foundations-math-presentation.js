// The original MathML is readable offline and if enhancement is unavailable.
// The local archive carries the exact visual layer generated at build time.
(async function enhanceMath(script) {
  if (!script || !globalThis.DecompressionStream || !globalThis.crypto?.subtle) return;
  const source = new URL(script.dataset.presentation, location.href);
  const hash = source.pathname.match(/\/([0-9a-f]{64})\.json\.gz$/)?.[1];
  if (source.origin !== location.origin || !hash) return;
  const response = await fetch(source);
  if (!response.ok) return;
  let data = new Uint8Array(await response.arrayBuffer());
  if (data[0] === 31 && data[1] === 139) {
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    data = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',data));
  if (Array.from(digest, b => b.toString(16).padStart(2,'0')).join('') !== hash) return;
  const [visual, positions] = JSON.parse(new TextDecoder().decode(data));
  const nodes = [...document.querySelectorAll('.katex-mathml[data-visual]')];
  if (positions.length !== nodes.length || !positions.every(index =>
    Number.isInteger(index) && index >= 0 && index < visual.length)) return;
  const references = new Map(nodes.map((node,i) => [node,positions[i]]));
  const cache = new Map();
  function show(node) {
    if (!node.hasAttribute('data-visual')) return;
    const key = references.get(node);
    if (!cache.has(key)) {
      const template = document.createElement('template');
      template.innerHTML = visual[key];
      const child = template.content.firstElementChild;
      if (!child?.matches('span.katex-html[aria-hidden="true"]') || template.content.childElementCount !== 1) return;
      cache.set(key,child);
    }
    node.after(cache.get(key).cloneNode(true));
    node.removeAttribute('data-visual');
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        show(entry.target);
      }
    },{rootMargin:'700px 0px'});
    nodes.forEach(node => observer.observe(node));
    window.addEventListener('beforeprint',() => nodes.forEach(show));
  } else {
    nodes.forEach(show);
  }
})(document.currentScript).catch(() => { /* Native MathML remains visible. */ });
