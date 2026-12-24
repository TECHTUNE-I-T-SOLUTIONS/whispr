"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Rocket, Clock, GripVertical, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"

interface LaunchCountdownBannerProps {
  launchDate?: string | null
  position?: { x: number; y: number }
  onClose?: () => void
}

export function LaunchCountdownBanner({ launchDate, position = { x: 20, y: 100 }, onClose }: LaunchCountdownBannerProps) {
  const { theme } = useTheme()
  const [isVisible, setIsVisible] = useState(true)
  const [pos, setPos] = useState(position)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [isLaunched, setIsLaunched] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  // Calculate countdown
  useEffect(() => {
    if (!launchDate) {
      setIsVisible(false)
      return
    }

    const targetDate = new Date(launchDate).getTime()
    const now = Date.now()

    if (now >= targetDate) {
      setIsLaunched(true)
      setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
      return
    }

    const interval = setInterval(() => {
      const currentTime = Date.now()
      const difference = targetDate - currentTime

      if (difference <= 0) {
        setIsLaunched(true)
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        clearInterval(interval)
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((difference % (1000 * 60)) / 1000)
        setTimeLeft({ days, hours, minutes, seconds })
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [launchDate])

  // Drag event handlers (must be defined before the return that uses them)
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    setIsDragging(true)
    setDragOffset({
      x: e.clientX - pos.x,
      y: e.clientY - pos.y
    })
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    const touch = e.touches[0]
    setIsDragging(true)
    setDragOffset({
      x: touch.clientX - pos.x,
      y: touch.clientY - pos.y
    })
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return
    const newX = e.clientX - dragOffset.x
    const newY = e.clientY - dragOffset.y

    // Keep within viewport bounds
    const maxX = window.innerWidth - (bannerRef.current?.offsetWidth || 300)
    const maxY = window.innerHeight - (bannerRef.current?.offsetHeight || 200)

    setPos({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(80, Math.min(newY, maxY)) // Minimum y to avoid covering header
    })
  }

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return
    const touch = e.touches[0]
    const newX = touch.clientX - dragOffset.x
    const newY = touch.clientY - dragOffset.y

    // Keep within viewport bounds
    const maxX = window.innerWidth - (bannerRef.current?.offsetWidth || 300)
    const maxY = window.innerHeight - (bannerRef.current?.offsetHeight || 200)

    setPos({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(80, Math.min(newY, maxY))
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      window.addEventListener('touchmove', handleTouchMove, { passive: false })
      window.addEventListener('touchend', handleTouchEnd)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [isDragging, dragOffset])

  const handleClose = () => {
    setIsVisible(false)
    onClose?.()
  }

  // Early returns must come after all hooks are called
  if (!hasMounted) return null
  if (!isVisible) return null

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={bannerRef}
          initial={{ opacity: 0, x: -20, y: -20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          style={{
            position: 'fixed',
            left: pos.x,
            top: pos.y,
            zIndex: 2147483647,
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          className="w-72 sm:w-80"
        >
          <div className={`rounded-2xl shadow-2xl overflow-hidden border backdrop-blur-lg relative ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-red-900 via-pink-800 to-primary border-white/10'
              : 'bg-gradient-to-br from-red-600 via-pink-500 to-primary border-white/20'
          }`}>
            {/* Decorative gradient blobs */}
            <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl pointer-events-none ${
              theme === 'dark' ? 'bg-red-500/20' : 'bg-red-500/30'
            }`} />
            <div className={`absolute -bottom-10 -left-10 w-20 h-20 rounded-full blur-2xl pointer-events-none ${
              theme === 'dark' ? 'bg-pink-400/20' : 'bg-pink-400/30'
            }`} />

            {/* Header - Draggable */}
            <div className={`flex items-center justify-between px-3 sm:px-4 py-2 relative z-10 ${
              theme === 'dark' ? 'bg-black/30' : 'bg-black/20'
            }`}>
              <div className="flex items-center gap-2">
                <GripVertical className={`h-4 w-4 ${theme === 'dark' ? 'text-white/50' : 'text-white/60'}`} />
                <span className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wider ${
                  theme === 'dark' ? 'text-white/80' : 'text-white/90'
                }`}>
                  {isLaunched ? "🎉 Live!" : "Launching Soon"}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className={`h-5 w-5 sm:h-6 sm:w-6 hover:bg-white/10 ${
                  theme === 'dark' ? 'text-white/60 hover:text-white' : 'text-white/70 hover:text-white'
                }`}
                onClick={handleClose}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-3 sm:p-4 space-y-2 sm:space-y-3 relative z-10">
              {isLaunched ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center"
                >
                  <Rocket className="h-6 w-6 sm:h-8 sm:w-8 text-white mx-auto mb-2 animate-bounce" />
                  <p className="text-white font-bold text-sm sm:text-lg">We're Live!</p>
                  <p className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-white/70' : 'text-white/80'}`}>Whispr Chronicles is now open</p>
                  <Button
                    size="sm"
                    className="mt-2 sm:mt-3 w-full bg-white text-primary hover:bg-white/90 text-xs sm:text-sm"
                    asChild
                  >
                    <a href="/chronicles/login">Join Now</a>
                  </Button>
                </motion.div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <Clock className={`h-3 w-3 sm:h-4 sm:w-4 ${theme === 'dark' ? 'text-white/70' : 'text-white/80'}`} />
                    <p className={`text-xs sm:text-sm font-medium ${
                      theme === 'dark' ? 'text-white/80' : 'text-white/90'
                    }`}>Countdown to Launch</p>
                  </div>

                  {/* Countdown Timer */}
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {[
                      { value: timeLeft.days, label: 'Days' },
                      { value: timeLeft.hours, label: 'Hours' },
                      { value: timeLeft.minutes, label: 'Mins' },
                      { value: timeLeft.seconds, label: 'Secs' }
                    ].map((item) => (
                      <div key={item.label} className={`rounded-lg p-1.5 sm:p-2 text-center backdrop-blur-sm border ${
                        theme === 'dark'
                          ? 'bg-white/5 border-white/10'
                          : 'bg-white/10 border-white/20'
                      }`}>
                        <p className="text-white font-bold text-sm sm:text-lg leading-none">
                          {String(item.value).padStart(2, '0')}
                        </p>
                        <p className={`text-[8px] sm:text-[10px] uppercase tracking-wider mt-0.5 sm:mt-1 ${
                          theme === 'dark' ? 'text-white/60' : 'text-white/70'
                        }`}>
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <Button
                    size="sm"
                    className="w-full bg-white text-primary hover:bg-white/90 group shadow-md text-xs sm:text-sm py-1.5 sm:py-2"
                    asChild
                  >
                    <a href="/chronicles/waitlist">
                      Join Waitlist
                      <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </Button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
