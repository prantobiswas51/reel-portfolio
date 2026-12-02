export type Tab = 'home' | 'reels' | 'skills' | 'contact'

const items: { id: Tab; label: string; path: string }[] = [
  { id: 'home', label: 'Home', path: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5' },
  { id: 'reels', label: 'Reels', path: 'M4 5h16v14H4zM10 9l5 3-5 3z' },
  { id: 'skills', label: 'My Picks', path: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4' },
  { id: 'contact', label: 'Contact', path: 'M3 6h18v12H3zM3 7l9 7 9-7' },
]

interface Props {
  tab: Tab
  onChange: (tab: Tab) => void
}

// Sticky: the last row of the full-height column, so it never scrolls away.
export default function BottomNav({ tab, onChange }: Props) {
  return (
    <nav className="flex shrink-0 border-t border-line bg-[#fbf6f2] px-2 pb-[env(safe-area-inset-bottom)]">
      {items.map((item) => (
        <button
          key={item.id}
          className="group flex flex-1 flex-col items-center gap-0.5 pt-2 pb-1.5 text-[0.75rem] font-normal text-muted transition aria-[current=page]:font-semibold aria-[current=page]:text-accent-strong"
          aria-current={tab === item.id ? 'page' : undefined}
          onClick={() => onChange(item.id)}
        >
          <span className="grid h-8 w-14 place-items-center rounded-full transition group-aria-[current=page]:bg-blush/60">
            <svg
              className="size-5 fill-none stroke-current stroke-[1.8]"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d={item.path} />
            </svg>
          </span>
          {item.label}
        </button>
      ))}
    </nav>
  )
}
