import { Icon, navItems, type Tab } from './BottomNav.tsx'
import { profile } from './homeContent.ts'

interface Props {
  tab: Tab
  onChange: (tab: Tab) => void
}

// Large screens: the reels are always visible on the right, so no Reels button here.
export default function SideNav({ tab, onChange }: Props) {
  return (
    <nav className="flex w-56 shrink-0 flex-col gap-1 rounded-3xl border border-line bg-card p-4 shadow-sm shadow-accent/5">
      <p className="px-3 pt-2 pb-6 text-xl leading-tight font-bold tracking-tight uppercase">{profile.name}</p>
      {navItems
        .filter((item) => item.id !== 'reels')
        .map((item) => (
          <button
            key={item.id}
            className="flex items-center gap-3 rounded-2xl px-3 py-3 text-left text-muted transition hover:bg-blush/30 aria-[current=page]:bg-blush/60 aria-[current=page]:font-semibold aria-[current=page]:text-accent-strong"
            aria-current={tab === item.id ? 'page' : undefined}
            onClick={() => onChange(item.id)}
          >
            <Icon path={item.path} />
            {item.label}
          </button>
        ))}
    </nav>
  )
}
