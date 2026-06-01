import { useRef } from 'react'
import { useStylizeStore } from '../store/stylizeStore'
import { ArtboardContent } from './ArtboardContent'
import type { DesignElement } from '../types'

export function Canvas() {
  const {
    elements,
    selectedId,
    editingId,
    preset,
    background,
    selectElement,
    setEditingId,
    updateElement,
  } = useStylizeStore()

  const artboardRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null)
  const resizingRef = useRef<{
    id: string
    handle: 'br' | 'bl' | 'tr' | 'tl'
    startX: number
    startY: number
    origX: number
    origY: number
    origWidth: number
    origHeight: number
  } | null>(null)

  const handleMouseDown = (e: React.MouseEvent, element: DesignElement) => {
    if (editingId === element.id && (e.target as HTMLElement).closest('[contenteditable]')) {
      return
    }

    selectElement(element.id)

    draggingRef.current = {
      id: element.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: element.x,
      origY: element.y,
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!draggingRef.current) return

      const dx = moveEvent.clientX - draggingRef.current.startX
      const dy = moveEvent.clientY - draggingRef.current.startY

      const newX = Math.max(0, Math.min(draggingRef.current.origX + dx, preset.displayWidth - element.width))
      const newY = Math.max(0, Math.min(draggingRef.current.origY + dy, preset.displayHeight - element.height))

      updateElement(draggingRef.current.id, { x: newX, y: newY })
    }

    const handleMouseUp = () => {
      draggingRef.current = null
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const startResize = (e: React.MouseEvent, handle: 'br' | 'bl' | 'tr' | 'tl', element: DesignElement) => {
    e.stopPropagation()
    selectElement(element.id)

    resizingRef.current = {
      id: element.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX: element.x,
      origY: element.y,
      origWidth: element.width,
      origHeight: element.height,
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!resizingRef.current) return
      const r = resizingRef.current
      const dx = moveEvent.clientX - r.startX
      const dy = moveEvent.clientY - r.startY

      let newX = r.origX
      let newY = r.origY
      let newW = r.origWidth
      let newH = r.origHeight

      if (r.handle.includes('r')) newW = Math.max(20, r.origWidth + dx)
      if (r.handle.includes('l')) {
        newW = Math.max(20, r.origWidth - dx)
        newX = r.origX + dx
      }
      if (r.handle.includes('b')) newH = Math.max(20, r.origHeight + dy)
      if (r.handle.includes('t')) {
        newH = Math.max(20, r.origHeight - dy)
        newY = r.origY + dy
      }

      updateElement(r.id, { x: newX, y: newY, width: newW, height: newH })
    }

    const handleMouseUp = () => {
      resizingRef.current = null
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const trueWidth = preset.displayWidth
  const trueHeight = preset.displayHeight

  return (
    <div
      id="design-canvas"
      className="design-canvas rounded-3xl relative flex items-center justify-center"
      style={{
        width: trueWidth + 40,
        height: trueHeight + 40,
        padding: 20,
      }}
    >
      <div id="canvas-grid" className="canvas-grid absolute inset-0 rounded-3xl" />

      <div
        id="artboard"
        ref={artboardRef}
        className="artboard artboard-editor rounded-2xl overflow-hidden"
        style={{
          width: trueWidth,
          height: trueHeight,
        }}
      >
        <ArtboardContent
          elements={elements}
          background={background}
          selectedId={selectedId}
          editingId={editingId}
          interactive
          onBackgroundClick={(e) => {
            e.stopPropagation()
            selectElement(null)
          }}
          onElementMouseDown={handleMouseDown}
          onElementClick={(e, el) => {
            e.stopPropagation()
            selectElement(el.id)
          }}
          onTextDoubleClick={(e, el) => {
            e.stopPropagation()
            setEditingId(el.id)
            setTimeout(() => {
              const editable = e.currentTarget as HTMLDivElement
              editable.focus()
              const range = document.createRange()
              range.selectNodeContents(editable)
              range.collapse(false)
              const sel = window.getSelection()
              sel?.removeAllRanges()
              sel?.addRange(range)
            }, 0)
          }}
          onTextBlur={(e, el) => {
            updateElement(el.id, { content: e.currentTarget.textContent || '' })
            if (editingId === el.id) setEditingId(null)
          }}
          onTextKeyDown={(e, el) => {
            if (e.key === 'Escape' && editingId === el.id) {
              e.currentTarget.blur()
            }
          }}
          onResizeStart={startResize}
        />

        {elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-zinc-400 text-sm pointer-events-none">
            Start by adding text or using AI Magic on the right
          </div>
        )}
      </div>
    </div>
  )
}
