import type { CSSProperties } from 'react'

/** Render images as background layers — html2canvas 1.4.x ignores img object-fit. */
export function imageLayerStyle(
  src: string,
  objectFit: 'cover' | 'contain' | 'fill' = 'cover',
  opacity = 1,
): CSSProperties {
  const base: CSSProperties = {
    width: '100%',
    height: '100%',
    backgroundImage: `url(${JSON.stringify(src)})`,
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    opacity,
  }

  switch (objectFit) {
    case 'contain':
      return { ...base, backgroundSize: 'contain' }
    case 'fill':
      return { ...base, backgroundSize: '100% 100%' }
    case 'cover':
    default:
      return { ...base, backgroundSize: 'cover' }
  }
}

/** Apply imageLayerStyle to a DOM element (for html2canvas onclone). */
export function applyImageLayerToElement(
  el: HTMLElement,
  src: string,
  objectFit: 'cover' | 'contain' | 'fill' = 'cover',
  opacity = 1,
) {
  const s = imageLayerStyle(src, objectFit, opacity)
  el.style.width = s.width as string
  el.style.height = s.height as string
  el.style.backgroundImage = s.backgroundImage as string
  el.style.backgroundPosition = s.backgroundPosition as string
  el.style.backgroundRepeat = s.backgroundRepeat as string
  el.style.backgroundSize = s.backgroundSize as string
  el.style.opacity = String(s.opacity)
}
