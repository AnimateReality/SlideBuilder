import { useStylizeStore } from '../store/stylizeStore'
import type { DesignElement, TextElement, ShapeElement, ImageElement } from '../types'

export function PropertiesPanel() {
  const {
    elements,
    selectedId,
    preset,
    background,
    updateElement,
    setBackground,
    deleteElement,
  } = useStylizeStore()

  const selectedElement = elements.find(el => el.id === selectedId) as DesignElement | undefined

  // === CANVAS BACKGROUND (shown when nothing selected) ===
  if (!selectedElement) {
    return (
      <div className="p-5 flex-1 border-t border-border overflow-y-auto">
        <div className="text-xs font-semibold tracking-[1px] text-text-muted mb-4">CANVAS BACKGROUND</div>

        {/* Quick Presets */}
        <div className="mb-4">
          <div className="text-[10px] text-text-muted mb-1.5">PRESETS</div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'White', type: 'solid' as const, color: '#ffffff' },
              { label: 'Dark', type: 'solid' as const, color: '#0a0a0a' },
              { label: 'Soft', type: 'gradient' as const, gradient: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)' },
              { label: 'Deep', type: 'gradient' as const, gradient: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)' },
            ].map((preset, i) => (
              <button
                key={i}
                onClick={() => setBackground({ type: preset.type, color: preset.color, gradient: preset.gradient })}
                className="h-9 rounded-2xl border border-border text-[10px] font-medium hover:border-accent transition-colors"
                style={{
                  background: preset.gradient || preset.color,
                  color: preset.color === '#ffffff' ? '#111' : '#fff',
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Solid Color */}
        <div className="mb-4">
          <div className="text-[10px] text-text-muted mb-1.5">SOLID COLOR</div>
          <div className="flex gap-2">
            <input
              type="color"
              value={background.color || '#ffffff'}
              onChange={(e) => setBackground({ type: 'solid', color: e.target.value })}
              className="w-12 h-9 p-0.5 bg-bg-elevated border border-border rounded-2xl overflow-hidden cursor-pointer"
            />
            <button
              onClick={() => setBackground({ type: 'solid', color: '#ffffff' })}
              className="flex-1 text-xs border border-border rounded-2xl hover:bg-bg-elevated"
            >
              White
            </button>
            <button
              onClick={() => setBackground({ type: 'solid', color: '#0a0a0a' })}
              className="flex-1 text-xs border border-border rounded-2xl hover:bg-bg-elevated"
            >
              Black
            </button>
          </div>
        </div>

        {/* Gradient Presets */}
        <div className="mb-4">
          <div className="text-[10px] text-text-muted mb-1.5">GRADIENTS</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
              'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
              'linear-gradient(135deg, #fefce8 0%, #ecfccb 100%)',
              'linear-gradient(145deg, #111113 0%, #27272a 100%)',
            ].map((g, i) => (
              <button
                key={i}
                onClick={() => setBackground({ type: 'gradient', gradient: g })}
                className="h-8 rounded-2xl border border-border"
                style={{ background: g }}
              />
            ))}
          </div>
        </div>

        {/* Image Upload */}
        <div className="mb-4">
          <div className="text-[10px] text-text-muted mb-1.5">BACKGROUND IMAGE</div>
          <button
            onClick={() => {
              const input = document.createElement('input')
              input.type = 'file'
              input.accept = 'image/*'
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onload = (ev) => {
                    setBackground({ type: 'image', image: ev.target?.result as string })
                  }
                  reader.readAsDataURL(file)
                }
              }
              input.click()
            }}
            className="w-full h-9 text-xs rounded-2xl border border-border hover:bg-bg-elevated flex items-center justify-center gap-2"
          >
            Upload Image
          </button>
          {background.image && (
            <button
              onClick={() => setBackground({ type: 'solid', color: '#ffffff' })}
              className="mt-1 text-xs text-red-400 hover:text-red-300"
            >
              Remove background image
            </button>
          )}
        </div>

        {/* Opacity */}
        <div>
          <div className="flex justify-between text-[10px] text-text-muted mb-1.5">
            <span>OPACITY</span>
            <span>{Math.round(background.opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={background.opacity}
            onChange={(e) => setBackground({ opacity: parseFloat(e.target.value) })}
            className="w-full accent-accent"
          />
        </div>
      </div>
    )
  }

  // === TEXT PROPERTIES ===
  if (selectedElement.type === 'text') {
    const textEl = selectedElement as TextElement
    const style = textEl.style || {}

    const updateStyle = (newStyle: Partial<NonNullable<TextElement['style']>>) => {
      updateElement(selectedElement.id, {
        style: { ...style, ...newStyle },
      })
    }

    return (
      <div className="p-5 flex-1 border-t border-border overflow-y-auto space-y-4">
        <div className="flex justify-between items-center">
          <div className="text-xs font-semibold tracking-[1px] text-text-muted">TEXT</div>
          <button onClick={() => deleteElement(selectedElement.id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
        </div>

        {/* Content */}
        <div>
          <label className="text-[10px] text-text-muted block mb-1">Content</label>
          <textarea
            value={textEl.content}
            onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })}
            className="w-full bg-bg-elevated border border-border rounded-2xl p-2 text-sm resize-y min-h-[60px]"
          />
        </div>

        {/* Font Family */}
        <div>
          <label className="text-[10px] text-text-muted block mb-1">Font</label>
          <select
            value={style.fontFamily || 'Inter, system-ui, sans-serif'}
            onChange={(e) => updateStyle({ fontFamily: e.target.value })}
            className="w-full bg-bg-elevated border border-border rounded-2xl px-3 py-2 text-sm"
          >
            <option value="Inter, system-ui, sans-serif">Inter</option>
            <option value="'Playfair Display', Georgia, serif">Playfair Display</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="'Space Grotesk', system-ui, sans-serif">Space Grotesk</option>
            <option value="'IBM Plex Mono', monospace">IBM Plex Mono</option>
          </select>
        </div>

        {/* Size + Weight */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-text-muted block mb-1">Size</label>
            <div className="flex gap-2 items-center">
              <input
                type="range"
                min="8"
                max="120"
                value={style.fontSize || 26}
                onChange={(e) => updateStyle({ fontSize: parseInt(e.target.value) })}
                className="flex-1 accent-accent"
              />
              <input
                type="number"
                value={style.fontSize || 26}
                onChange={(e) => updateStyle({ fontSize: parseInt(e.target.value) || 26 })}
                className="w-14 bg-bg-elevated border border-border rounded-xl px-2 py-1 text-xs text-center"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-text-muted block mb-1">Weight</label>
            <select
              value={style.fontWeight || 700}
              onChange={(e) => updateStyle({ fontWeight: parseInt(e.target.value) })}
              className="w-full bg-bg-elevated border border-border rounded-2xl px-3 py-2 text-sm"
            >
              <option value="400">Regular</option>
              <option value="500">Medium</option>
              <option value="600">Semibold</option>
              <option value="700">Bold</option>
              <option value="800">Extra Bold</option>
            </select>
          </div>
        </div>

        {/* Color + Align */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-text-muted block mb-1">Color</label>
            <input
              type="color"
              value={style.color || '#111113'}
              onChange={(e) => updateStyle({ color: e.target.value })}
              className="w-full h-9 p-1 bg-bg-elevated border border-border rounded-2xl cursor-pointer"
            />
          </div>

          <div>
            <label className="text-[10px] text-text-muted block mb-1">Align</label>
            <div className="flex rounded-2xl border border-border overflow-hidden">
              {(['left', 'center', 'right'] as const).map(align => (
                <button
                  key={align}
                  onClick={() => updateStyle({ textAlign: align })}
                  className={`flex-1 py-2 text-sm transition-colors ${style.textAlign === align ? 'bg-bg-elevated' : 'hover:bg-bg-elevated/60'}`}
                >
                  {align === 'left' && 'L'}
                  {align === 'center' && 'C'}
                  {align === 'right' && 'R'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Text Background */}
        <div>
          <label className="text-[10px] text-text-muted block mb-1">Background</label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={style.backgroundColor || '#ffffff'}
              onChange={(e) => updateStyle({ backgroundColor: e.target.value })}
              className="w-12 h-9 p-1 bg-bg-elevated border border-border rounded-2xl cursor-pointer"
            />
            <button 
              onClick={() => updateStyle({ backgroundColor: undefined })}
              className="text-xs px-3 py-1 border border-border rounded-2xl hover:bg-bg-elevated"
            >
              None
            </button>
          </div>
        </div>

        {/* Text Shadow */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[10px] text-text-muted">Text Shadow</label>
            <button 
              onClick={() => updateStyle({ textShadow: style.textShadow ? undefined : '2px 2px 4px rgba(0,0,0,0.3)' })}
              className="text-xs px-2 py-0.5 border border-border rounded-xl"
            >
              {style.textShadow ? 'Remove' : 'Add'}
            </button>
          </div>
          {style.textShadow && (
            <input
              type="text"
              value={style.textShadow}
              onChange={(e) => updateStyle({ textShadow: e.target.value })}
              className="w-full bg-bg-elevated border border-border rounded-2xl px-3 py-1 text-xs"
              placeholder="2px 2px 4px rgba(0,0,0,0.3)"
            />
          )}
        </div>
      </div>
    )
  }

  // === SHAPE PROPERTIES ===
  if (selectedElement.type === 'shape') {
    const shapeEl = selectedElement as ShapeElement

    return (
      <div className="p-5 flex-1 border-t border-border">
        <div className="flex justify-between items-center mb-4">
          <div className="text-xs font-semibold tracking-[1px] text-text-muted">SHAPE</div>
          <button onClick={() => deleteElement(selectedElement.id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
        </div>

        <div>
          <label className="text-[10px] text-text-muted block mb-1.5">Fill Color</label>
          <input
            type="color"
            value={shapeEl.color}
            onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
            className="w-full h-10 p-1 bg-bg-elevated border border-border rounded-2xl cursor-pointer"
          />
        </div>

        <div className="mt-4 text-xs text-text-muted">
          Tip: Drag the corners on the canvas to resize the shape.
        </div>
      </div>
    )
  }

  // === IMAGE PROPERTIES ===
  if (selectedElement.type === 'image') {
    const imgEl = selectedElement as ImageElement

    return (
      <div className="p-5 flex-1 border-t border-border overflow-y-auto space-y-4">
        <div className="flex justify-between items-center">
          <div className="text-xs font-semibold tracking-[1px] text-text-muted">IMAGE</div>
          <button onClick={() => deleteElement(selectedElement.id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
        </div>

        {/* Preview */}
        <div className="border border-border rounded-2xl overflow-hidden bg-[#111113]">
          <img 
            src={imgEl.src} 
            alt="Selected" 
            className="w-full max-h-40"
            style={{ objectFit: imgEl.objectFit || 'cover' }}
          />
        </div>

        {/* Opacity */}
        <div>
          <div className="flex justify-between text-[10px] text-text-muted mb-1.5">
            <span>OPACITY</span>
            <span>{Math.round((imgEl.opacity ?? 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={imgEl.opacity ?? 1}
            onChange={(e) => updateElement(selectedElement.id, { opacity: parseFloat(e.target.value) })}
            className="w-full accent-accent"
          />
        </div>

        {/* Object Fit */}
        <div>
          <label className="text-[10px] text-text-muted block mb-1">FIT</label>
          <select
            value={imgEl.objectFit || 'cover'}
            onChange={(e) => updateElement(selectedElement.id, { objectFit: e.target.value as any })}
            className="w-full bg-bg-elevated border border-border rounded-2xl px-3 py-2 text-sm"
          >
            <option value="cover">Cover (fill & crop)</option>
            <option value="contain">Contain (fit inside)</option>
            <option value="fill">Stretch to fill</option>
          </select>
        </div>

        {/* Actions */}
        <div className="pt-2 space-y-2">
          <button
            onClick={() => {
              const input = document.createElement('input')
              input.type = 'file'
              input.accept = 'image/*'
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onload = (ev) => {
                    updateElement(selectedElement.id, { src: ev.target?.result as string })
                  }
                  reader.readAsDataURL(file)
                }
              }
              input.click()
            }}
            className="w-full h-9 text-xs rounded-2xl border border-border hover:bg-bg-elevated"
          >
            Replace Image
          </button>

          <button
            onClick={() => {
              updateElement(selectedElement.id, { 
                x: 0, 
                y: 0, 
                width: preset?.displayWidth || 500, 
                height: preset?.displayHeight || 500 
              })
            }}
            className="w-full h-9 text-xs rounded-2xl border border-border hover:bg-bg-elevated"
          >
            Fit to Canvas
          </button>
        </div>
      </div>
    )
  }

  // Fallback for other types (including future ai-graphic, section, etc.)
  return (
    <div className="p-5 flex-1 border-t border-border">
      <div className="text-xs text-text-muted">No specific properties yet for this element.</div>
      <button 
        onClick={() => deleteElement((selectedElement as any).id)} 
        className="mt-4 text-xs text-red-400 hover:text-red-300"
      >
        Delete Element
      </button>
    </div>
  )
}
