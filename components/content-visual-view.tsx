"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Download, Eye, Type, X, Maximize2, Minimize2, ChevronLeft, ChevronRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import html2canvas from "html2canvas"
import JSZip from "jszip"

interface ContentVisualViewProps {
  title: string
  content: string
  authorName: string
  coverImage?: string | null
  theme?: "light" | "dark" | "gradient"
  contentType?: "blog" | "poem" | "story"
  onClose?: () => void
}

const backgroundThemes = {
  light: {
    bg: "bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50",
    text: "text-slate-800",
    accent: "text-amber-700",
    font: "font-serif"
  },
  dark: {
    bg: "bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900",
    text: "text-slate-100",
    accent: "text-purple-300",
    font: "font-serif"
  },
  gradient: {
    bg: "bg-gradient-to-br from-rose-100 via-pink-100 to-purple-100",
    text: "text-slate-800",
    accent: "text-rose-600",
    font: "font-serif"
  }
}

// Decode HTML entities
const decodeHtml = (html: string): string => {
  const txt = document.createElement("textarea")
  txt.innerHTML = html
  return txt.value
}

// Split HTML content into paragraphs while preserving formatting
const splitIntoParagraphs = (html: string): string[] => {
  // Replace common patterns with proper HTML
  let processed = html
    .replace(/&nbsp;/g, ' ')
    .replace(/&bull;/g, '•')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&lsquo;/g, "'")
    .replace(/&rsquo;/g, "'")

  // Split by paragraph tags
  const paragraphs = processed.match(/<p[^>]*>[\s\S]*?<\/p>/gi) || []

  // If no paragraphs found, split by double newlines
  if (paragraphs.length === 0) {
    const plain = processed.replace(/<[^>]*>/g, '\n').replace(/\n\s*\n/g, '\n\n')
    return plain.split('\n\n').filter(p => p.trim().length > 0)
  }

  return paragraphs.map(p => p.trim()).filter(p => p.length > 0)
}

// Split paragraphs into lines for poems (preserve line breaks)
const splitIntoLines = (paragraphs: string[]): string[] => {
  const lines: string[] = []
  paragraphs.forEach(p => {
    // Remove paragraph tags and split by line breaks
    const content = p.replace(/<\/?p[^>]*>/gi, '')
    const lineBreaks = content.split(/<br\s*\/?>|\n/)
    lineBreaks.forEach(line => {
      const trimmed = line.trim()
      if (trimmed.length > 0) {
        lines.push(trimmed)
      }
    })
  })
  return lines
}

// Group paragraphs into chunks for blogs/stories
const groupParagraphs = (paragraphs: string[], chunkSize = 2): string[][] => {
  const chunks: string[][] = []
  for (let i = 0; i < paragraphs.length; i += chunkSize) {
    chunks.push(paragraphs.slice(i, i + chunkSize))
  }
  return chunks
}

// Group lines into chunks for poems (10-15 lines per slide)
const groupLines = (lines: string[], linesPerSlide = 12): string[][] => {
  const chunks: string[][] = []
  for (let i = 0; i < lines.length; i += linesPerSlide) {
    chunks.push(lines.slice(i, i + linesPerSlide))
  }
  return chunks
}

