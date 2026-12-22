// Takes the video id out of a YouTube link (Shorts, watch, youtu.be or embed).
// Only the id is stored, so a pasted link can never put another site in the page.
export function youtubeId(link: string): string | null {
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www|m)\./, '')
  const [first, second] = url.pathname.split('/').filter(Boolean)
  let id: string | null | undefined
  if (host === 'youtu.be') id = first
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (first === 'watch') id = url.searchParams.get('v')
    else if (first === 'shorts' || first === 'embed') id = second
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}
