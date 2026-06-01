import { useState, useEffect, useRef } from 'react'
import { 
  Sparkles, Download, Moon, Sun, Image as ImageIcon, 
  Type, Shapes, Layers, Trash2, MoveUp, MoveDown, Eye 
} from 'lucide-react'
import { toast } from 'sonner'
import { useStylizeStore } from './store/stylizeStore'
import { Canvas } from './components/Canvas'
import { AI_MAGIC_PANEL } from './components/AIMagicPanel'
import { PreviewModal } from './components/PreviewModal'
import { PropertiesPanel } from './components/PropertiesPanel'

function App() {
  const [isDark, setIsDark] = useState(true)
  const [activeTab, setActiveTab] = useState<'elements' | 'templates'>('elements')
  const [showPreview, setShowPreview] = useState(false)
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false)
  const historyDropdownRef = useRef<HTMLDivElement>(null)

  const { 
    elements, 
    selectedId, 
    preset,
    addElement, 
    updateElement,
    deleteElement,
    selectElement,
    bringForward,
    sendBackward,
    clearCanvas,
    setPreset,
    setBackground,
    copyImage,
    undo,
    redo,
    jumpToHistory,
    history,
    historyIndex,
    canUndo,
    canRedo,
  } = useStylizeStore()

  // Global keyboard shortcuts (must be after destructuring)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  // Close history dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showHistoryDropdown &&
        historyDropdownRef.current &&
        !historyDropdownRef.current.contains(event.target as Node)
      ) {
        setShowHistoryDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showHistoryDropdown])

  const toggleTheme = () => {
    const next = !isDark
    setIsDark(next)
    document.documentElement.classList.toggle('dark', next)
  }

  const handleAddText = () => {
    addElement({
      type: 'text',
      content: 'New headline here',
      x: 80,
      y: 90,
      width: 320,
      height: 52,
      style: { fontSize: 28, fontWeight: 700, color: '#111113', fontFamily: 'Inter, system-ui, sans-serif' }
    } as any)
    toast.success('Text added to canvas')
  }

  const handleAddShape = () => {
    addElement({
      type: 'shape',
      x: 140,
      y: 160,
      width: 140,
      height: 140,
      color: '#6366f1'
    } as any)
  }

  // === Templates ===
  const loadTemplate = (type: string) => {
    if (!confirm('Load this template? Current content will be replaced.')) return;

    clearCanvas();
    setBackground({ type: 'solid', color: '#ffffff', opacity: 1 });

    if (type === 'minimal-product') {
      setBackground({ type: 'gradient', gradient: 'linear-gradient(145deg, #f8fafc 0%, #e0e7ff 100%)', opacity: 1 });
      addElement({ type: 'text', content: 'Your Product Name', x: 60, y: 60, width: 420, height: 52, style: { fontSize: 36, fontWeight: 700, color: '#111113' } } as any);
      addElement({ type: 'text', content: 'The cleanest way to get things done.', x: 60, y: 120, width: 380, height: 32, style: { fontSize: 16, fontWeight: 400, color: '#52525b' } } as any);
      addElement({ type: 'shape', x: 60, y: 180, width: 420, height: 220, color: '#e0e7ff' } as any);
      addElement({ type: 'text', content: 'Launch on March 2025', x: 60, y: 430, width: 200, height: 24, style: { fontSize: 13, color: '#64748b' } } as any);
      addElement({ type: 'shape', x: 60, y: 470, width: 160, height: 42, color: '#111113' } as any);
      addElement({ type: 'text', content: 'Get early access →', x: 72, y: 480, width: 140, height: 24, style: { fontSize: 13, fontWeight: 600, color: '#ffffff' } } as any);
    }

    if (type === 'bold-announcement') {
      setBackground({ type: 'solid', color: '#0a0a0a', opacity: 1 });
      addElement({ type: 'text', content: 'WE JUST SHIPPED', x: 50, y: 50, width: 300, height: 28, style: { fontSize: 14, fontWeight: 600, color: '#a855f7' } } as any);
      addElement({ type: 'text', content: 'Version 4.0 is here.', x: 50, y: 85, width: 480, height: 56, style: { fontSize: 38, fontWeight: 800, color: '#ffffff' } } as any);
      addElement({ type: 'text', content: 'Faster. Smarter. More beautiful than ever.', x: 50, y: 150, width: 420, height: 28, style: { fontSize: 15, color: '#a1a1aa' } } as any);
      addElement({ type: 'shape', x: 50, y: 200, width: 480, height: 240, color: '#27272a' } as any);
    }

    if (type === 'quote-hero') {
      setBackground({ type: 'solid', color: '#111113', opacity: 1 });
      addElement({ type: 'shape', x: 0, y: 0, width: preset.displayWidth, height: 220, color: '#18181b' } as any);
      addElement({ type: 'text', content: '"Design is the silent ambassador of your brand."', x: 50, y: 260, width: 440, height: 80, style: { fontSize: 22, fontWeight: 600, color: '#ffffff' } } as any);
      addElement({ type: 'text', content: '— Paul Rand', x: 50, y: 350, width: 200, height: 24, style: { fontSize: 14, color: '#71717a' } } as any);
    }

    if (type === 'stats-dashboard') {
      addElement({ type: 'text', content: 'This month at a glance', x: 50, y: 40, width: 280, height: 24, style: { fontSize: 13, color: '#64748b' } } as any);
      addElement({ type: 'text', content: 'Performance', x: 50, y: 70, width: 280, height: 36, style: { fontSize: 28, fontWeight: 700 } } as any);
      addElement({ type: 'shape', x: 50, y: 130, width: 140, height: 90, color: '#f1f5f9' } as any);
      addElement({ type: 'shape', x: 210, y: 130, width: 140, height: 90, color: '#f1f5f9' } as any);
      addElement({ type: 'shape', x: 370, y: 130, width: 140, height: 90, color: '#f1f5f9' } as any);
      addElement({ type: 'text', content: '142k', x: 60, y: 145, width: 120, height: 36, style: { fontSize: 24, fontWeight: 700 } } as any);
      addElement({ type: 'text', content: '89', x: 220, y: 145, width: 120, height: 36, style: { fontSize: 24, fontWeight: 700 } } as any);
      addElement({ type: 'text', content: '91', x: 380, y: 145, width: 120, height: 36, style: { fontSize: 24, fontWeight: 700 } } as any);
    }

    toast.success(`Loaded ${type} template`);
  }

  return (
    <div className="flex flex-col h-screen bg-bg-base text-text-primary overflow-hidden">
      {/* Premium Header */}
      <header className="h-16 border-b border-border bg-bg-base flex items-center px-6 flex-shrink-0 z-50">
        <div className="flex items-center justify-between w-full max-w-[1700px] mx-auto">
          {/* Logo */}
          <div className="flex items-center gap-x-3">
            <div className="w-9 h-9 rounded-2xl premium-gradient flex items-center justify-center shadow-inner">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <div className="flex items-baseline gap-x-2">
              <span className="text-3xl font-semibold tracking-[-1.5px] bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                Stylize
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-bg-panel text-text-muted border border-border">PRO</span>
            </div>
          </div>

          {/* Center Controls */}
          <div className="flex items-center gap-x-3">
            {/* Preset Switcher - more prominent */}
            <div className="flex items-center bg-bg-panel border border-border rounded-2xl p-1 text-sm">
              {(['instagram', 'youtube', 'twitter', 'slide'] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setPreset(p)}
                  className={`px-4 py-1.5 rounded-[14px] text-xs font-semibold transition-all ${
                    preset.id === p 
                      ? 'bg-white text-zinc-950 shadow' 
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {p === 'instagram' && 'Instagram'}
                  {p === 'youtube' && 'YouTube'}
                  {p === 'twitter' && 'X / Twitter'}
                  {p === 'slide' && 'Slide 16:9'}
                </button>
              ))}
            </div>

            <div className="font-mono text-xs px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-400">
              {preset.width} × {preset.height}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-x-2.5">
            {/* Preview / Staging Button - KEY FEATURE */}
            <button
              onClick={() => setShowPreview(true)}
              className="flex items-center gap-x-2 px-4 h-9 rounded-2xl border border-violet-700/70 hover:bg-violet-950/40 text-violet-300 hover:text-violet-200 font-medium text-sm transition-all active:scale-[0.985]"
            >
              <Eye size={17} />
              <span>Preview &amp; Stage</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-9 h-9 flex items-center justify-center rounded-2xl hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              onClick={() => copyImage()}
              className="px-4 h-9 rounded-2xl border border-zinc-700 hover:bg-zinc-900 text-sm font-medium flex items-center gap-x-2 transition-all"
            >
              Copy Image
            </button>

            <button
              onClick={() => toast.info('Full export options in Preview modal')}
              className="flex items-center gap-x-2 px-5 h-9 rounded-2xl bg-white text-zinc-950 hover:bg-zinc-100 font-semibold text-sm active:scale-[0.985] transition-all"
            >
              <Download size={16} className="mr-1" />
              Export
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT SIDEBAR - Rich & Useful */}
        <div className="w-72 bg-bg-panel border-r border-border flex flex-col flex-shrink-0">
          <div className="flex border-b border-zinc-800">
            <button
              onClick={() => setActiveTab('elements')}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'elements' ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
            >
              Elements
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'templates' ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
            >
              Templates
            </button>
          </div>

          {activeTab === 'elements' && (
            <div className="p-4 border-b border-zinc-800">
              <div className="text-[10px] font-semibold tracking-[1px] text-zinc-500 mb-2.5 px-1">ADD TO CANVAS</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={handleAddText} className="group flex flex-col items-center justify-center gap-y-1.5 h-[68px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-indigo-500/40 rounded-2xl transition-all active:scale-[0.985]">
                  <Type className="text-indigo-400 group-hover:scale-110 transition-transform" size={19} />
                  <span className="text-xs font-medium">Text Box</span>
                </button>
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
                          const src = ev.target?.result as string
                          addElement({
                            type: 'image',
                            src,
                            x: 80,
                            y: 80,
                            width: 240,
                            height: 180,
                            opacity: 1,
                            objectFit: 'cover'
                          } as any)
                          // The newest element will be auto-selected via store logic if we want, 
                          // but for now user can click it in layers
                          toast.success('Image added as layer')
                        }
                        reader.readAsDataURL(file)
                      }
                    }
                    input.click()
                  }}
                  className="group flex flex-col items-center justify-center gap-y-1.5 h-[68px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/40 rounded-2xl transition-all active:scale-[0.985]"
                >
                  <ImageIcon className="text-emerald-400 group-hover:scale-110 transition-transform" size={19} />
                  <span className="text-xs font-medium">Image</span>
                </button>
                <button onClick={handleAddShape} className="group flex flex-col items-center justify-center gap-y-1.5 h-[68px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-amber-500/40 rounded-2xl transition-all active:scale-[0.985]">
                  <Shapes className="text-amber-400 group-hover:scale-110 transition-transform" size={19} />
                  <span className="text-xs font-medium">Shape</span>
                </button>
                <button onClick={() => toast('AI generation coming in next iteration')} className="group flex flex-col items-center justify-center gap-y-1.5 h-[68px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-violet-500/40 rounded-2xl transition-all active:scale-[0.985]">
                  <Sparkles className="text-violet-400 group-hover:scale-110 transition-transform" size={19} />
                  <span className="text-xs font-medium">AI Graphic</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="p-4 border-b border-zinc-800 text-sm">
              <div className="text-[10px] font-semibold tracking-[1px] text-zinc-500 mb-2.5 px-1">START WITH A TEMPLATE</div>
              <div className="space-y-1.5">
                <button 
                  onClick={() => loadTemplate('minimal-product')}
                  className="w-full text-left px-3 py-2.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-violet-600 text-sm transition-colors"
                >
                  Minimal Product Launch
                </button>
                <button 
                  onClick={() => loadTemplate('bold-announcement')}
                  className="w-full text-left px-3 py-2.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-violet-600 text-sm transition-colors"
                >
                  Bold Announcement
                </button>
                <button 
                  onClick={() => loadTemplate('quote-hero')}
                  className="w-full text-left px-3 py-2.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-violet-600 text-sm transition-colors"
                >
                  Quote + Hero Image
                </button>
                <button 
                  onClick={() => loadTemplate('stats-dashboard')}
                  className="w-full text-left px-3 py-2.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-violet-600 text-sm transition-colors"
                >
                  Stats Dashboard
                </button>
              </div>
              <p className="text-[10px] text-zinc-500 mt-3 px-1">Templates will replace current content.</p>
            </div>
          )}

          {/* Layers Panel */}
          <div className="flex-1 flex flex-col min-h-0 p-4">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <div className="flex items-center gap-x-2 text-xs font-semibold tracking-widest text-zinc-500">
                <Layers size={14} /> LAYERS <span className="text-zinc-600">({elements.length})</span>
              </div>
              {elements.length > 0 && (
                <button onClick={() => clearCanvas()} className="text-red-400 hover:text-red-300 p-1" title="Clear canvas">
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-auto space-y-1 pr-1 text-sm custom-scrollbar">
              {/* Always show Canvas as first "layer" so user can re-select background */}
              <div
                onClick={() => selectElement(null)}
                className={`layer-item flex items-center gap-x-2 px-2.5 py-2 border text-xs rounded-2xl cursor-pointer ${!selectedId ? 'selected border-violet-600 bg-zinc-900/50' : 'border-transparent hover:border-zinc-700'}`}
              >
                <div className="flex-1 font-medium flex items-center gap-x-2">
                  <span>Canvas Background</span>
                </div>
              </div>

              {elements.length === 0 ? (
                <div className="text-xs text-center text-zinc-500 py-6 border border-dashed border-zinc-800 rounded-2xl mt-1">
                  No elements yet
                </div>
              ) : (
                [...elements].reverse().map((el) => (
                  <div
                    key={el.id}
                    onClick={() => selectElement(el.id)}
                    className={`layer-item flex items-center gap-x-2 px-2.5 py-2 border text-xs rounded-2xl cursor-pointer ${selectedId === el.id ? 'selected border-violet-600 bg-zinc-900/50' : 'border-transparent hover:border-zinc-700'}`}
                  >
                    <div className="flex-1 min-w-0 truncate font-medium flex items-center gap-x-1.5">
                      {el.type === 'text' && 'Text'}
                      {el.type === 'shape' && 'Shape'}
                      {el.type === 'image' && 'Image'}
                      <span className="text-zinc-500 ml-1 font-mono text-[10px]">#{el.id.slice(-4)}</span>
                    </div>

                    {/* Visibility toggle */}
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        updateElement(el.id, { visible: el.visible === false ? true : false }); 
                      }} 
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400"
                      title={el.visible === false ? "Show layer" : "Hide layer"}
                    >
                      {el.visible === false ? '👁️‍🗨️' : '👁️'}
                    </button>

                    {/* Because the list is reversed for display (top = highest z), 
                        the "up" arrow in the UI should bring the layer forward in the stack */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); bringForward(el.id) }} 
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400" 
                      title="Bring Forward"
                    >
                      <MoveUp size={12} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); sendBackward(el.id) }} 
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400" 
                      title="Send Backward"
                    >
                      <MoveDown size={12} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); deleteElement(el.id) }} className="p-1 text-red-400 hover:bg-red-950 rounded"><Trash2 size={12} /></button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* CENTER CANVAS AREA - Much more prominent */}
        <div className="flex-1 flex flex-col bg-bg-canvas overflow-hidden">
          <div className="h-11 px-6 border-b border-border flex items-center justify-between bg-bg-base flex-shrink-0">
            <div className="flex items-center gap-x-4 text-sm">
              <span className="font-medium">{preset.name}</span>
              <span className="text-zinc-500 text-xs">•</span>
              <span className="text-xs text-zinc-400">Drag to move • Double-click text to edit • Click empty area to deselect</span>
            </div>

            <button 
              onClick={() => setShowPreview(true)}
              className="flex items-center gap-x-2 text-xs px-3 py-1.5 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-300 border border-violet-700/30 transition-all"
            >
              <Eye size={14} /> Preview
            </button>

            {/* Undo / Redo */}
            <div className="flex items-center bg-bg-panel border border-border rounded-2xl overflow-hidden">
              <button 
                onClick={() => { undo(); setShowHistoryDropdown(false); }} 
                disabled={!canUndo}
                className="px-3 py-1.5 text-xs hover:bg-bg-elevated disabled:opacity-40 disabled:cursor-not-allowed border-r border-border"
                title="Undo (Ctrl+Z)"
              >
                Undo
              </button>
              <button 
                onClick={() => { redo(); setShowHistoryDropdown(false); }} 
                disabled={!canRedo}
                className="px-3 py-1.5 text-xs hover:bg-bg-elevated disabled:opacity-40 disabled:cursor-not-allowed"
                title="Redo (Ctrl+Shift+Z)"
              >
                Redo
              </button>
            </div>

            {/* History Dropdown - moved outside the overflow-hidden group */}
            <div className="relative" ref={historyDropdownRef}>
              <button 
                onClick={() => setShowHistoryDropdown(!showHistoryDropdown)}
                className="px-3 py-1.5 text-xs hover:bg-bg-elevated flex items-center gap-x-1 bg-bg-panel border border-border rounded-2xl"
                title="View History"
              >
                History <span className="text-[10px]">▼</span>
              </button>

              {showHistoryDropdown && (
                <div className="absolute right-0 mt-1 w-72 bg-bg-panel border border-border rounded-2xl shadow-2xl z-[100] max-h-[340px] overflow-auto py-1 text-sm">
                  {history.length === 0 && (
                    <div className="px-3 py-2 text-xs text-text-muted">No history yet</div>
                  )}
                  {[...history].reverse().map((entry, reversedIndex) => {
                    const actualIndex = history.length - 1 - reversedIndex
                    const isCurrent = actualIndex === historyIndex
                    return (
                      <button
                        key={actualIndex}
                        onClick={() => {
                          jumpToHistory(actualIndex)
                          setShowHistoryDropdown(false)
                        }}
                        className={`w-full text-left px-3 py-1.5 hover:bg-bg-elevated text-xs truncate ${isCurrent ? 'bg-bg-elevated font-medium text-accent' : ''}`}
                      >
                        {entry.label}
                        {isCurrent && ' ← current'}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Canvas Viewport - Big and beautiful */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-6 bg-[#050505]">
            <div className="relative">
              <Canvas />
            </div>
          </div>

          <div className="h-9 px-5 border-t border-border flex items-center text-[10px] text-text-muted bg-bg-base">
            Tip: Use the <span className="text-violet-400 mx-1">Preview &amp; Stage</span> button to see exactly how your final graphic will look when exported.
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="w-80 bg-bg-panel border-l border-border flex flex-col flex-shrink-0">
          <AI_MAGIC_PANEL />

          <PropertiesPanel />
        </div>
      </div>

      {/* Preview / Staging Modal */}
      <PreviewModal 
        isOpen={showPreview} 
        onClose={() => setShowPreview(false)} 
      />
    </div>
  )
}

export default App
