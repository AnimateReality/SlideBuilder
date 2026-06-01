import type { CanvasPreset } from '../types'

/** Build display size with the same aspect ratio as the export dimensions. */
export function createPreset(
  id: CanvasPreset['id'],
  name: string,
  width: number,
  height: number,
  displayWidth: number,
): CanvasPreset {
  const displayHeight = Math.round((displayWidth * height) / width)
  return { id, name, width, height, displayWidth, displayHeight }
}

/** Single scale factor from design coordinates → export pixels (must be uniform). */
export function getExportScale(preset: CanvasPreset): number {
  const scaleX = preset.width / preset.displayWidth
  const scaleY = preset.height / preset.displayHeight
  if (Math.abs(scaleX - scaleY) > 0.01) {
    console.warn(
      `[Stylize] Preset "${preset.id}" display aspect does not match export; using uniform scale.`,
      { scaleX, scaleY },
    )
    return Math.min(scaleX, scaleY)
  }
  return scaleX
}
