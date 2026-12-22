import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ChevronDown, ChevronLeft, ChevronRight, ArrowRight, PhoneCall, ScanEye, Radio, MapPin } from 'lucide-react'
import Button from '../components/ui/Button'
import Reveal from '../components/motion/Reveal'
import CallDropdown from '../components/layout/CallDropdown'
import HeroScene from '../components/sections/HeroScene'
import VideoCard from '../components/ui/VideoCard'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { AnswerSummary, FAQBlock } from '../components/ui/AnswerBlocks'
import { withFaqSchema } from '../utils/faqSchema'
import { HOME_ANSWERS } from '../data/homeAnswers'
import { DEMOS, videoSchema } from '../data/videos'
import { BLOG_POSTS } from '../data/blogPosts'
import VisionHero from '../components/sections/VisionHero'
import wmsImg from '../assets/prosper wms.png'
import containerVisionImg from '../assets/container vision ai.png'
import gateVisionImg from '../assets/gate vision ai.png'
import videoAttendanceImg from '../assets/video based system.png'
import dockVisionImg from '../assets/dock vision.png'
import forkliftVisionImg from '../assets/forklift vision ai.png'
import assetTrackingImg from '../assets/asset tracking.png'
import as400Img from '../assets/as400.png'
import visionAISuiteImg from '../assets/new-hero-image.webp'
import ctaSuiteImg from '../assets/ready-to-streamline.webp'
import heroSlideAiVisionIot from '../assets/hero-slide-ai-vision-iot.jpg'
import heroSlideRfidWarehouse from '../assets/hero-slide-rfid-driven-warehouse.jpg'
import heroSlideDockMonitoring from '../assets/hero-slide-dock-monitoring.jpg'
import heroSlideCfs from '../assets/hero-slide-cfs.jpg'
import heroSlideForklift from '../assets/hero-slide-forklift.jpg'
import heroSlideAssetTracking from '../assets/hero-slide-asset-tracking.jpg'
import { SOLUTION_IMAGES } from '../data/solutionImages'

const SOLUTIONS_GALLERY = [
  { img: SOLUTION_IMAGES['/solutions/warehouse-solutions'], alt: 'Warehouse worker using a handheld RFID scanner alongside an AI-guided forklift' },
  { img: SOLUTION_IMAGES['/solutions/yard-solutions'], alt: 'Aerial view of a trailer yard at a distribution center at sunset' },
  { img: SOLUTION_IMAGES['/solutions/fleet-management'], alt: 'Truck cab dashboard showing a live GPS fleet-tracking map' },
  { img: SOLUTION_IMAGES['/solutions/rfid-gps-solutions'], alt: 'Close-up of a handheld RFID reader scanning a tagged pallet' },
  { img: SOLUTION_IMAGES['/solutions/asset-tracking'], alt: 'Technician applying an RFID asset tag to a forklift' },
  { img: SOLUTION_IMAGES['/solutions/container-terminal-automation'], alt: 'Reach stacker lifting a shipping container at a container terminal' },
  { img: SOLUTION_IMAGES['/solutions/gate-yard-dock-vision-ai'], alt: 'Camera mounted at a gate post as a truck approaches' },
  { img: SOLUTION_IMAGES['/solutions/industrial-iot'], alt: 'Wireless IoT sensor mounted on industrial factory equipment' },
  { img: SOLUTION_IMAGES['/solutions/ai-computer-vision'], alt: 'Forklift with a mounted AI vision camera moving through a warehouse aisle' },
  { img: SOLUTION_IMAGES['/solutions/workforce-management'], alt: 'Warehouse worker checking in at a facial-recognition kiosk' },
]

// Target transform for each position in the 3-card stack (0 = front).
// When the gallery advances, the card in slot 1 animates into slot 0,
// slot 2 into slot 1, and a new card fades in at slot 2 — the "next"
// card visibly becomes the front card rather than being swapped out.
const STACK_SLOTS = [
  { x: '0%', y: '0%', rotate: 0, scale: 1, opacity: 1, zIndex: 3 },
  { x: '3.5%', y: '-1%', rotate: 4, scale: 0.98, opacity: 0.85, zIndex: 2 },
  { x: '7%', y: '-2%', rotate: 8, scale: 0.96, opacity: 0.6, zIndex: 1 },
]

