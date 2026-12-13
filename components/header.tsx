"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, LayoutDashboard, Share2, Twitter, Facebook, Copy, MessageSquare as WhatsAppIcon, ChevronDown, ChevronRight } from "lucide-react"
import ReactDOM from 'react-dom'
import { Button } from "@/components/ui/button"
import { useState, useEffect, useRef } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import Image from "next/image"
import { useTheme } from "next-themes"
import { motion } from "framer-motion"
import { useToast } from '@/hooks/use-toast'
// import { ChroniclesTeaserBanner } from "@/components/chronicles-teaser-banner"
import { XIcon } from '@/components/icons/XIcon'
import dynamic from "next/dynamic"

const SmartSearch = dynamic(() => import("@/components/ai/SmartSearch"), {
  loading: () => <div className="w-8 h-8" />,
  ssr: false,
})

export function Header() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme } = useTheme()
  const [hasMounted, setHasMounted] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isCreator, setIsCreator] = useState(false)
  const [chroniclesEnabled, setChroniclesEnabled] = useState(false)
  const { toast } = useToast()
  const [sharePreviewOpen, setSharePreviewOpen] = useState(false)
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false)
  const previewRef = useRef<HTMLDivElement | null>(null)
  const [includeTracking, setIncludeTracking] = useState(true)
  const [expandedDropdowns, setExpandedDropdowns] = useState<Set<string>>(new Set())
  const [adBannerOpen, setAdBannerOpen] = useState(true)
  const [featuredBlogs, setFeaturedBlogs] = useState<any[]>([])
  const [featuredPoems, setFeaturedPoems] = useState<any[]>([])
  const [featuredSpoken, setFeaturedSpoken] = useState<any[]>([])

  useEffect(() => setHasMounted(true), [])

  // session detection
  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch('/api/session')
        if (!mounted) return
        if (!res.ok) return
        const data = await res.json()
        if (mounted) {
          setIsAdmin(data?.type === 'admin')
          setIsCreator(data?.type === 'creator')
        }
      } catch (e) {}
    })()
    return () => { mounted = false }
  }, [])

  // Check if Chronicles feature is enabled
  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch('/api/chronicles/settings')
        if (!mounted) return
        if (!res.ok) return
        const data = await res.json()
        if (mounted && data?.feature_enabled) {
          setChroniclesEnabled(true)
        }
      } catch (e) {}
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const [b,p,m] = await Promise.all([
          fetch('/api/posts?type=blog&limit=3').then(r=>r.json()),
          fetch('/api/posts?type=poem&limit=3').then(r=>r.json()),
          fetch('/api/spoken-words?limit=3').then(r=>r.json()),
        ])
        setFeaturedBlogs(Array.isArray(b)?b:[])
        setFeaturedPoems(Array.isArray(p)?p:[])
        setFeaturedSpoken(Array.isArray(m?.spokenWords)?m.spokenWords: (Array.isArray(m)?m:[]))
      } catch(e){}
    })()
  }, [])
  const navigation = [
    { name: "Home", href: "/" },
    { 
      name: "Content", 
      items: [
        { name: "Blog", href: "/blog" },
        { name: "Poems", href: "/poems" },
        { name: "Stories", href: "/stories" },
        { name: "Spoken Words", href: "/media" },
        ...(chroniclesEnabled ? [{ name: "Chronicles", href: "/chronicles" }] : []),
      ]
    },
    { 
      name: "Community", 
      items: [
        { name: "whispr Wall", href: "/whispr-wall" },
        { name: "Community", href: "/community" },
        { name: "Contact", href: "/contact" },
      ]
    },
    { name: "About", href: "/about" },
  ]

  const toggleDropdown = (name: string) => {
    setExpandedDropdowns(prev => {
      const newSet = new Set(prev)
      if (newSet.has(name)) {
        newSet.delete(name)
      } else {
        newSet.add(name)
      }
      return newSet
    })
  }

  const logoSrc = hasMounted ? (theme === 'dark' ? '/lightlogo.png' : '/darklogo.png') : '/darklogo.png'

  // click outside handler for desktop preview
  useEffect(() => {
    if (!sharePreviewOpen) return
    function onDocClick(e: MouseEvent) {
      try {
        if (!previewRef.current) return
        const target = e.target as Node
        if (!previewRef.current.contains(target)) setSharePreviewOpen(false)
      } catch (e) {}
    }
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setSharePreviewOpen(false) }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('click', onDocClick); document.removeEventListener('keydown', onKey) }
  }, [sharePreviewOpen])

  // helper to build tracked URL
  function buildTrackedUrl(orig: string) {
    try {
      const urlObj = new URL(orig)
      if (includeTracking) {
        const params = new URLSearchParams(urlObj.search)
        params.set('utm_source', 'share')
        params.set('utm_medium', 'referral')
        params.set('utm_campaign', 'whispr_share')
        urlObj.search = params.toString()
      }
      return urlObj.toString()
    } catch (e) { return orig }
  }

  async function recordShare(url: string, source: string) {
    try {
      const res = await fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url, source, utm: includeTracking, user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : '' }) })
      const json = await res.json()
      if (json?.ok && json?.share?.id) {
        try { toast({ title: 'Share recorded', description: `id: ${json.share.id}`, duration: 3500 }) } catch (e) {}
      }
    } catch (e) {}
    try { navigator.serviceWorker?.controller?.postMessage?.({ type: 'thank-you-share', payload: { message: 'Thanks for sharing Whispr!' } }) } catch (e) {}
  }

  // mobile modal renderer into body
  function MobilePreviewPortal() {
    if (!mobilePreviewOpen || typeof window === 'undefined') return null
    const content = (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setMobilePreviewOpen(false)} />
        <div onClick={(e) => e.stopPropagation()} className="relative z-50 w-full max-w-md bg-background border rounded-lg p-4 mx-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-lg font-medium">Share Whispr</div>
            <button onClick={() => setMobilePreviewOpen(false)} className="text-sm text-muted-foreground">Close</button>
          </div>

          {/* <div className="text-sm text-muted-foreground mb-2">Preview and quick-share options. Toggle tracking to add a UTM/ref to the URL.</div> */}

          <pre className="whitespace-pre-wrap text-sm bg-muted/10 p-2 rounded mb-2 break-words">{`${"Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable."}\n\n${typeof window !== 'undefined' ? window.location.href : ''}`}</pre>

          <div className="flex items-center gap-2 mb-2">
            <a className="inline-flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/20" target="_blank" rel="noreferrer" href={(() => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); const text = 'Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable.'; return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` })()} onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); await recordShare(url, 'x'); setMobilePreviewOpen(false) }}>
              <XIcon className="w-4 h-4" />
              <span className="text-sm">X</span>
            </a>

            <a className="inline-flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/20" target="_blank" rel="noreferrer" href={(() => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); const text = 'Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable.'; const wa = `${text}\n\n${url}`; return `https://wa.me/?text=${encodeURIComponent(wa)}` })()} onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); await recordShare(url, 'whatsapp'); setMobilePreviewOpen(false) }}>
              <WhatsAppIcon className="w-4 h-4" />
              <span className="text-sm">WhatsApp</span>
            </a>

            <a className="inline-flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/20" target="_blank" rel="noreferrer" href={(() => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` })()} onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); await recordShare(url, 'facebook'); setMobilePreviewOpen(false) }}>
              <Facebook className="w-4 h-4" />
              <span className="text-sm">Facebook</span>
            </a>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button size="sm" onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); const composed = `Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable.\n\n${url}`; try { await navigator.clipboard.writeText(composed); toast({ title: 'Copied', description: 'Share message copied to clipboard', duration: 2500 }) } catch (e) { try { toast({ title: 'Copy failed', description: 'Please copy the message manually', duration: 4000 }) } catch (e) {} } try { await recordShare(url, 'copy') } catch (e) {} setMobilePreviewOpen(false) }}>
              <Copy className="mr-2 h-4 w-4" /> Copy
            </Button>
          </div>
        </div>
      </div>
    )
    return ReactDOM.createPortal(content, document.body)
  }

  return (
    <>
      {/* <ChroniclesTeaserBanner /> */}
      <header className="sticky header-top-offset z-50 w-full max-w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Sponsored posts ticker */}
 {adBannerOpen && (
 <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-full bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-b overflow-hidden">
   <div className="container text-sm py-2 flex items-center justify-between gap-3">
     <div className="overflow-hidden whitespace-nowrap w-full pr-4">
       <div className="flex gap-8 marquee inline-block animate-marquee items-center">
         <span className="text-xs sm:text-sm font-medium">Get in touch to advertise on Whispr!</span>
         <span className="text-xs sm:text-sm">Want to feature your product?</span>
         <span className="text-xs sm:text-sm opacity-70">Reach our growing community of writers and readers.</span>
       </div>
     </div>
     <div className="flex items-center gap-2 ml-4 shrink-0">
       <a href="mailto:whisprwords@gmail.com" className="inline-flex items-center px-3 py-1 rounded bg-primary text-white text-sm hover:bg-primary/90 transition-colors">Advertise</a>
       <button type="button" onClick={() => setAdBannerOpen(false)} className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-primary/10 transition-colors" aria-label="Close banner">
         <X className="w-4 h-4" />
       </button>
     </div>
   </div>
 </motion.div>
 )}

 <div className="container flex max-w-full h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 300 }} className="h-12 w-12 relative md:h-14 md:w-14">
            <Image src={logoSrc} alt="Whispr logo" fill className="rounded-full object-cover" priority />
          </motion.div>
          <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="font-serif text-2xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">Whispr</motion.span>
        </Link>

        <nav className="hidden lg:flex items-center space-x-6">
          {navigation.map((item) => (
            item.items ? (
              <div key={item.name} className="relative group">
                <button className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground flex items-center gap-1">
                  {item.name}
                  <ChevronDown className="w-3 h-3" />
                </button>
                <div className="fixed left-0 right-0 w-full bg-background border-t border-b shadow-xl opacity-0 invisible translate-y-[-8px] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-40 p-6" style={{ top: adBannerOpen ? 104 : 64 }}>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">{item.name}</p>
                      <div className="space-y-1">
                        {item.items.map((subItem) => (
                          <Link key={subItem.name} href={subItem.href} className={`flex flex-col px-3 py-2 rounded-lg transition-colors hover:bg-muted ${pathname === subItem.href ? 'bg-muted/60 text-primary' : 'text-foreground'}`}>
                            <span className="text-sm font-medium">{subItem.name}</span>
                            <span className="text-xs text-muted-foreground">Explore {subItem.name.toLowerCase()}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div className="border-l pl-6">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Featured</p>
                      <div className="space-y-3">
                        {[...featuredBlogs.slice(0,2).map((x:any)=>({title:x.title,href:`/blog/${x.slug}`,img:(Array.isArray(x.media_files)&&x.media_files[0]?.file_url)||x.cover_image_url||x.image_url,excerpt:x.excerpt})),...featuredPoems.slice(0,2).map((x:any)=>({title:x.title,href:`/poems/${x.slug}`,img:(Array.isArray(x.media_files)&&x.media_files[0]?.file_url)||x.cover_image_url||x.image_url,excerpt:x.excerpt})),...featuredSpoken.slice(0,2).map((x:any)=>({title:x.title,href:`/media`,img:x.media_file?.file_url,excerpt:x.description}))].map((it,i)=>(
                          <Link key={i} href={it.href} className="flex gap-3 items-start group/card">
                            <div className="w-14 h-14 rounded-lg bg-muted shrink-0 overflow-hidden relative">
                              {it.img && <Image src={it.img} alt={it.title} fill className="object-cover" />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium group-hover/card:text-primary line-clamp-1">{it.title}</p>
                              <p className="text-xs text-muted-foreground line-clamp-2">{it.excerpt}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.name} href={item.href} className={`text-sm font-medium transition-colors hover:text-primary ${pathname === item.href ? 'text-primary border-b-2 border-primary pb-1' : 'text-muted-foreground'}`}>{item.name}</Link>
            )
          ))}
        </nav>

        <div className="hidden lg:flex items-center flex-1 max-w-xs ml-8">
          <SmartSearch placeholder="Search..." />
        </div>

        <div className="flex items-center space-x-2 md:space-x-4">
          {hasMounted && (isAdmin || isCreator) && (
            <Link href={isAdmin ? "/admin/dashboard" : "/chronicles/dashboard"} className="hidden lg:inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden xl:inline">Dashboard</span>
            </Link>
          )}

          {chroniclesEnabled && !isCreator && (
            <div className="hidden sm:flex md:hidden lg:flex items-center gap-1 md:gap-2">
              <Button size="sm" asChild className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg shadow-sm">
                <Link href="/chronicles/waitlist">Join Chronicles</Link>
              </Button>
            </div>
          )}

          <ThemeToggle />

          <div className="relative">
            <Button variant="ghost" size="sm" className="hidden lg:inline-flex items-center gap-2" onClick={() => setSharePreviewOpen((v) => !v)}>
              <Share2 className="w-4 h-4" />
              <span className="hidden xl:inline">Share</span>
            </Button>

            {sharePreviewOpen && (
              <div ref={(el) => { previewRef.current = el }} className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-background border rounded shadow-lg p-3 z-50">
                <div className="text-sm text-muted-foreground mb-2">Share message</div>
                <div className="text-xs text-muted-foreground mb-2">Preview and quick-share options. Toggle tracking to add a UTM/ref to the URL.</div>
                <pre className="whitespace-pre-wrap text-sm bg-muted/10 p-2 rounded mb-2 break-words">{`${"Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable."}\n\n${typeof window !== 'undefined' ? window.location.href : ''}`}</pre>

                <div className="flex items-center gap-2 mb-2">
                  <a className="inline-flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/20" target="_blank" rel="noreferrer" href={(() => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); const text = 'Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable.'; return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` })()} onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); await recordShare(url, 'x') }}>
                    <XIcon className="w-4 h-4" />
                    <span className="text-sm">X</span>
                  </a>

                  <a className="inline-flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/20" target="_blank" rel="noreferrer" href={(() => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); const text = 'Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable.'; const wa = `${text}\n\n${url}`; return `https://wa.me/?text=${encodeURIComponent(wa)}` })()} onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); await recordShare(url, 'whatsapp') }}>
                    <WhatsAppIcon className="w-4 h-4" />
                    <span className="text-sm">WhatsApp</span>
                  </a>

                  <a className="inline-flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/20" target="_blank" rel="noreferrer" href={(() => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` })()} onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); await recordShare(url, 'facebook') }}>
                    <Facebook className="w-4 h-4" />
                    <span className="text-sm">Facebook</span>
                  </a>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" onClick={async () => { const url = buildTrackedUrl(typeof window !== 'undefined' ? window.location.href : 'https://whispr.example'); const composed = `Whispr — bite-sized poems, spoken word, and stories that spark curiosity. Discover something unforgettable.\n\n${url}`; try { await navigator.clipboard.writeText(composed); toast({ title: 'Copied', description: 'Share message copied to clipboard', duration: 2500 }) } catch (e) { try { toast({ title: 'Copy failed', description: 'Please copy the message manually', duration: 4000 }) } catch (e) {} } try { await recordShare(url, 'copy') } catch (e) {} setSharePreviewOpen(false) }}>
                    <Copy className="mr-2 h-4 w-4" /> Copy
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setSharePreviewOpen(false)}>Close</Button>
                </div>
              </div>
            )}
          </div>

          <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="lg:hidden border-t bg-background/95 backdrop-blur">
          <nav className="container py-2 space-y-1">
            {navigation.map((item) => (
              <div key={item.name}>
                {item.items ? (
                  <div>
                    <button
                      onClick={() => toggleDropdown(item.name)}
                      className="w-full flex items-center justify-between py-2 text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
                    >
                      {item.name}
                      {expandedDropdowns.has(item.name) ? (
                        <ChevronDown className="w-4 h-4 ml-2" />
                      ) : (
                        <ChevronRight className="w-4 h-4 ml-2" />
                      )}
                    </button>
                    {expandedDropdowns.has(item.name) && (
                      <div className="pl-4 space-y-1 border-l-2 border-primary/20 ml-2">
                        {item.items.map((subItem) => (
                          <Link
                            key={subItem.name}
                            href={subItem.href}
                            className={`block py-2 text-sm font-medium transition-colors hover:text-primary ${pathname === subItem.href ? 'text-primary' : 'text-muted-foreground'}`}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {subItem.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    className={`block py-2 text-sm font-medium transition-colors hover:text-primary ${pathname === item.href ? 'text-primary' : 'text-muted-foreground'}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
            {chroniclesEnabled && (
              <div className="py-2 border-t mt-1 space-y-1">
                <Link href="/chronicles/feed" className="block py-2 text-sm font-medium transition-colors hover:text-primary text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>Chronicles Feed</Link>
                {!isCreator && (
                  <Link href="/chronicles/waitlist" className="block py-2 text-sm font-semibold text-red-400 hover:text-red-300" onClick={() => setMobileMenuOpen(false)}>Join Chronicles</Link>
                )}
              </div>
            )}
            <div className="pt-2 border-t">
              {(isAdmin || isCreator) && (
                <div className="space-y-1">
                  {isAdmin && (
                    <Link href="/admin/messages" className="block py-2 text-sm font-medium transition-colors hover:text-primary text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>Messages</Link>
                  )}
                  <Link href={isAdmin ? "/admin/dashboard" : "/chronicles/dashboard"} className="block py-2 text-sm font-medium transition-colors hover:text-primary text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
                </div>
              )}
              <div className="pt-1">
                <button onClick={() => { setMobileMenuOpen(false); setMobilePreviewOpen(true) }} className="w-full text-left py-2 text-sm font-medium flex items-center gap-2">
                  <Share2 className="w-4 h-4" /> Share Whispr
                </button>
              </div>
              <div className="lg:flex items-center flex-1 max-w-xs ml-8">
                <SmartSearch placeholder="Search..." />
              </div>
            </div>
          </nav>
        </motion.div>
      )}

      {MobilePreviewPortal()}
    </header>
    </>
  )
}
