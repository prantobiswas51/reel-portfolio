import { useEffect, useRef, useState } from 'react'
import type { Skill, Video } from '@portfolio/shared'
import YouTubePlayer from './YouTubePlayer.tsx'

interface FeedProps {
  videos: Video[]
  skills: Skill[]
  picks: number[]
  active: boolean
}

export default function Reels({ videos, skills, picks, active }: FeedProps) {
  const feed = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [muted, setMuted] = useState(true) // browsers only autoplay muted video

  // The slide filling most of the screen is the current one.
  useEffect(() => {
    const root = feed.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.index))
        }),
      { root, threshold: 0.6 },
    )
    root.querySelectorAll('[data-index]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [videos])

  return (
    // Native scroll snapping gives touch swiping.
    <div
      className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain bg-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      ref={feed}
      tabIndex={0}
      aria-label="Skill videos"
    >
      {videos.map((video, i) => (
        <Reel
          key={video.id}
          video={video}
          index={i}
          total={videos.length}
          skillName={skills.find((s) => s.id === video.skillId)?.name ?? ''}
          priority={picks.indexOf(video.skillId) + 1}
          playing={active && i === current}
          near={Math.abs(i - current) <= 1}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />
      ))}
    </div>
  )
}

interface ReelProps {
  video: Video
  index: number
  total: number
  skillName: string
  priority: number
  playing: boolean
  near: boolean
  muted: boolean
  onToggleMute: () => void
}

const pill =
  'absolute rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-[0.8rem] font-normal backdrop-blur-md'

function Reel({ video, index, total, skillName, priority, playing, near, muted, onToggleMute }: ReelProps) {
  const player = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = player.current
    if (!el) return
    if (playing && !paused) {
      el.play().catch(() => {}) // autoplay can be refused; a tap starts it
    } else {
      el.pause()
    }
  }, [playing, paused, near])

  // Swiping away clears a manual pause.
  useEffect(() => {
    if (!playing) setPaused(false)
  }, [playing])

  return (
    // snap-always: one swipe moves one video
    <article className="relative h-full snap-start snap-always overflow-hidden text-white" data-index={index}>
      {video.youtubeId ? (
        <div className="size-full" onClick={() => setPaused((p) => !p)}>
          {/* Only the current reel loads the player, so only one video ever plays. */}
          {playing ? (
            <YouTubePlayer id={video.youtubeId} title={video.title} paused={paused} muted={muted} />
          ) : (
            near && (
              <img className="size-full object-contain" src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" />
            )
          )}
        </div>
      ) : (
        <video
          className="size-full object-cover"
          ref={player}
          // Only the current and neighbouring videos are downloaded.
          src={near ? video.src : undefined}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          onClick={() => setPaused((p) => !p)}
        />
      )}
      {paused && (
        <span className={`${pill} pointer-events-none top-1/2 left-1/2 -translate-1/2`}>Paused</span>
      )}
      <button
        className={`${pill} top-[calc(12px+env(safe-area-inset-top))] right-4 min-h-10`}
        onClick={onToggleMute}
      >
        {muted ? 'Sound off' : 'Sound on'}
      </button>

      <span className={`${pill} top-[calc(16px+env(safe-area-inset-top))] left-4`}>
        {index + 1} / {total}
      </span>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-b from-transparent via-black/50 to-black/85 px-5 pt-20 pb-5">
        <span className="mb-2.5 inline-block rounded-full bg-accent-strong px-3 pt-1 pb-0.5 text-[0.8rem] font-medium">
          {skillName}
          {priority > 0 && ` · Your #${priority}`}
        </span>
        <h2 className="mb-1 text-[1.7rem] leading-tight font-bold tracking-tight uppercase">{video.title}</h2>
        <p className="text-sm leading-normal text-white/80">{video.description}</p>
        {index === 0 && total > 1 && (
          <p className="mt-3 text-center text-xs tracking-[0.3em] text-white/75 uppercase">Swipe up ↑</p>
        )}
      </div>
    </article>
  )
}