const HERO_SLIDES = [
  {
    image: heroSlideAiVisionIot,
    alt: 'AI-powered DockVision, YardVision, ForkliftVision, and ContainerVision system across a distribution center',
    eyebrow: 'AI-Powered Visibility',
    title: 'Transform Logistics With AI-Powered Visibility',
    subtitle: 'One AI platform connecting every gate, yard, dock and forklift in real time.',
  },
  {
    image: heroSlideRfidWarehouse,
    alt: 'RFID-powered warehouse inventory tracking with real-time rack location and pallet detection',
    eyebrow: 'RFID Warehouse Intelligence',
    title: 'RFID-Driven Warehouse Intelligence',
    subtitle: 'Scan, track, and count every pallet automatically — no manual audits, no guesswork.',
  },
  {
    image: heroSlideDockMonitoring,
    alt: 'Smart dock door status monitoring inside a warehouse',
    eyebrow: 'Dock Operations',
    title: 'DockVision AI — AI-Powered Dock Door Monitoring',
    subtitle: 'Live dock status, automated alerts, and real-time dashboards right on the floor.',
  },
  {
    image: heroSlideCfs,
    alt: 'AI-powered CFS and container terminal automation with OCR and GPS tracking',
    eyebrow: 'Container Terminal Automation',
    title: 'AI-Powered CFS & Container Terminal Automation',
    subtitle: 'Smart container visibility from gate arrival to yard movement.',
  },
  {
    image: heroSlideForklift,
    alt: 'ForkliftVision AI sensor module automating pallet pickup in a warehouse',
    eyebrow: 'AI-Powered Warehouse Automation',
    title: 'ForkliftVision AI',
    subtitle: 'Automate pallet pickup, putaway and staging with OCR and Edge AI.',
  },
  {
    image: heroSlideAssetTracking,
    alt: 'RFID, GPS, BLE and LoRaWAN asset tracking system architecture with a live fleet dashboard',
    eyebrow: 'Asset & Fleet Tracking',
    title: 'Know Where Every Asset Is, Always',
    subtitle: 'RFID, GPS and BLE trackers feed one live dashboard, everywhere.',
  },
]

const PRODUCTS = [
  {
    name: 'ContainerVision',
    tag: 'Container Terminals',
    img: containerVisionImg,
    desc: 'AI cameras run gate, yard and crane moves.',
    to: '/products/software/containervision-ai',
  },
  {
    name: 'Forklift',
    tag: 'Pallet & Location',
    img: forkliftVisionImg,
    desc: 'Forklift cameras confirm every pallet and spot.',
    to: '/solutions/ai-computer-vision',
  },
  {
    name: 'WMS',
    tag: 'Warehouse',
    img: wmsImg,
    desc: 'Live inventory, from receiving to dispatch.',
    to: '/products/software/wms',
  },
  {
    name: 'Asset Tracking',
    tag: 'RFID & GPS',
    img: assetTrackingImg,
    desc: 'One live map of every tagged asset.',
    to: '/products/software/asset-tracking',
  },
  {
    name: 'GateVision',
    tag: 'Gate & OCR',
    img: gateVisionImg,
    desc: 'Gate check-in with zero manual logging.',
    to: '/solutions/gate-yard-dock-vision-ai',
  },
  {
    name: 'DockVision',
    tag: 'Dock & Loading',
    img: dockVisionImg,
    desc: 'Every dock door, watched and verified.',
    to: '/products/software/dockvision-ai',
  },
  {
    name: 'Video Attendance',
    tag: 'Workforce',
    img: videoAttendanceImg,
    desc: 'Face check-in. No buddy-punching.',
    to: '/products/software/video-attendance',
  },
  {
    name: 'AS400',
    tag: 'IBM i / AS400',
    img: as400Img,
    desc: 'Support and modernization for IBM i.',
    to: '/ibm-i-as400',
  },
]

