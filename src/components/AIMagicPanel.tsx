import { Sparkles } from 'lucide-react'
import { toast } from 'sonner'

export function AI_MAGIC_PANEL() {
  return (
    <div className="p-5 border-b border-border">
      <div className="flex items-center gap-x-2 mb-3">
        <div className="premium-gradient w-7 h-7 rounded-2xl flex items-center justify-center flex-shrink-0">
          <Sparkles className="text-white w-4 h-4" />
        </div>
        <div>
          <div className="font-semibold tracking-tight">AI Magic</div>
          <div className="text-[10px] text-zinc-400 -mt-0.5">Text → Beautiful graphics</div>
        </div>
      </div>

      <textarea
        className="w-full resize-y min-h-[78px] bg-bg-elevated border border-border focus:border-accent rounded-2xl p-3 text-sm placeholder:text-text-muted focus:outline-none mb-3"
        placeholder="Virtual trading platform announcement with money, charts and a futuristic feel..."
      />

      <div className="mb-3">
        <div className="text-[10px] font-medium text-zinc-400 mb-1.5 px-0.5">STYLE PRESETS</div>
        <div className="grid grid-cols-4 gap-1.5">
          {['Minimal', 'Corporate', 'Cyberpunk', 'Ghibli', 'Dark', 'Neon', 'Vintage', 'Elegant'].map(s => (
            <button 
              key={s}
              onClick={() => toast.info(`${s} style selected — AI coming soon`)}
              className="style-chip text-[10px] py-1.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 hover:border-violet-600/60 transition-all active:scale-[0.985]"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <button 
        onClick={() => toast.success('Full AI generation coming in the next build')}
        className="magic-button w-full h-10 rounded-2xl flex items-center justify-center text-white font-semibold text-sm active:scale-[0.985]"
      >
        <span className="flex items-center gap-x-2">
          <Sparkles size={15} /> GENERATE WITH AI
        </span>
      </button>
      <div className="text-center text-[10px] text-zinc-500 mt-1.5">Powered by Grok Imagine (simulated)</div>
    </div>
  )
}
