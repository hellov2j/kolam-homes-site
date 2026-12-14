import '@testing-library/jest-dom/vitest'

// jsdom lacks these browser APIs; give them inert stand-ins. (Server tests run in node: no window.)
if (typeof window !== 'undefined') {
  if (!window.matchMedia) window.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, onchange: null, dispatchEvent: () => false })
  if (!window.ResizeObserver) window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
  window.scrollTo = () => {}
}
