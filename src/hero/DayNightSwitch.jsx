/** Two-state switch for the day/night film. Reports the button centre (0..1, y up) relative to `frameRef` so the wipe starts there. */
export default function DayNightSwitch({ mode, onChange, frameRef, caption = 'See the house' }) {
  const choose = (next, e) => {
    if (next === mode) return
    const f = frameRef.current?.getBoundingClientRect()
    const b = e.currentTarget.getBoundingClientRect()
    const origin = f ? [(b.left + b.width / 2 - f.left) / f.width, 1 - (b.top + b.height / 2 - f.top) / f.height] : [0.85, 0.12]
    onChange(next, origin)
  }
  return (
    <div className="hero-switch" role="group" aria-label="Light">
      <span className="hero-switch-caption">{caption}</span>
      <div className="hero-switch-track" data-mode={mode}>
        <button type="button" aria-pressed={mode === 'day'} onClick={(e) => choose('day', e)}>By day</button>
        <button type="button" aria-pressed={mode === 'night'} onClick={(e) => choose('night', e)}>By night</button>
        <span className="hero-switch-thumb" aria-hidden="true" />
      </div>
    </div>
  )
}
