import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { DesignElement, CanvasPreset, CanvasBackground } from '../types'
import { toast } from 'sonner'
import { captureExportCanvas } from '../lib/captureExport'
import { createPreset } from '../lib/canvasScale'

interface StylizeState {
  elements: DesignElement[]
  selectedId: string | null
  editingId: string | null   // Which element is currently being edited inline (text)
  preset: CanvasPreset
  background: CanvasBackground
  history: Array<{ snapshot: string; label: string }>
  historyIndex: number

  // Actions
  addElement: (partial: Omit<DesignElement, 'id' | 'zIndex'>) => void
  updateElement: (id: string, updates: Partial<DesignElement>) => void
  deleteElement: (id: string) => void
  selectElement: (id: string | null) => void
  setEditingId: (id: string | null) => void
  moveLayer: (id: string, direction: 'up' | 'down') => void
  bringForward: (id: string) => void
  sendBackward: (id: string) => void
  clearCanvas: () => void

  setPreset: (presetId: CanvasPreset['id']) => void
  setBackground: (bg: Partial<CanvasBackground>) => void

  // Export
  exportPNG: () => Promise<void>
  exportJPG: () => Promise<void>
  copyImage: () => Promise<void>

  // Undo / Redo + History
  undo: () => void
  redo: () => void
  jumpToHistory: (index: number) => void
  pushToHistory: (label: string) => void
  canUndo: boolean
  canRedo: boolean
}

const PRESETS: Record<CanvasPreset['id'], CanvasPreset> = {
  instagram: createPreset('instagram', 'Instagram Post', 1080, 1080, 540),
  youtube: createPreset('youtube', 'YouTube Thumbnail', 1280, 720, 640),
  twitter: createPreset('twitter', 'X / Twitter Post', 1200, 675, 640),
  slide: createPreset('slide', 'Presentation Slide', 1920, 1080, 640),
}

const MAX_HISTORY = 40

function createSnapshot(state: StylizeState) {
  return JSON.stringify({
    elements: state.elements,
    background: state.background,
    preset: state.preset,
  })
}

