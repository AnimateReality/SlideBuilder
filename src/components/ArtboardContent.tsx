import type { CSSProperties, MouseEvent } from 'react'
import type { CanvasBackground, DesignElement, ImageElement, TextElement } from '../types'
import { imageLayerStyle } from '../lib/imageLayerStyle'

export function backgroundLayerStyle(background: CanvasBackground): CSSProperties {
  return {
    background: background.type === 'solid' ? background.color : undefined,
    backgroundImage:
      background.type === 'gradient'
        ? background.gradient
        : background.type === 'image' && background.image
          ? `url(${background.image})`
          : undefined,
    backgroundSize: background.type === 'image' ? 'cover' : undefined,
    backgroundPosition: 'center',
    opacity: background.opacity,
  }
}

interface ArtboardContentProps {
  elements: DesignElement[]
  background: CanvasBackground
  selectedId?: string | null
  editingId?: string | null
  interactive?: boolean
  onBackgroundClick?: (e: MouseEvent) => void
  onElementMouseDown?: (e: MouseEvent, element: DesignElement) => void
  onElementClick?: (e: MouseEvent, element: DesignElement) => void
  onTextDoubleClick?: (e: MouseEvent, element: DesignElement) => void
  onTextBlur?: (e: React.FocusEvent<HTMLDivElement>, element: DesignElement) => void
  onTextKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>, element: DesignElement) => void
  onResizeStart?: (e: MouseEvent, handle: 'br' | 'bl' | 'tr' | 'tl', element: DesignElement) => void
}

function textInnerStyle(el: TextElement): CSSProperties {
  const s = el.style || {}
  return {
    fontSize: s.fontSize || 26,
    fontWeight: s.fontWeight || 700,
    color: s.color || '#111113',
    fontFamily: s.fontFamily || 'Inter, system-ui, sans-serif',
    textAlign: s.textAlign || 'left',
    lineHeight: 1.15,
    backgroundColor: s.backgroundColor || 'transparent',
    textShadow: s.textShadow || 'none',
    padding: s.backgroundColor ? '4px 8px' : '8px 12px',
    borderRadius: s.backgroundColor ? '6px' : '0',
  }
}

export function ArtboardContent({
  elements,
  background,
  selectedId = null,
  editingId = null,
  interactive = false,
  onBackgroundClick,
  onElementMouseDown,
  onElementClick,
  onTextDoubleClick,
  onTextBlur,
  onTextKeyDown,
  onResizeStart,
}: ArtboardContentProps) {
  const visible = elements
    .filter((el) => el.visible !== false)
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

  return (
    <>
      <div
        className="absolute inset-0"
        style={backgroundLayerStyle(background)}
        aria-hidden
        onClick={onBackgroundClick}
      />
      {visible.map((el) => (
        <div
          key={el.id}
          className={`canvas-element ${selectedId === el.id ? 'selected' : ''}`}
          style={{
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            zIndex: el.zIndex,
          }}
          onMouseDown={interactive && onElementMouseDown ? (e) => onElementMouseDown(e, el) : undefined}
          onClick={interactive && onElementClick ? (e) => onElementClick(e, el) : undefined}
        >
          {el.type === 'text' && (
            <div
              contentEditable={interactive && editingId === el.id}
              suppressContentEditableWarning
              className="w-full h-full outline-none"
              style={{
                ...textInnerStyle(el),
                cursor: interactive ? (editingId === el.id ? 'text' : 'move') : 'default',
              }}
              onDoubleClick={
                interactive && onTextDoubleClick ? (e) => onTextDoubleClick(e, el) : undefined
              }
              onBlur={interactive && onTextBlur ? (e) => onTextBlur(e, el) : undefined}
              onKeyDown={interactive && onTextKeyDown ? (e) => onTextKeyDown(e, el) : undefined}
              onClick={
                interactive && onElementClick
                  ? (e) => {
                      e.stopPropagation()
                      onElementClick(e, el)
                    }
                  : undefined
              }
            >
              {el.content}
            </div>
          )}

          {el.type === 'shape' && (
            <div className="w-full h-full rounded-2xl" style={{ backgroundColor: el.color }} />
          )}

          {el.type === 'image' && (
            <div
              data-image-src={(el as ImageElement).src}
              className="w-full h-full pointer-events-none rounded-2xl"
              style={imageLayerStyle(
                (el as ImageElement).src,
                (el as ImageElement).objectFit || 'cover',
                (el as ImageElement).opacity ?? 1,
              )}
              role="img"
              aria-label=""
            />
          )}

          {interactive && selectedId === el.id && onResizeStart && (
            <>
              {(['br', 'bl', 'tr', 'tl'] as const).map((handle) => {
                const pos = {
                  br: { bottom: -6, right: -6, cursor: 'nwse-resize' },
                  bl: { bottom: -6, left: -6, cursor: 'nesw-resize' },
                  tr: { top: -6, right: -6, cursor: 'nesw-resize' },
                  tl: { top: -6, left: -6, cursor: 'nwse-resize' },
                }[handle]

                return (
                  <div
                    key={handle}
                    onMouseDown={(e) => onResizeStart(e, handle, el)}
                    className="absolute w-3 h-3 bg-white border-2 border-accent rounded-full z-[1000] hover:scale-125 transition-transform"
                    style={{ ...pos, pointerEvents: 'all' }}
                  />
                )
              })}
            </>
          )}
        </div>
      ))}
    </>
  )
}
