import { X, Download } from 'lucide-react'
import { useStylizeStore } from '../store/stylizeStore'
import { useEffect } from 'react'
import { ArtboardContent } from './ArtboardContent'

interface PreviewModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PreviewModal({ isOpen, onClose }: PreviewModalProps) {
  const { elements, preset, background, exportPNG, exportJPG, copyImage } = useStylizeStore()

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      window.addEventListener('keydown', handleEsc)
      return () => window.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const previewScale = Math.min(820 / preset.displayWidth, 1.35)

  const handleExport = async (format: 'png' | 'jpg') => {
    if (format === 'png') await exportPNG()
    else await exportJPG()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-[1100px] rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
          <div>
            <div className="font-semibold">Export Preview</div>
            <div className="text-xs text-zinc-500">
              Matches the canvas • exports at {preset.width} × {preset.height}
            </div>
          </div>

          <div className="flex items-center gap-x-3">
            <button
              onClick={() => handleExport('png')}
              className="flex items-center gap-x-2 px-4 h-9 rounded-2xl bg-white text-zinc-900 hover:bg-zinc-100 font-semibold text-sm active:scale-[0.985]"
            >
              <Download size={16} /> Export PNG
            </button>
            <button
              onClick={() => handleExport('jpg')}
              className="flex items-center gap-x-2 px-4 h-9 rounded-2xl border border-zinc-700 hover:bg-zinc-900 text-sm font-medium"
            >
              Export JPG
            </button>
            <button
              onClick={async () => {
                await copyImage()
                onClose()
              }}
              className="flex items-center gap-x-2 px-4 h-9 rounded-2xl border border-violet-700 hover:bg-violet-950/40 text-violet-300 text-sm font-medium"
            >
              Copy Image
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-2xl hover:bg-zinc-800 border border-zinc-700"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-8 flex items-center justify-center bg-[#0a0a0a] min-h-[520px] overflow-auto">
          <div
            style={{
              width: preset.displayWidth * previewScale,
              height: preset.displayHeight * previewScale,
            }}
          >
            <div
              className="artboard overflow-hidden shadow-2xl"
              style={{
                width: preset.displayWidth,
                height: preset.displayHeight,
                transform: `scale(${previewScale})`,
                transformOrigin: 'top left',
              }}
            >
              <ArtboardContent elements={elements} background={background} />
            </div>
          </div>
        </div>

        <div className="px-6 py-3 text-center text-xs text-zinc-500 border-t border-zinc-800 bg-zinc-950">
          Preview uses the same layout as the canvas; export captures that artboard at full resolution.
        </div>
      </div>
    </div>
  )
}
