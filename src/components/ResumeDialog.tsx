import { useEffect, useRef, useState } from 'react'

type Props = {
  open: boolean
  title: string
  body: string
  primaryLabel: string
  onPrimary: () => void
  destructiveLabel: string
  confirmText: string
  onDestructive: () => void
  onClose: () => void
}

export default function ResumeDialog({ open, title, body, primaryLabel, onPrimary, destructiveLabel, confirmText, onDestructive, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!open) return
    setConfirming(false)
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('button')?.focus(), 0)
    return () => { clearTimeout(t); prev?.focus?.() }
  }, [open])

  if (!open) return null

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); if (confirming) setConfirming(false); else onClose() }
    if (e.key === 'Tab' && ref.current) {
      const f = [...ref.current.querySelectorAll<HTMLElement>('button')]
      const i = f.indexOf(document.activeElement as HTMLElement)
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() }
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="dlg-title" onKeyDown={onKey} className="fade-up w-full max-w-md rounded-[2rem] border-[1.5px] border-ink bg-cream p-7">
        <h2 id="dlg-title" className="display text-4xl">{confirming ? 'Are you sure?' : title}</h2>
        <p className="mt-3 text-base">{confirming ? confirmText : body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {confirming ? (
            <>
              <button onClick={onDestructive} className="min-h-12 rounded-full bg-orange px-6 font-semibold text-ink ring-[1.5px] ring-ink hover:bg-ink hover:text-cream">Yes, {destructiveLabel.toLowerCase()}</button>
              <button onClick={() => setConfirming(false)} className="min-h-12 rounded-full px-6 font-semibold ring-[1.5px] ring-ink hover:bg-blush">Keep my progress</button>
            </>
          ) : (
            <>
              <button onClick={onPrimary} className="min-h-12 rounded-full bg-ink px-6 font-semibold text-cream hover:bg-orange hover:text-ink">{primaryLabel}</button>
              <button onClick={() => setConfirming(true)} className="min-h-12 rounded-full px-6 font-semibold ring-[1.5px] ring-ink hover:bg-blush">{destructiveLabel}</button>
              <button onClick={onClose} className="min-h-12 rounded-full px-4 text-sm font-medium underline-offset-4 hover:underline">Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
