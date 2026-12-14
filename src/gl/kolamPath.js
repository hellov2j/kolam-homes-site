// A pulli kolam generated the traditional way: a line travels diagonally between the dots of a
// grid, turning back at the border. With coprime grid sides it closes as one unbroken loop that
// passes around every dot. Pure geometry, shared by the WebGL scene and the static SVG.

const gcd = (a, b) => (b ? gcd(b, a % b) : a)

/** cols x rows dots (coprime, so the line never lifts). loop: how far border turns swing out. */
export function kolam(cols = 7, rows = 5, loop = 0.34) {
  if (gcd(cols, rows) !== 1) throw new Error('kolam: cols and rows must be coprime for a single line')
  const dots = []
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) dots.push([i + 0.5 - cols / 2, j + 0.5 - rows / 2])

  const ctrl = []
  let x = 0.5, y = 0, dx = 0.5, dy = 0.5
  do {
    // A point on the border sits beside a border dot: push it out so the turn becomes a loop round that dot.
    const ox = x <= 0 ? -loop : x >= cols ? loop : 0
    const oy = y <= 0 ? -loop : y >= rows ? loop : 0
    ctrl.push([x + ox - cols / 2, y + oy - rows / 2])
    x += dx; y += dy
    if (x <= 0 || x >= cols) dx = -dx
    if (y <= 0 || y >= rows) dy = -dy
  } while (!(x === 0.5 && y === 0 && dx === 0.5 && dy === 0.5))

  return { dots, ctrl, points: sampleClosed(ctrl, 10), cols, rows }
}

/** Centripetal Catmull-Rom through a closed loop of points, `per` samples per span. */
export function sampleClosed(p, per = 10) {
  const out = [], n = p.length
  const knot = (a, b) => Math.max(1e-4, Math.hypot(b[0] - a[0], b[1] - a[1]) ** 0.5)
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]
    const t1 = knot(p0, p1), t2 = t1 + knot(p1, p2), t3 = t2 + knot(p2, p3)
    for (let s = 0; s < per; s++) {
      const t = t1 + (s / per) * (t2 - t1)
      const lerp = (a, b, ta, tb) => [0, 1].map(k => ((tb - t) * a[k] + (t - ta) * b[k]) / (tb - ta))
      const A1 = lerp(p0, p1, 0, t1), A2 = lerp(p1, p2, t1, t2), A3 = lerp(p2, p3, t2, t3)
      const B1 = lerp(A1, A2, 0, t2), B2 = lerp(A2, A3, t1, t3)
      out.push(lerp(B1, B2, t1, t2))
    }
  }
  return out
}

/** SVG path data for the sampled loop, scaled into a viewBox. */
export function kolamSvgPath({ points }, scale = 40) {
  return points.map(([px, py], i) => `${i ? 'L' : 'M'}${(px * scale).toFixed(1)} ${(-py * scale).toFixed(1)}`).join(' ') + ' Z'
}
