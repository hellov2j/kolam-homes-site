import { stepMix } from '../src/hero/mix.js'

test('stepMix moves toward target without overshoot', () => {
  expect(stepMix(0, 1, 0.1)).toBeCloseTo(0.22)
  expect(stepMix(0.95, 1, 1)).toBe(1)
  expect(stepMix(0.05, 0, 1)).toBe(0)
})

test('stepMix stays in [0,1] under spam toggling and odd dt', () => {
  let m = 0
  const targets = [1, 0, 1, 1, 0, 1, 0, 0, 1]
  for (const t of targets) for (let i = 0; i < 7; i++) {
    m = stepMix(m, t, i % 2 ? 0.5 : -0.2)
    expect(m).toBeGreaterThanOrEqual(0)
    expect(m).toBeLessThanOrEqual(1)
  }
  for (let i = 0; i < 100; i++) m = stepMix(m, 1, 1 / 60)
  expect(m).toBe(1)
})