export const useStylizeStore = create<StylizeState>((set, get) => ({
  elements: [],
  selectedId: null,
  editingId: null,
  preset: PRESETS.instagram,
  background: {
    type: 'solid',
    color: '#ffffff',
    opacity: 1,
  },
  history: [],
  historyIndex: -1,
  canUndo: false,
  canRedo: false,

  addElement: (partial) => {
    const current = get()
    const newElement = {
      ...partial,
      id: nanoid(8),
      zIndex: 100 + current.elements.length,
    } as DesignElement

    const newElements = [...current.elements, newElement]

    set({
      elements: newElements,
      selectedId: newElement.id,
    })

    // Push history after the change (with nice label)
    get().pushToHistory(`Added ${partial.type === 'text' ? 'Text' : partial.type === 'shape' ? 'Shape' : 'Element'}`)
  },

  updateElement: (id, updates) => {
    set((s) => ({
      elements: s.elements.map(el =>
        el.id === id ? { ...el, ...updates } as DesignElement : el
      ),
    }))

    // Note: We push history from the caller (drag end, property blur, etc.) for better control
    // For now we push a generic update
    get().pushToHistory('Updated Element')
  },

  deleteElement: (id) => {
    set((s) => ({
      elements: s.elements.filter(el => el.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    }))
    get().pushToHistory('Deleted Element')
  },

  selectElement: (id) => {
    set({ selectedId: id, editingId: null }) // exiting edit mode when selecting something else
  },

  setEditingId: (id) => {
    set({ editingId: id, selectedId: id }) // when editing, it should also be selected
  },

  moveLayer: (id, direction) => {
    set((s) => {
      const index = s.elements.findIndex(el => el.id === id)
      if (index === -1) return s

      // 'up' in the array means higher z-order (later in array = on top)
      const newIndex = direction === 'up' ? index + 1 : index - 1
      if (newIndex < 0 || newIndex >= s.elements.length) return s

      const newElements = [...s.elements]
      const [moved] = newElements.splice(index, 1)
      newElements.splice(newIndex, 0, moved)

      return {
        elements: newElements.map((el, i) => ({ ...el, zIndex: 100 + i })),
      }
    })
    get().pushToHistory('Reordered Layer')
  },

  // Semantic helpers for UI
  bringForward: (id: string) => get().moveLayer(id, 'up'),
  sendBackward: (id: string) => get().moveLayer(id, 'down'),

  clearCanvas: () => {
    set({
      elements: [],
      selectedId: null,
      editingId: null,
    })
    get().pushToHistory('Cleared Canvas')
  },

  setPreset: (presetId) => {
    const current = get()
    const newPreset = PRESETS[presetId]
    const oldPreset = current.preset

    // Use uniform scale to avoid stretching (preserve aspect ratios of elements)
    const scaleX = newPreset.displayWidth / oldPreset.displayWidth
    const scaleY = newPreset.displayHeight / oldPreset.displayHeight
    const uniformScale = Math.min(scaleX, scaleY)

    // Scale all elements uniformly
    let scaledElements = current.elements.map(el => ({
      ...el,
      x: el.x * uniformScale,
      y: el.y * uniformScale,
      width: (el.width || 0) * uniformScale,
      height: (el.height || 0) * uniformScale,
    }))

    // Center the content in the new canvas
    if (scaledElements.length > 0) {
      const minX = Math.min(...scaledElements.map(el => el.x))
      const minY = Math.min(...scaledElements.map(el => el.y))
      const maxX = Math.max(...scaledElements.map(el => el.x + (el.width || 0)))
      const maxY = Math.max(...scaledElements.map(el => el.y + (el.height || 0)))

      const contentWidth = maxX - minX
      const contentHeight = maxY - minY

      const offsetX = (newPreset.displayWidth - contentWidth) / 2 - minX
      const offsetY = (newPreset.displayHeight - contentHeight) / 2 - minY

      scaledElements = scaledElements.map(el => ({
        ...el,
        x: el.x + offsetX,
        y: el.y + offsetY,
      }))
    }

    // Clamp everything inside the new bounds
    const finalElements = scaledElements.map(el => ({
      ...el,
      x: Math.max(0, Math.min(el.x, newPreset.displayWidth - (el.width || 0))),
      y: Math.max(0, Math.min(el.y, newPreset.displayHeight - (el.height || 0))),
      width: Math.min(el.width || 0, newPreset.displayWidth),
      height: Math.min(el.height || 0, newPreset.displayHeight),
    }))

    set({
      preset: newPreset,
      elements: finalElements,
    })
    get().pushToHistory(`Switched to ${newPreset.name}`)
  },

  setBackground: (bg) => {
    set((s) => ({
      background: { ...s.background, ...bg },
    }))
    get().pushToHistory('Changed Background')
  },

  // === EXPORT (off-screen surface at preset.width × preset.height) ===
  exportPNG: async () => {
    const { preset, background } = get()
    try {
      const canvas = await captureExportCanvas(preset, background)
      const link = document.createElement('a')
      link.download = `stylize-${preset.id}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      toast.success('PNG exported cleanly')
    } catch (e) {
      toast.error('Export failed')
      console.error(e)
    }
  },

  exportJPG: async () => {
    const { preset, background } = get()
    try {
      const canvas = await captureExportCanvas(preset, background)
      const link = document.createElement('a')
      link.download = `stylize-${preset.id}.jpg`
      link.href = canvas.toDataURL('image/jpeg', 0.92)
      link.click()
      toast.success('JPG exported cleanly')
    } catch (e) {
      toast.error('Export failed')
      console.error(e)
    }
  },

  copyImage: async () => {
    const { preset, background } = get()
    try {
      const canvas = await captureExportCanvas(preset, background)

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/png')
      })

      if (!blob) {
        toast.error('Failed to generate image blob')
        return
      }

      if (!navigator.clipboard || !navigator.clipboard.write) {
        toast.error('Clipboard API not available in this browser')
        return
      }

      const item = new ClipboardItem({ 'image/png': blob })
      await navigator.clipboard.write([item])
      toast.success('Image copied to clipboard')
    } catch (e: any) {
      console.error('Copy image failed:', e)
      const message = e?.message || 'Unknown error'
      toast.error(`Copy failed: ${message}`)
    }
  },

  // History navigation
  pushToHistory: (label: string) => {
    const current = get()
    const snapshot = createSnapshot(current)

    set((s) => {
      const newHistory = s.history.slice(0, s.historyIndex + 1)
      newHistory.push({ snapshot, label })
      const trimmed = newHistory.length > MAX_HISTORY ? newHistory.slice(-MAX_HISTORY) : newHistory

      return {
        history: trimmed,
        historyIndex: trimmed.length - 1,
        canUndo: trimmed.length > 1,
        canRedo: false,
      }
    })
  },

  undo: () => {
    const state = get()
    if (state.historyIndex <= 0) return

    const newIndex = state.historyIndex - 1
    const entry = state.history[newIndex]
    const snapshot = JSON.parse(entry.snapshot)

    set({
      elements: snapshot.elements || [],
      background: snapshot.background || state.background,
      preset: snapshot.preset || state.preset,
      historyIndex: newIndex,
      selectedId: null,
      editingId: null,
      canUndo: newIndex > 0,
      canRedo: true,
    })
  },

  redo: () => {
    const state = get()
    if (state.historyIndex >= state.history.length - 1) return

    const newIndex = state.historyIndex + 1
    const entry = state.history[newIndex]
    const snapshot = JSON.parse(entry.snapshot)

    set({
      elements: snapshot.elements || [],
      background: snapshot.background || state.background,
      preset: snapshot.preset || state.preset,
      historyIndex: newIndex,
      selectedId: null,
      editingId: null,
      canUndo: true,
      canRedo: newIndex < state.history.length - 1,
    })
  },

  jumpToHistory: (index: number) => {
    const state = get()
    if (index < 0 || index >= state.history.length) return

    const entry = state.history[index]
    const snapshot = JSON.parse(entry.snapshot)

    set({
      elements: snapshot.elements || [],
      background: snapshot.background || state.background,
      preset: snapshot.preset || state.preset,
      historyIndex: index,
      selectedId: null,
      editingId: null,
      canUndo: index > 0,
      canRedo: index < state.history.length - 1,
    })
  },
}))
