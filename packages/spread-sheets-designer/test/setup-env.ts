// jsdom lacks the browser observer used by Ant Design's multiline input.
if (
  typeof window !== 'undefined' &&
  typeof globalThis.ResizeObserver === 'undefined'
) {
  globalThis.ResizeObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
}

// Ant Design Table subscribes to breakpoints; jsdom has no media query evaluation.
if (typeof window !== 'undefined' && typeof window.matchMedia === 'undefined') {
  window.matchMedia = (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return true;
    },
  });
}

// jsdom implements computed styles but not the pseudo-element argument. Supply
// the element's computed style for scrollbar probes; retain native element styles.
if (
  typeof window !== 'undefined' &&
  window.navigator.userAgent.includes('jsdom')
) {
  const getComputedStyle = window.getComputedStyle.bind(window);
  window.getComputedStyle = (element) => getComputedStyle(element);
}
