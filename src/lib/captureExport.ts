import html2canvas from 'html2canvas'
import type { CanvasBackground, CanvasPreset } from '../types'
import { getExportScale } from './canvasScale'
import { applyImageLayerToElement } from './imageLayerStyle'
import { useStylizeStore } from '../store/stylizeStore'

/**
 * Export capture strategy:
 *
 * - We capture the *live* #artboard (the one the user sees and edits).
 * - We use a single uniform scale (e.g. 2x for YouTube) instead of forcing width/height.
 * - Images are rendered via background-image (not <img> + object-fit) because
 *   html2canvas 1.4.x does not respect object-fit on img tags.
 * - We temporarily clear selection/editing state and strip editor chrome in onclone.
 * - Images are preloaded before capture to avoid race conditions.
 *
 * This gives the most faithful match between what the user sees on screen
 * and what gets exported/copied.
 */

/** Preload data-URL / remote images used as CSS backgrounds before capture. */
function preloadArtboardImages(artboard: HTMLElement): Promise<void> {
  const urls = new Set<string>()

  artboard.querySelectorAll<HTMLElement>('[data-image-src]').forEach((el) => {
    const src = el.dataset.imageSrc
    if (src) urls.add(src)
  })

  artboard.querySelectorAll('img').forEach((img) => {
    if (img.src) urls.add(img.src)
  })

  return Promise.all(
    [...urls].map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => resolve()
          img.onerror = () => resolve()
          img.src = src
        }),
    ),
  ).then(() => undefined)
}

function exportBackgroundColor(background: CanvasBackground): string | null {
  if (background.type === 'transparent') return null
  if (background.type === 'solid') return background.color ?? '#ffffff'
  return '#ffffff'
}

export async function captureExportCanvas(preset: CanvasPreset, background: CanvasBackground) {
  const artboard = document.getElementById('artboard')
  if (!artboard) {
    throw new Error('Canvas not ready')
  }

  const store = useStylizeStore.getState()
  const prevSelected = store.selectedId
  const prevEditing = store.editingId
  store.selectElement(null)
  store.setEditingId(null)

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })

  await preloadArtboardImages(artboard)

  const scale = getExportScale(preset)

  try {
    const canvas = await html2canvas(artboard, {
      scale,
      backgroundColor: exportBackgroundColor(background),
      useCORS: true,
      logging: false,
      onclone: (doc) => {
        const node = doc.getElementById('artboard')
        if (!node) return

        node.classList.remove('artboard-editor', 'rounded-2xl')
        node.style.boxShadow = 'none'
        node.style.borderRadius = '0'
        node.style.border = 'none'

        node.querySelectorAll('.canvas-element').forEach((el) => {
          el.classList.remove('selected')
          const html = el as HTMLElement
          html.style.outline = 'none'
          html.style.boxShadow = 'none'
        })

        // Safety net: in case any <img> tags slipped through (should not happen with ArtboardContent)
        node.querySelectorAll('img[data-image-src]').forEach((img) => {
          const parent = img.parentElement
          if (!parent) return
          const src = img.getAttribute('data-image-src') || img.src
          if (!src) return
          const fit = (img.style.objectFit as any) || 'cover'
          const opacity = parseFloat(getComputedStyle(img).opacity) || 1
          const layer = doc.createElement('div')
          applyImageLayerToElement(layer, src, fit, opacity)
          layer.className = img.className
          parent.replaceChild(layer, img)
        })
      },
    })

    return canvas
  } finally {
    if (prevSelected) store.selectElement(prevSelected)
    if (prevEditing) store.setEditingId(prevEditing)
  }
}
