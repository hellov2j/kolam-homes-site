const clamp01 = v => Math.min(1, Math.max(0, v))

/** Advance the day→night mix toward target at `rate` per second. Never overshoots, never leaves [0,1]. */
export function stepMix(current, target, dt, rate = 2.2) {
  const d = target - current
  const step = Math.min(Math.abs(d), rate * Math.max(0, dt))
  return clamp01(current + Math.sign(d) * step)
}
