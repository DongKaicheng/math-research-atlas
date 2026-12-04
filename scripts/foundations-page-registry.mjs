// Keep route definitions in insertion order without retaining every rendered page.
// Rendering is deliberately uncached: callers consume and write one page at a time.
export class FoundationsPageRegistry {
  #renders = new Map();

  get size() { return this.#renders.size; }
  has(route) { return this.#renders.has(route); }
  keys() { return this.#renders.keys(); }
  getRenderer(route) { return this.#renders.get(route); }

  get(route) {
    const render = this.#renders.get(route);
    if (!render) return undefined;
    const page = render();
    if (typeof page !== 'string') throw new TypeError('Expected HTML for Foundations route '+route);
    return page;
  }

  set(route, page) {
    if (typeof page !== 'string') throw new TypeError('Expected HTML for Foundations route '+route);
    return this.defer(route, () => page);
  }

  defer(route, render) {
    if (typeof render !== 'function') throw new TypeError('Expected a renderer for Foundations route '+route);
    this.#renders.set(route, () => {
      const page = render();
      if (typeof page !== 'string') throw new TypeError('Expected HTML for Foundations route '+route);
      return page;
    });
    return this;
  }

  // Transform only the definitions already present, exactly once per read.
  // Later overlay pages have already passed the earlier rendering stages.
  transform(transform) {
    for (const [route, render] of this.#renders) {
      this.defer(route, () => transform(render(), route));
    }
    return this;
  }

  *entries() {
    for (const route of this.#renders.keys()) yield [route, this.get(route)];
  }

  [Symbol.iterator]() { return this.entries(); }
}
