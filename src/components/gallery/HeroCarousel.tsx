import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronRight } from 'lucide-react'

interface Slide {
  src: string
  loc: string
  time: string
}

const SLIDES: Slide[] = [
  { src: '/images/hero/marina-golden.jpg', loc: 'Dubai Marina', time: 'Golden hour' },
  { src: '/images/hero/downtown-blue-hour.jpg', loc: 'Downtown Dubai', time: 'Blue hour' },
  { src: '/images/hero/burj-fountain-sunset.jpg', loc: 'Burj Khalifa Lake', time: 'Sunset' },
  { src: '/images/hero/marina-night.jpg', loc: 'Dubai Marina', time: 'After dark' },
  { src: '/images/hero/downtown-aerial.jpg', loc: 'Downtown Dubai', time: 'Aerial view' },
]

const SLIDE_DURATION = 5800

export function HeroCarousel() {
  const [active, setActive] = useState(0)
  const [running, setRunning] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const goTo = useCallback((i: number) => {
    setActive(i)
    setRunning(false)
    requestAnimationFrame(() => setRunning(true))
  }, [])

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => goTo((active + 1) % SLIDES.length), SLIDE_DURATION)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [active, goTo])

  useEffect(() => {
    setRunning(true)
  }, [])

  const handleMouseMove = (e: React.MouseEvent) => {
    const el = heroRef.current
    const layer = parallaxRef.current
    if (!el || !layer) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    layer.style.transform = `translate(${x * -14}px, ${y * -10}px)`
  }

  const handleMouseLeave = () => {
    if (parallaxRef.current) parallaxRef.current.style.transform = 'translate(0, 0)'
  }

  const slide = SLIDES[active]

  return (
    <>
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-[92vh] min-h-[620px] overflow-hidden"
    >
      <div ref={parallaxRef} className="absolute -inset-[3%] transition-transform duration-200 ease-out">
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-[1800ms] ease-in-out"
            style={{
              backgroundImage: `url(${s.src})`,
              opacity: i === active ? 1 : 0,
              zIndex: i === active ? 1 : 0,
              animation: i === active ? 'heroKenBurns 26s ease-in-out infinite' : 'none',
            }}
          />
        ))}
      </div>

      {/* film grain */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] opacity-5 mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      <div className="pointer-events-none absolute inset-0 z-[2] shadow-[inset_0_0_220px_60px_rgba(0,0,0,0.55)]" />
      <div
        className="absolute inset-0 z-[3]"
        style={{
          background:
            'linear-gradient(180deg, rgba(11,12,16,0.6) 0%, rgba(11,12,16,0.22) 32%, rgba(11,12,16,0.7) 80%, #0b0c10 100%), linear-gradient(90deg, rgba(11,12,16,0.55) 0%, rgba(11,12,16,0) 58%)',
        }}
      />

      <div className="relative z-[4] mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
        <div
          className="mb-[18px] inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-400/35 bg-teal-400/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300"
          style={{ animation: 'heroRiseIn 0.7s 0.1s ease forwards', opacity: 0 }}
        >
          ✦ Skyline residences, reimagined
        </div>
        <h1
          className="mb-3.5 max-w-xl text-[2.3rem] font-semibold leading-[1.07] tracking-tight text-white sm:text-5xl"
          style={{ animation: 'heroRiseIn 0.8s 0.22s ease forwards', opacity: 0 }}
        >
          Step inside every home before you book a viewing.
        </h1>
        <p
          className="mb-6 max-w-lg text-base leading-relaxed text-white/70"
          style={{ animation: 'heroRiseIn 0.8s 0.34s ease forwards', opacity: 0 }}
        >
          Rotate, zoom and walk through fully interactive 3D apartments. Explore every room, check real dimensions,
          and discover the finishes up close — all from your browser.
        </p>
        <div
          className="flex flex-wrap gap-3"
          style={{ animation: 'heroRiseIn 0.8s 0.46s ease forwards', opacity: 0 }}
        >
          <a
            href="#listings"
            className="rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#0b0c10] transition-opacity hover:opacity-90"
          >
            Browse homes
          </a>
          <button className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/8 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md">
            Watch a 3D tour <ChevronRight size={15} />
          </button>
        </div>
        <div
          className="mt-9 flex gap-7"
          style={{ animation: 'heroRiseIn 0.8s 0.58s ease forwards', opacity: 0 }}
        >
          {[
            ['120+', 'homes listed'],
            ['4.9★', 'avg. rating'],
            ['24', 'districts'],
          ].map(([value, label], i) => (
            <div key={label} className={i < 2 ? 'border-r border-white/15 pr-7' : ''}>
              <b className="block text-[19px] text-white">{value}</b>
              <span className="text-[11px] text-white/45">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-[112px] left-6 z-[5] sm:left-12">
        <span className="text-[12.5px] font-semibold tracking-wide text-white/85">
          {slide.loc}
          <small className="mt-0.5 block text-[10.5px] font-medium text-white/45">{slide.time}</small>
        </span>
      </div>

      <div className="absolute bottom-[90px] left-6 right-6 z-[5] flex max-w-[320px] gap-1.5 sm:left-12">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="h-[3px] flex-1 overflow-hidden rounded-sm bg-white/20"
          >
            <div
              className="h-full rounded-sm bg-teal-400"
              style={{
                width: i < active ? '100%' : i === active && running ? '100%' : '0%',
                transition: i === active && running ? `width ${SLIDE_DURATION}ms linear` : 'none',
              }}
            />
          </button>
        ))}
      </div>

      <div className="absolute bottom-[112px] left-1/2 z-[5] hidden -translate-x-1/2 animate-bounce text-white/50 min-[1050px]:block">
        <svg width="22" height="34" viewBox="0 0 22 34" fill="none" style={{ animation: 'heroBob 2.2s ease-in-out infinite' }}>
          <rect x="1" y="1" width="20" height="32" rx="10" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="11" cy="10" r="2.4" fill="currentColor" />
        </svg>
      </div>
    </section>

      <form
        className="relative z-[6] mx-auto grid max-w-[1040px] grid-cols-1 items-center gap-2.5 overflow-hidden rounded-[18px] border border-white/10 bg-[#13151a]/92 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-lg sm:grid-cols-[1fr_1fr_1fr_auto]"
        style={{ marginTop: '-46px' }}
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="flex flex-col gap-1 px-3.5 py-1.5 sm:border-r sm:border-white/10">
          <span className="text-[10.5px] font-medium uppercase tracking-wide text-white/40">Location</span>
          <select className="bg-transparent text-sm font-medium text-white outline-none">
            <option>All locations</option>
            <option>Harbor District</option>
            <option>Waterfront District</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 px-3.5 py-1.5 sm:border-r sm:border-white/10">
          <span className="text-[10.5px] font-medium uppercase tracking-wide text-white/40">Bedrooms</span>
          <select className="bg-transparent text-sm font-medium text-white outline-none">
            <option>Any</option>
            <option>Studio</option>
            <option>1 Bed</option>
            <option>2 Bed</option>
            <option>3+ Bed</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 px-3.5 py-1.5">
          <span className="text-[10.5px] font-medium uppercase tracking-wide text-white/40">Max price</span>
          <input placeholder="Any budget" className="bg-transparent text-sm font-medium text-white outline-none placeholder:text-white/30" />
        </label>
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-teal-400 px-6 py-2.5 text-sm font-semibold text-[#0b0c10]"
        >
          Search
        </button>
      </form>
    </>
  )
}