const LATEST_POSTS = BLOG_POSTS.slice(0, 3)

// The two demo videos shown on the homepage, in this order.
const HOME_VIDEOS = ['wLIENZDi5-w', 'i7Oq3cniwa4'].map((id) => DEMOS.find((v) => v.id === id))
const HOME_VIDEOS_SCHEMA = withFaqSchema(videoSchema(HOME_VIDEOS, 'Prosper Infotech product demo videos'), HOME_ANSWERS.faqs)

function AnimatedStat({ value, label }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })
  const numeric = parseInt(value.match(/^\d+/)?.[0] ?? '0', 10)
  const suffix = value.replace(/^\d+/, '')
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    const duration = 1200
    const start = performance.now()
    let frame
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      setCount(Math.round(numeric * progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, numeric])

  return (
    <div ref={ref}>
      <div className="text-4xl md:text-5xl font-extrabold text-white">
        {count}
        {suffix}
      </div>
      <div className="mt-2 text-sm text-white/70">{label}</div>
    </div>
  )
}

// `legacy` renders the previous slider hero (kept at /home-backup); the default is the Vision AI hero.
export default function Home({ legacy = false }) {
  useDocumentTitle(
    'Prosper Infotech | AI-Powered RFID, GPS & IoT Logistics Solutions',
    'IoT, RFID, GPS, and AI-powered logistics automation solutions for warehouses, yards, and fleets — real-time tracking and asset visibility from Prosper Infotech.',
    HOME_VIDEOS_SCHEMA,
    { noindex: legacy }
  )

  const totalHeroSlides = HERO_SLIDES.length + 1
  const [activeSlide, setActiveSlide] = useState(0)
  const [heroHover, setHeroHover] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const update = () => {
      setIsMobile(mq.matches)
      if (mq.matches) setActiveSlide(0)
    }
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!legacy || heroHover || isMobile) return
    const timer = setTimeout(() => setActiveSlide((i) => (i + 1) % totalHeroSlides), 6000)
    return () => clearTimeout(timer)
  }, [activeSlide, heroHover, totalHeroSlides, isMobile])
  const goPrevSlide = () => setActiveSlide((i) => (i - 1 + totalHeroSlides) % totalHeroSlides)
  const goNextSlide = () => setActiveSlide((i) => (i + 1) % totalHeroSlides)

  const [galleryIndex, setGalleryIndex] = useState(0)
  const [galleryDirection, setGalleryDirection] = useState(1)
  const [galleryHover, setGalleryHover] = useState(false)
  const galleryTimerRef = useRef(null)
  const goToNextGalleryImage = () => {
    setGalleryDirection(1)
    setGalleryIndex((i) => (i + 1) % SOLUTIONS_GALLERY.length)
  }
  const goToPrevGalleryImage = () => {
    setGalleryDirection(-1)
    setGalleryIndex((i) => (i - 1 + SOLUTIONS_GALLERY.length) % SOLUTIONS_GALLERY.length)
  }
  const goToGalleryIndex = (i) => {
    setGalleryDirection(i > galleryIndex ? 1 : -1)
    setGalleryIndex(i)
  }
  // Cleared synchronously (not just via galleryHover in the effect below) so a
  // drag that starts a moment before the timer would've fired can't still
  // swap the image out from under the user's finger mid-gesture.
  const pauseGalleryAutoplay = () => {
    clearTimeout(galleryTimerRef.current)
    setGalleryHover(true)
  }
  useEffect(() => {
    if (galleryHover) return
    galleryTimerRef.current = setTimeout(goToNextGalleryImage, 2800)
    return () => clearTimeout(galleryTimerRef.current)
  }, [galleryIndex, galleryHover])

  return (
    <div className="bg-gradient-to-b from-[#fffdf6] to-[#fff8dc]">
      {/* Hero */}
      {!legacy ? (
        <VisionHero />
      ) : (
      <div className="relative" onMouseEnter={() => setHeroHover(true)} onMouseLeave={() => setHeroHover(false)}>
        <AnimatePresence mode="wait">
          {activeSlide === 0 ? (
            <motion.section
              key="hero-slide-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden pt-6 pb-10"
            >
              <motion.div
                className="pointer-events-none absolute top-[-120px] right-[-80px] h-[480px] w-[480px] rounded-full bg-gold/20 blur-3xl"
                animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="relative max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center gap-10">
                <div className="md:flex-1">
                  <Reveal>
                    <span className="inline-flex items-center gap-2 rounded-full bg-gold/25 border border-gold-dark/40 px-3.5 py-1.5 text-[12.5px] font-bold uppercase tracking-widest text-primary-dark">
                      AI-Powered Logistics Platform
                    </span>
                  </Reveal>
                  <Reveal delay={0.08}>
                    <h1 className="mt-5 text-2xl sm:text-3xl md:text-[27px] lg:text-[42px] font-extrabold leading-tight tracking-tight">
                      Automate and
                      <br />
                      Optimize Your
                      <br />
                      <span className="text-gold-dark">Logistic Operations</span>
                      <br />
                      with our
                      <br />
                      AI+EdgeBox Platform
                    </h1>
                  </Reveal>
                  <Reveal delay={0.16}>
                    <p className="mt-5 text-base text-ink-600 max-w-lg">
                      See every asset, gate, dock and yard move — live.
                    </p>
                  </Reveal>
                  <Reveal delay={0.2}>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {[[ScanEye, 'AI Vision'], [Radio, 'RFID'], [MapPin, 'GPS']].map(([Icon, label]) => (
                        <span key={label} className="inline-flex items-center gap-2 rounded-full border border-gold-dark/30 bg-white/70 px-3.5 py-1.5 text-sm font-semibold text-primary">
                          <Icon className="h-4 w-4 text-gold-dark" />
                          {label}
                        </span>
                      ))}
                    </div>
                  </Reveal>
                  <Reveal delay={0.24}>
                    <div className="mt-8 flex flex-wrap gap-4">
                      <Button href="https://calendly.com/prosperinfotech-sales/30min" target="_blank" rel="noopener noreferrer" variant="primary" className="hover:scale-105">
                        Book a Demo
                      </Button>
                      <CallDropdown
                        eventCategory="Homepage Hero"
                        align="left"
                        triggerClassName="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg px-6 py-2.5 text-sm font-semibold transition-all duration-200 bg-primary/5 backdrop-blur-sm text-primary border border-primary/30 shadow-sm hover:bg-primary hover:text-white hover:-translate-y-0.5 hover:scale-105 active:translate-y-0 active:scale-95"
                      >
                        <PhoneCall className="h-4 w-4" />
                        Call Us
                      </CallDropdown>
                      <a
                        href={`https://wa.me/19407583271?text=${encodeURIComponent(
                          "Hi, I'd like to know more about Prosper Infotech's AI-powered logistics platform."
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          window.gtag?.('event', 'click_whatsapp', { event_category: 'Homepage Hero' })
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-[#25D366]/40 bg-[#25D366]/10 px-6 py-2.5 text-sm font-semibold text-[#128C4A] shadow-sm transition-all duration-200 hover:bg-[#25D366]/20 hover:-translate-y-0.5 hover:scale-105 active:translate-y-0 active:scale-95"
                      >
                        <svg viewBox="0 0 32 32" className="h-4 w-4 fill-[#25D366]" aria-hidden="true">
                          <path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.386.702 4.607 1.912 6.472L4 29l7.72-1.876A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.627 28 15S22.63 3 16.004 3Zm0 21.818c-1.98 0-3.83-.562-5.4-1.535l-.387-.23-4.583 1.114 1.13-4.47-.253-.398A9.77 9.77 0 0 1 5.182 15c0-5.964 4.858-10.818 10.822-10.818S26.818 9.036 26.818 15 21.968 24.818 16.004 24.818Zm5.94-8.144c-.325-.163-1.925-.95-2.223-1.058-.298-.109-.516-.163-.733.163-.217.325-.842 1.058-1.033 1.276-.19.217-.38.244-.706.081-.325-.163-1.374-.506-2.617-1.612-.968-.862-1.622-1.927-1.812-2.252-.19-.325-.02-.5.143-.663.147-.146.325-.38.488-.57.163-.19.217-.325.325-.543.109-.217.054-.407-.027-.57-.081-.163-.733-1.765-1.004-2.417-.264-.635-.532-.55-.733-.56l-.625-.011c-.217 0-.57.081-.868.407-.298.325-1.137 1.112-1.137 2.712 0 1.6 1.164 3.147 1.326 3.364.163.217 2.29 3.497 5.55 4.904.775.335 1.38.535 1.852.684.778.247 1.486.212 2.046.129.624-.093 1.925-.787 2.196-1.547.271-.76.271-1.412.19-1.548-.081-.135-.298-.216-.624-.38Z" />
                        </svg>
                        WhatsApp
                      </a>
                    </div>
                  </Reveal>
                </div>

                <Reveal delay={0.2} className="md:w-[350px] md:shrink-0 lg:w-[660px]">
                  <HeroScene
                    src={visionAISuiteImg}
                    alt="Prosper Vision AI suite: GateVision, YardVision, DockVision, ContainerVision and ForkliftVision AI connected across a warehouse, yard and container terminal"
                  />
                </Reveal>
              </div>

              <button
                type="button"
                onClick={goPrevSlide}
                aria-label="Previous slide"
                className="hidden md:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-white/80 text-primary backdrop-blur-sm transition-colors hover:bg-primary hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextSlide}
                aria-label="Next slide"
                className="hidden md:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-white/80 text-primary backdrop-blur-sm transition-colors hover:bg-primary hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </motion.section>
          ) : (
            <motion.section
              key={`hero-slide-${activeSlide}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden"
            >
              <div className="relative max-w-[1440px] mx-auto px-6 pt-6 md:pt-8">
                <div className="relative aspect-[1920/823] overflow-hidden rounded-2xl">
                  <img
                    src={HERO_SLIDES[activeSlide - 1].image}
                    alt={HERO_SLIDES[activeSlide - 1].alt}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="relative max-w-[1440px] mx-auto px-6 -mt-8 md:-mt-10 pb-8 md:pb-10 flex justify-center">
                <div className="relative w-full md:w-[60%] rounded-2xl border border-white/10 bg-gradient-to-br from-primary-dark/90 to-[#081a3d]/90 backdrop-blur-md shadow-[0_32px_64px_-16px_rgba(8,26,61,0.5)] px-[clamp(1.5rem,6vw,4rem)] py-[clamp(1.25rem,3vw,2rem)] flex flex-col items-center gap-2.5 text-center">
                  <span className="text-gold text-[clamp(0.7rem,1vw,0.875rem)] font-semibold uppercase tracking-widest">
                    {HERO_SLIDES[activeSlide - 1].eyebrow}
                  </span>
                  <h2 className="text-[clamp(1.125rem,2.2vw,1.5rem)] font-heading font-bold leading-tight text-white">
                    {HERO_SLIDES[activeSlide - 1].title}
                  </h2>
                  <p className="max-w-2xl text-white/80 text-[clamp(0.8rem,1.2vw,1rem)]">
                    {HERO_SLIDES[activeSlide - 1].subtitle}
                  </p>
                  <div className="mt-1.5 flex flex-wrap justify-center gap-3">
                    <Button href="https://calendly.com/prosperinfotech-sales/30min" target="_blank" rel="noopener noreferrer" variant="primary-dark">
                      Book a Demo Now
                    </Button>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    {Array.from({ length: totalHeroSlides }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveSlide(i)}
                        aria-label={`Show slide ${i + 1}`}
                        className="p-1.5 -m-1.5"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-300 ${
                            i === activeSlide ? 'w-6 bg-gold' : 'w-1.5 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                </div>
              </div>

              <button
                type="button"
                onClick={goPrevSlide}
                aria-label="Previous slide"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-white/80 text-primary backdrop-blur-sm transition-colors hover:bg-primary hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextSlide}
                aria-label="Next slide"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-white/80 text-primary backdrop-blur-sm transition-colors hover:bg-primary hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </motion.section>
          )}
        </AnimatePresence>

        {activeSlide === 0 && (
          <div className="relative max-w-7xl mx-auto px-6 hidden md:flex items-center justify-center gap-4 py-4">
            <div className="flex items-center gap-2">
              {Array.from({ length: totalHeroSlides }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveSlide(i)}
                  aria-label={`Show slide ${i + 1}`}
                  className="p-1.5 -m-1.5"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      i === activeSlide ? 'w-6 bg-gold-dark' : 'w-1.5 bg-primary/20 hover:bg-primary/40'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      )}

      <AnswerSummary>{HOME_ANSWERS.summary}</AnswerSummary>

      {/* Product suite */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="mb-12">
            <span className="text-primary text-sm font-semibold uppercase tracking-widest border-b-2 border-gold-dark pb-2 inline-block">
              Our Platform
            </span>
            <h2 className="mt-3 text-3xl md:text-[38px] md:leading-[44px] md:whitespace-nowrap">One AI platform. Every operation, automated.</h2>
            <p className="mt-3 max-w-2xl text-ink-600 text-lg">
              Five products. One connected platform.
            </p>
          </Reveal>

          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.name} delay={(i % 3) * 0.08}>
                <Link
                  to={p.to}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-gold-dark/25 bg-gradient-to-br from-[#fffdf0] to-[#fff6d6] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(20,52,109,0.25)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[22px] font-extrabold leading-tight">
                      <span className="text-gold-dark">Prosper</span> {p.name}
                    </h3>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/20 text-primary transition-all duration-200 group-hover:-rotate-45 group-hover:bg-primary group-hover:text-gold">
                      <ChevronDown className="h-4 w-4 -rotate-90" />
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-600 max-w-[85%]">{p.desc}</p>
                  <div className="relative mt-4 flex flex-1 items-end justify-center pt-4">
                    <div className="pointer-events-none absolute bottom-[-10%] left-1/2 h-[220px] w-[220px] -translate-x-1/2 rounded-full bg-gold/35 blur-3xl" />
                    <img
                      src={p.img}
                      alt={`Isometric render representing Prosper ${p.name}`}
                      loading="lazy"
                      className="relative w-full max-w-[230px] drop-shadow-[0_14px_18px_rgba(20,52,109,0.18)] transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </Link>
              </Reveal>
            ))}

            <Reveal delay={0.24}>
              <div className="flex h-full flex-col rounded-[22px] bg-gradient-to-br from-primary to-primary-dark p-6 text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-16px_rgba(20,52,109,0.5)]">
                <h3 className="text-[22px] font-extrabold leading-tight">Not sure where to start?</h3>
                <p className="mt-2 text-sm text-white/75">
                  Tell us about your warehouse, yard or terminal and we&rsquo;ll map the right products to your operation &mdash; free consultation, no obligation.
                </p>
                <Button
                  href="https://calendly.com/prosperinfotech-sales/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  className="mt-6 self-start"
                >
                  Talk to an engineer
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.3} className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <span className="text-ink-500">Also available:</span>
            <Link to="/products/software/yardvision-ai" className="font-semibold text-primary hover:text-primary-dark">
              YardVision AI
            </Link>
            <Link to="/products/software/rfid-gps" className="font-semibold text-primary hover:text-primary-dark">
              RFID + GPS Inventory Tracking
            </Link>
            <Link to="/products/software" className="font-semibold text-primary hover:text-primary-dark">
              View all software products &rarr;
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Demo videos */}
      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal className="mb-10 text-center">
            <span className="text-primary text-sm font-semibold uppercase tracking-widest border-b-2 border-gold-dark pb-2 inline-block">
              Watch Demos
            </span>
            <h2 className="mt-3 text-3xl md:text-[38px] md:leading-[44px]">See it in action</h2>
            <p className="mt-3 mx-auto max-w-2xl text-ink-600 text-lg">
              Real demos of our AI container yard and forklift tracking products.
            </p>
          </Reveal>

          <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
            {HOME_VIDEOS.map((video, i) => (
              <VideoCard key={video.id} video={video} delay={i * 0.08} />
            ))}
          </div>

          <Reveal className="mt-8 text-center">
            <Link
              to="/resources/videos"
              className="group inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-dark"
            >
              View all videos
              <ArrowRight className="h-4 w-4 text-gold-dark transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Solutions gallery */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6 grid gap-14 lg:grid-cols-[1fr_0.85fr] items-center">
          <Reveal>
            <span className="text-primary text-sm font-semibold uppercase tracking-widest border-b-2 border-gold-dark pb-2 inline-block">
              Our Solutions
            </span>
            <h2 className="mt-6 text-3xl md:text-[42px] md:leading-[1.22] font-extrabold">
              Solutions shaped around your site
            </h2>
            <div className="mt-6 flex flex-wrap gap-3">
              {[[ScanEye, 'Vision'], [Radio, 'RFID'], [MapPin, 'GPS']].map(([Icon, label]) => (
                <span key={label} className="inline-flex items-center gap-2.5 rounded-2xl border border-gold-dark/25 bg-white px-4 py-2.5 text-base font-bold text-primary shadow-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                </span>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Button to="/solutions" variant="outline-dark">
                Explore Solutions
              </Button>
              <Button href="https://calendly.com/prosperinfotech-sales/30min" target="_blank" rel="noopener noreferrer" variant="primary">
                Book a Demo
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="px-4 sm:px-0">
              <div
                className="relative mx-auto w-full max-w-[400px] aspect-[4/5]"
                onMouseEnter={() => pauseGalleryAutoplay()}
                onMouseLeave={() => setGalleryHover(false)}
              >
                <AnimatePresence initial={false}>
                  {[0, 1, 2].map((slot) => {
                    const len = SOLUTIONS_GALLERY.length
                    const step = galleryDirection >= 0 ? 1 : -1
                    const idx = ((galleryIndex + slot * step) % len + len) % len
                    const isFront = slot === 0
                    const target = STACK_SLOTS[slot]
                    return (
                      <motion.img
                        key={idx}
                        src={SOLUTIONS_GALLERY[idx].img}
                        alt={isFront ? SOLUTIONS_GALLERY[idx].alt : ''}
                        aria-hidden={!isFront}
                        initial={{ ...STACK_SLOTS[2], opacity: 0 }}
                        animate={{
                          ...target,
                          transition: { type: 'spring', stiffness: 260, damping: 30, mass: 0.9 },
                        }}
                        exit={{
                          opacity: 0,
                          x: galleryDirection >= 0 ? '-70%' : '70%',
                          rotate: galleryDirection >= 0 ? -8 : 8,
                          transition: { type: 'spring', stiffness: 300, damping: 32 },
                        }}
                        {...(isFront
                          ? {
                              drag: 'x',
                              dragConstraints: { left: 0, right: 0 },
                              dragElastic: 0.18,
                              dragTransition: { bounceStiffness: 400, bounceDamping: 32 },
                              onDragStart: () => pauseGalleryAutoplay(),
                              onDragEnd: (_, info) => {
                                if (info.offset.x <= -50) goToNextGalleryImage()
                                else if (info.offset.x >= 50) goToPrevGalleryImage()
                                setGalleryHover(false)
                              },
                              whileTap: { cursor: 'grabbing', scale: (target.scale ?? 1) * 0.97 },
                            }
                          : {})}
                        className={`absolute inset-0 h-full w-full rounded-[26px] object-cover shadow-[0_30px_60px_-22px_rgba(20,52,109,0.3)] ${
                          isFront ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                        }`}
                        style={isFront ? { touchAction: 'pan-y' } : undefined}
                      />
                    )
                  })}
                </AnimatePresence>

                <div className="absolute -bottom-8 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {SOLUTIONS_GALLERY.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => goToGalleryIndex(i)}
                      aria-label={`Show solution image ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === galleryIndex ? 'w-5 bg-primary' : 'w-1.5 bg-primary/25 hover:bg-primary/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-primary-dark via-navy to-[#081a3d] px-8 py-14 md:px-16 md:py-16">
              <motion.div
                className="pointer-events-none absolute -top-24 -right-16 h-[420px] w-[420px] rounded-full bg-gold/25 blur-[110px]"
                animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="pointer-events-none absolute top-1/2 left-1/3 h-[320px] w-[320px] -translate-y-1/2 rounded-full bg-gold-dark/15 blur-[100px]" />
              <motion.div
                className="pointer-events-none absolute -bottom-28 -left-20 h-[380px] w-[380px] rounded-full bg-[#3a5a99]/40 blur-[110px]"
                animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.9, 0.6] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
              />

              <div className="relative grid gap-12 lg:grid-cols-[1fr_1fr] items-center">
                <h2 className="text-4xl md:text-[44px] font-extrabold leading-[1.15] text-white">
                  Results
                  <br />
                  You Can Measure,
                  <br />
                  Systems
                  <br />
                  Built To Last
                </h2>

                <div className="grid grid-cols-2 gap-x-10 gap-y-10">
                  {[
                    ['15+', 'Years Experience'],
                    ['500+', 'Devices Deployed'],
                    ['50+', 'Enterprise Clients'],
                    ['24/7', 'Support'],
                  ].map(([value, label]) => (
                    <AnimatedStat key={label} value={value} label={label} />
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Latest from the blog */}
      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal className="mb-10 text-center">
            <span className="text-primary text-sm font-semibold uppercase tracking-widest border-b-2 border-gold-dark pb-2 inline-block">
              From the Blog
            </span>
            <h2 className="mt-3 text-3xl md:text-[38px] md:leading-[44px]">Latest from our team</h2>
            <p className="mt-3 mx-auto max-w-2xl text-ink-600 text-lg">
              Plain-language guides on AI, RFID, GPS and logistics automation.
            </p>
          </Reveal>

          <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
            {LATEST_POSTS.map((post, i) => (
              <Reveal key={post.slug} delay={i * 0.08}>
                <Link
                  to={`/resources/blog/${post.slug}`}
                  className="group flex h-full flex-col rounded-lg border border-ink-300 bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_50px_-8px_rgba(247,221,0,0.35),0_25px_50px_-12px_rgba(0,0,0,0.25)]"
                >
                  <span className="self-start rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-primary">{post.category}</span>
                  <h3 className="mt-4 font-heading text-lg font-semibold text-primary transition-colors group-hover:text-primary-dark">{post.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-ink-600 line-clamp-3">{post.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Read article
                    <ArrowRight className="h-4 w-4 text-gold-dark transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8 text-center">
            <Link to="/resources/blog" className="group inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-dark">
              View all articles
              <ArrowRight className="h-4 w-4 text-gold-dark transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      <FAQBlock title="Questions about Prosper Infotech" faqs={HOME_ANSWERS.faqs} />

      {/* Closing CTA */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#fffdf0] via-[#fff3c4] to-[#ffe58a] px-8 py-12 md:px-14 md:py-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] items-center">
              <div>
                <h2 className="text-3xl md:text-[40px] font-extrabold leading-tight text-primary">
                  Where Does Your
                  <br />
                  Operation Slow Down?
                </h2>
                <p className="mt-4 max-w-md text-lg text-ink-600">
                  Tell us. We'll map the fix.
                </p>
                <a
                  href="https://calendly.com/prosperinfotech-sales/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:scale-105 hover:bg-primary-dark"
                >
                  Book A Demo
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <motion.img
                src={ctaSuiteImg}
                alt="Prosper Vision AI suite connected across a warehouse, gate, yard, container terminal and AS400 modernization services"
                className="w-full"
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
