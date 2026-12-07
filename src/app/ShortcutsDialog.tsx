import { Keyboard } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

const GROUPS = [
  {
    title: 'Global navigation',
    items: [
      { keys: ['Ctrl', 'K'], desc: 'Open command palette search' },
      { keys: ['/'], desc: 'Quick jump search' },
      { keys: ['?'], desc: 'Toggle keyboard shortcuts' },
    ],
  },
  {
    title: 'Go-to chords (press g then key)',
    items: [
      { keys: ['g', 'h'], desc: 'Home PCB & Mission Control' },
      { keys: ['g', 'r'], desc: 'Career Roadmaps (27)' },
      { keys: ['g', 'a'], desc: 'Algorithm Atlas (77)' },
      { keys: ['g', 'l'], desc: 'Hardware ALU / Cache / Pipeline Lab' },
      { keys: ['g', 'n'], desc: 'Personal Notes & Bookmarks Vault' },
      { keys: ['g', 'p'], desc: 'Proof-of-Work Portfolio' },
      { keys: ['g', 'd'], desc: 'Timed Mock Drills' },
    ],
  },
  {
    title: 'Algorithm player',
    items: [
      { keys: ['Space'], desc: 'Play / pause animation' },
      { keys: ['←', '→'], desc: 'Step backward / forward' },
      { keys: ['Home', 'End'], desc: 'Jump to first / last frame' },
    ],
  },
]

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px] border-copper/40 p-0">
        <div className="border-b border-line bg-mask-sunken/70 px-5 py-4">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
            <Keyboard className="size-3.5" aria-hidden /> Power-user keymap
          </p>
          <DialogTitle className="mt-1 font-display text-2xl font-[740] [font-stretch:84%]">Keyboard shortcuts</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-silk-dim">
            Navigate the entire Tracewise atlas without lifting your hands from the keyboard.
          </DialogDescription>
        </div>

        <div className="space-y-4 p-5">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">{g.title}</p>
              <ul className="mt-2 divide-y divide-line border-y border-line text-[13.5px]">
                {g.items.map((item) => (
                  <li key={item.desc} className="flex items-center justify-between gap-3 py-1.5">
                    <span className="text-silk">{item.desc}</span>
                    <span className="flex items-center gap-1 font-mono text-[11.5px]">
                      {item.keys.map((k, idx) => (
                        <kbd
                          key={idx}
                          className="rounded-[3px] border border-line-strong bg-mask-sunken px-1.5 py-0.5 text-copper-bright"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
