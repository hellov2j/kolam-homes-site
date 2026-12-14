import { useEffect, useRef } from 'react'
import { imageSrc, imageSize } from '../content/projects.js'
import { addImage } from '../gl/imageLayer.js'

/** Responsive WebP from the media pipeline. `sizes` describes the rendered width.
 *  `gl`: on a fine pointer at desktop width, the shared WebGL layer redraws it (reveal, ripple, scroll bend). */
export default function Img({ name, alt, sizes = '100vw', eager = false, className, style, gl = false }) {
  const [w, h] = imageSize(name)
  const ref = useRef(null)
  useEffect(() => (gl ? addImage(ref.current) : undefined), [gl, name])
  return (
    <img
      ref={ref}
      className={className}
      style={style}
      src={imageSrc(name, 1280)}
      srcSet={`${imageSrc(name, 1280)} 1280w, ${imageSrc(name, 2560)} 2560w`}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
