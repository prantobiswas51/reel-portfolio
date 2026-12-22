import { useEffect, useRef, useState } from 'react'

interface Props {
  id: string
  title: string
  paused: boolean
  muted: boolean
}

const ORIGIN = 'https://www.youtube-nocookie.com'

// The iframe ignores touches, so swipes and taps reach the reel underneath.
// Pause and sound are controlled by messages to the player instead.
export default function YouTubePlayer({ id, title, paused, muted }: Props) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)

  const send = (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), ORIGIN)

  // The player only takes commands after it has answered once.
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin === ORIGIN && e.source === frame.current?.contentWindow) setReady(true)
    }
    window.addEventListener('message', listen)
    return () => window.removeEventListener('message', listen)
  }, [])

  useEffect(() => {
    if (!ready) return
    send({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] })
    send({ event: 'command', func: paused ? 'pauseVideo' : 'playVideo', args: [] })
  }, [ready, muted, paused])

  return (
    <iframe
      ref={frame}
      className="pointer-events-none size-full"
      // Starts muted, because browsers block autoplay with sound.
      src={`${ORIGIN}/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0&enablejsapi=1`}
      title={title}
      allow="autoplay; encrypted-media"
      referrerPolicy="strict-origin-when-cross-origin"
      tabIndex={-1}
      onLoad={() => send({ event: 'listening', id })}
    />
  )
}
