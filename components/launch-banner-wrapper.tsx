"use client"

import { useState, useEffect } from "react"
import { LaunchCountdownBanner } from "@/components/launch-countdown-banner"
import { usePathname } from "next/navigation"

export function LaunchBannerWrapper() {
  const [launchDate, setLaunchDate] = useState<string | null>(null)
  const [hasMounted, setHasMounted] = useState(false)
  const pathname = usePathname()

  // Don't show on admin pages or login pages
  const shouldShow = !pathname.startsWith("/admin") && !pathname.startsWith("/chronicles/login") && !pathname.startsWith("/auth/login")

  useEffect(() => {
    setHasMounted(true)
  }, [])

  useEffect(() => {
    if (!shouldShow) return

    fetch("/api/launch/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.launchDate) {
          setLaunchDate(data.launchDate)
        }
      })
      .catch((error) => {
        console.error("Error fetching launch settings:", error)
      })
  }, [shouldShow])

  // Always render, but conditionally show the banner
  // This prevents "Rendered fewer hooks than expected" error
  if (!hasMounted || !shouldShow || !launchDate) {
    return null
  }

  return <LaunchCountdownBanner launchDate={launchDate} />
}
