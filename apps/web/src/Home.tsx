import type { ReactNode } from 'react'
import { facts, iotPhotos, links, profile, reviews, services, youtubeVideos } from './homeContent.ts'

interface Props {
  onSeeWork: () => void
}

function Heading({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <div className="mb-5 text-center">
      <h2 className="text-[1.9rem] leading-none font-bold tracking-tight uppercase">{children}</h2>
      {note && <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{note}</p>}
    </div>
  )
}

const card = 'rounded-2xl border border-line bg-card shadow-sm shadow-accent/5 backdrop-blur-sm'
const quoteLink = `mailto:${profile.email}`

export default function Home({ onSeeWork }: Props) {
  return (
    <div className="px-5 pt-[calc(28px+env(safe-area-inset-top))] pb-10">
      {/* Hero */}
      <section className="animate-rise text-center">
        <img
          className="mx-auto size-40 animate-[float_6s_ease-in-out_infinite] rounded-full border-4 border-blush bg-white object-cover shadow-lg shadow-accent/15"
          src={profile.photo}
          alt={profile.name}
        />
        <p className="mt-6 text-lg font-normal tracking-[0.25em] text-muted uppercase">Hello, I am</p>
        <h1 className="mt-1 text-[2.9rem] leading-[0.95] font-bold tracking-tight uppercase">{profile.name}</h1>
        <p className="mt-3 text-lg font-normal text-accent-strong">{profile.title}</p>
        <p className="mt-3 leading-relaxed text-muted">{profile.intro}</p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {links.map((link) => (
            <a
              key={link.label}
              className="rounded-full border border-blush bg-card px-4 py-1.5 text-sm font-normal transition active:scale-95"
              href={link.href}
              target="_blank"
              rel="noreferrer"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            className="rounded-full bg-accent-strong px-6 py-3 font-medium text-white shadow-lg shadow-accent/30 transition active:scale-95"
            href={quoteLink}
          >
            Hire me now
          </a>
          <button
            className="rounded-full bg-ink px-6 py-3 font-medium text-white shadow-lg shadow-black/10 transition active:scale-95"
            onClick={onSeeWork}
          >
            Check my work
          </button>
        </div>
      </section>

      {/* Facts */}
      <section className="mt-14 grid gap-3">
        {facts.map((fact) => (
          <div key={fact.title} className={`${card} p-4`}>
            <h3 className="text-xl font-semibold">{fact.title}</h3>
            <p className="mt-1 leading-relaxed text-muted">{fact.text}</p>
          </div>
        ))}
      </section>

      {/* Services */}
      <section className="mt-14">
        <Heading note="Check out my skills and get your quote">My skills</Heading>
        <div className="grid gap-4">
          {services.map((service) => (
            <article key={service.title} className={`${card} flex flex-col overflow-hidden`}>
              <img
                className="aspect-video w-full object-cover"
                src={service.image}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <div className="p-4">
                <h3 className="text-xl font-semibold">{service.title}</h3>
                <p className="mt-1 leading-relaxed text-muted">{service.text}</p>
              </div>
              <a
                className="mt-auto border-t border-line py-3 text-center font-medium text-accent-strong"
                href={quoteLink}
              >
                Get a quote now →
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* IoT projects */}
      <section className="mt-14">
        <Heading note="ESP32, Arduino, electronics, PCB and automation projects">IoT &amp; embedded projects</Heading>
        <div className="grid grid-cols-2 gap-3">
          {iotPhotos.map((photo) => (
            <img
              key={photo.src}
              className="aspect-square w-full rounded-2xl border border-line object-cover"
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </section>

      {/* Videos */}
      <section className="mt-14">
        <Heading>On YouTube</Heading>
        <div className="grid gap-4">
          {youtubeVideos.map((video) => (
            <div key={video.id} className={`${card} overflow-hidden`}>
              <iframe
                className="aspect-video w-full"
                src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                title={video.title}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <div className="p-4">
                <h3 className="text-lg font-semibold">{video.title}</h3>
                <p className="text-sm text-muted">{video.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="mt-14">
        <Heading note="Please visit my Fiverr profile to verify the reviews">Reviews</Heading>
        <div className="columns-2 gap-3">
          {reviews.map((src, i) => (
            <img
              key={src}
              className="mb-3 w-full break-inside-avoid rounded-2xl border border-line"
              src={src}
              alt={`Client review ${i + 1}`}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </section>
    </div>
  )
}