export function ContentVisualView({
  title,
  content,
  authorName,
  coverImage,
  theme = "gradient",
  contentType = "blog",
  onClose
}: ContentVisualViewProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [downloadStatus, setDownloadStatus] = useState("")
  const [currentTheme, setCurrentTheme] = useState<"light" | "dark" | "gradient">(theme)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const contentRef = useRef<HTMLDivElement>(null)

  // Prepare slides based on content type
  const paragraphs = splitIntoParagraphs(content)
  let contentChunks: string[][]
  let totalContentSlides: number

  if (contentType === "poem") {
    // For poems: split into lines and group 10-15 lines per slide
    const lines = splitIntoLines(paragraphs)
    contentChunks = groupLines(lines, 12) // 12 lines per slide (adjustable)
    totalContentSlides = contentChunks.length
  } else {
    // For blogs/stories: group 2 paragraphs per slide
    contentChunks = groupParagraphs(paragraphs, 2)
    totalContentSlides = contentChunks.length
  }

  const slides = [
    // Title slide
    { type: 'title' as const, data: { title, authorName, coverImage } },
    // Content slides
    ...contentChunks.map((chunk, index) => ({
      type: 'content' as const,
      data: {
        content: contentType === "poem" ? chunk.join('<br/>') : chunk.join(''),
        slideNumber: index + 1,
        totalSlides: totalContentSlides,
        hasMore: index < totalContentSlides - 1
      }
    })),
    // Footer slide
    { type: 'footer' as const, data: { authorName } }
  ]

  const handleDownload = async () => {
    setIsDownloading(true)
    setDownloadProgress(0)
    setDownloadStatus("Preparing slides for download...")

    try {
      const zip = new JSZip()

      // Temporarily show all slides in the modal
      const originalSlide = currentSlide
      setCurrentSlide(0)

      // Wait for the first slide to render and animations to complete
      await new Promise(resolve => setTimeout(resolve, 1000))

      setDownloadStatus(`Rendering ${slides.length} slides...`)

      for (let i = 0; i < slides.length; i++) {
        setCurrentSlide(i)
        await new Promise(resolve => setTimeout(resolve, 800)) // Wait longer for animations

        const slide = slides[i]
        setDownloadStatus(`Capturing slide ${i + 1} of ${slides.length}...`)
        const renderProgress = Math.round(((i) / slides.length) * 90) // 90% for capturing
        setDownloadProgress(renderProgress)

        // Capture the current visible slide
        const slideElement = contentRef.current?.querySelector('.slide-container') as HTMLElement
        if (!slideElement) continue

        // Force all motion elements to be visible during capture
        const motionElements = slideElement.querySelectorAll('[data-framer-motion]')
        motionElements.forEach(el => {
          (el as HTMLElement).style.opacity = '1';
          (el as HTMLElement).style.transform = 'none';
        })

        const bgColor = currentTheme === 'dark' ? '#1e1b4b' : currentTheme === 'light' ? '#fef3c7' : '#ffe4e6'

        const canvas = await html2canvas(slideElement, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: bgColor,
          logging: false,
          onclone: (clonedDoc) => {
            // Force all elements to be visible in the clone
            const allElements = clonedDoc.querySelectorAll('*')
            allElements.forEach(el => {
              const htmlEl = el as HTMLElement
              htmlEl.style.opacity = '1'
              htmlEl.style.visibility = 'visible'
            })
          }
        })

        const blob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((blob) => resolve(blob!), 'image/png')
        })

        const fileName = `${title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-slide-${i + 1}.png`
        zip.file(fileName, blob)
      }

      // Restore original slide
      setCurrentSlide(originalSlide)

      setDownloadProgress(95)
      setDownloadStatus("Compressing slides into ZIP...")

      const zipBlob = await zip.generateAsync({ type: 'blob' })

      setDownloadProgress(100)
      setDownloadStatus("Download starting...")

      const link = document.createElement('a')
      link.download = `${title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-visuals.zip`
      link.href = URL.createObjectURL(zipBlob)
      link.click()
      URL.revokeObjectURL(link.href)

      setDownloadStatus("Download complete!")
      setTimeout(() => {
        setIsDownloading(false)
        setDownloadStatus("")
        setDownloadProgress(0)
      }, 2000)
    } catch (error) {
      console.error("Failed to download images:", error)
      setDownloadStatus("Error generating download")
      setTimeout(() => {
        setIsDownloading(false)
        setDownloadStatus("")
        setDownloadProgress(0)
      }, 3000)
    }
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const renderSlide = (slide: typeof slides[0], index: number) => {
    const themeStyles = backgroundThemes[currentTheme]

    if (slide.type === 'title') {
      return (
        <div className="slide-container flex flex-col items-center justify-center h-full p-8 md:p-12 relative w-full">
          {slide.data.coverImage && (
            <div className="absolute inset-0 opacity-20 z-0 pointer-events-none">
              <img
                src={slide.data.coverImage}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30" />
            </div>
          )}
          <div className="relative z-20 text-center max-w-3xl pointer-events-none">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`
                font-bold leading-tight mb-8
                ${themeStyles.text}
                text-3xl md:text-5xl lg:text-6xl
              `}
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              {slide.data.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`text-xl ${themeStyles.text} opacity-80`}
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            >
              by {slide.data.authorName}
            </motion.p>
          </div>
          {/* Watermark at bottom right */}
          <img
            src="https://whisprwords.com/lightlogo.png"
            alt="Whispr"
            className="absolute bottom-4 right-4 w-20 h-auto opacity-15 z-10 pointer-events-none"
          />
        </div>
      )
    }

    if (slide.type === 'content') {
      const contentWithEllipsis = slide.data.hasMore
        ? slide.data.content + '...'
        : slide.data.content

      return (
        <div className="slide-container flex flex-col justify-center h-full p-8 md:p-12 relative w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`
              ${contentType === 'poem' ? 'text-center' : 'prose prose-lg max-w-none'}
              ${themeStyles.text}
              leading-relaxed space-y-4 relative z-20 pointer-events-none
            `}
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            dangerouslySetInnerHTML={{ __html: contentWithEllipsis }}
          />
          <div className={`absolute bottom-4 left-4 text-xs ${themeStyles.accent} opacity-50 z-20 pointer-events-none`}>
            {slide.data.slideNumber} / {slide.data.totalSlides}
          </div>
          {/* Watermark at bottom right */}
          <img
            src="https://whisprwords.com/lightlogo.png"
            alt="Whispr"
            className="absolute bottom-4 right-4 w-20 h-auto opacity-15 z-10 pointer-events-none"
          />
        </div>
      )
    }

    if (slide.type === 'footer') {
      return (
        <div className="slide-container flex flex-col items-center justify-center h-full p-8 md:p-12 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center relative z-20 pointer-events-none"
          >
            <p className={`text-sm font-semibold uppercase tracking-widest ${themeStyles.accent} mb-4`}>
              Written by
            </p>
            <p className={`text-2xl font-bold ${themeStyles.text}`} style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}>
              {slide.data.authorName}
            </p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-8 pt-4 border-t border-current/10"
            >
              <p className={`text-xs font-semibold uppercase tracking-widest ${themeStyles.accent}`}>
                Whispr <br /> ...From silence to whispers, from whispers to words
              </p>
            </motion.div>
          </motion.div>
          {/* Watermark at bottom right */}
          <img
            src="https://whisprwords.com/lightlogo.png"
            alt="Whispr"
            className="absolute bottom-4 right-4 w-20 h-auto opacity-15 z-10 pointer-events-none"
          />
        </div>
      )
    }

    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`
        fixed inset-0 z-50 flex items-center justify-center p-4
        ${isFullscreen ? "bg-black/95" : "bg-black/60 backdrop-blur-sm"}
      `}
    >
      <Card className={`
        w-full max-w-4xl overflow-hidden shadow-2xl
        ${isFullscreen ? "h-full rounded-none border-0" : "max-h-[90vh] rounded-3xl"}
      `}>
        <CardContent className="p-0">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/20 bg-card/50 backdrop-blur">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <span className="font-semibold text-sm">Visual Share View</span>
              <span className="text-xs text-muted-foreground ml-2">
                Slide {currentSlide + 1} of {slides.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <div className="flex items-center gap-1 mr-2">
                {(["light", "dark", "gradient"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setCurrentTheme(t)}
                    className={`
                      w-6 h-6 rounded-full border-2 transition-all
                      ${currentTheme === t ? "border-primary scale-110" : "border-border opacity-50 hover:opacity-100"}
                      ${t === "light" ? "bg-amber-100" : t === "dark" ? "bg-slate-800" : "bg-gradient-to-br from-rose-200 to-purple-200"}
                    `}
                    title={`${t.charAt(0).toUpperCase() + t.slice(1)} theme`}
                  />
                ))}
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={prevSlide}
                disabled={slides.length <= 1}
                title="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={nextSlide}
                disabled={slides.length <= 1}
                title="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(!isFullscreen)}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleDownload}
                disabled={isDownloading}
                title="Download as ZIP"
              >
                {isDownloading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
              </Button>

              {onClose && (
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Download Progress Overlay */}
          <AnimatePresence>
            {isDownloading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-8"
              >
                <div className="text-center space-y-4 max-w-md">
                  <div className="w-16 h-16 mx-auto border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                  <p className="text-white font-semibold text-lg">{downloadStatus}</p>
                  <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${downloadProgress}%` }}
                      transition={{ duration: 0.3 }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <p className="text-white/70 text-sm">{downloadProgress}% complete</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Visual Content Area */}
          <div className={`
            overflow-hidden relative
            ${isFullscreen ? "h-[calc(100vh-64px)]" : "max-h-[calc(90vh-64px)]"}
          `}>
            <div
              ref={contentRef}
              className={`
                ${backgroundThemes[currentTheme].bg}
                ${isFullscreen ? "h-full" : "aspect-[4/3]"}
              `}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="h-full"
                >
                  {renderSlide(slides[currentSlide], currentSlide)}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Toggle button component to open the visual view
export function VisualViewToggle({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className="gap-2"
    >
      <Type className="h-4 w-4" />
      <span className="hidden sm:inline">Visual View</span>
    </Button>
  )
}
