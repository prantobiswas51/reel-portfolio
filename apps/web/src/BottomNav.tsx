export type Tab = 'home' | 'reels' | 'skills' | 'contact'

export const navItems: { id: Tab; label: string; path: string }[] = [
  { id: 'home', label: 'Home', path: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5' },
  { id: 'reels', label: 'Reels', path: 'M4 5h16v14H4zM10 9l5 3-5 3z' },
  { id: 'contact', label: 'Contact', path: 'M3 6h18v12H3zM3 7l9 7 9-7' },
  { id: 'skills', label: 'Edit picks', path: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4' },
]

export function Icon({ path, className = 'size-6' }: { path: string; className?: string }) {
  return (
    <svg
      className={`${className} fill-none stroke-current stroke-[1.8]`}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  )
}

interface Props {
  tab: Tab
  onChange: (tab: Tab) => void
}

// Phone navbar, icons only. Sticky: the last row of the full-height column.
export default function BottomNav({ tab, onChange }: Props) {
  return (
    <nav className="flex shrink-0 border-t border-line bg-[#fbf6f2] px-2 pb-[env(safe-area-inset-bottom)]">
      {navItems.map((item) => (
        <button
          key={item.id}
          className="group flex flex-1 items-center justify-center py-2 text-muted transition aria-[current=page]:text-accent-strong"
          aria-label={item.label}
          aria-current={tab === item.id ? 'page' : undefined}
          onClick={() => onChange(item.id)}
        >
          <span className="grid h-10 w-16 place-items-center rounded-full transition group-aria-[current=page]:bg-blush/60">
            <Icon path={item.path} />
          </span>
        </button>
      ))}
    </nav>
  )
}
