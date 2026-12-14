// Kolam Homes. A house drawn in one unbroken line around kolam dots (pulli),
// the way a kolam is drawn on a Chennai doorstep each morning.
export const MARK_PATH = 'M50 10 L86 40 V88 H62 V70 A12 12 0 0 0 38 70 V88 H14 V40 Z'
export const MARK_DOTS = [[32, 46], [50, 38], [68, 46], [32, 58], [50, 52], [68, 58]]

export function Mark({ size = 40, color = 'currentColor', title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d={MARK_PATH} stroke={color} strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round" />
      {MARK_DOTS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.8" fill={color} />)}
    </svg>
  )
}

export default function Logo({ size = 40, color = 'var(--copper)', sub = 'Homes · Chennai' }) {
  return (
    <span className="logo">
      <Mark size={size} color={color} />
      <span className="logo-word">Kolam{sub && <small>{sub}</small>}</span>
    </span>
  )
}
