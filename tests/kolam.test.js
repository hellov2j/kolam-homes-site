import { kolam, kolamSvgPath } from '../src/gl/kolamPath.js'

test('one unbroken line that passes round every dot', () => {
  const k = kolam(7, 5)
  expect(k.dots).toHaveLength(35)
  // Every dot is ringed: four line points (its diamond) within reach on all sides.
  for (const [x, y] of k.dots) {
    const near = k.ctrl.filter(([px, py]) => Math.hypot(px - x, py - y) < 0.9)
    const sides = new Set(near.map(([px, py]) => `${Math.sign(Math.round((px - x) * 2))},${Math.sign(Math.round((py - y) * 2))}`))
    expect(sides.size).toBeGreaterThanOrEqual(4)
  }
  // The line never runs through a dot.
  for (const [x, y] of k.dots) for (const [px, py] of k.points) expect(Math.hypot(px - x, py - y)).toBeGreaterThan(0.12)
  expect(kolamSvgPath(k)).toMatch(/^M.*Z$/)
})

test('grids that would break the line are refused', () => {
  expect(() => kolam(6, 4)).toThrow(/coprime/)
})
