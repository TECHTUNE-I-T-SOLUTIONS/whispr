import { Suspense } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { CookieConsentModal } from "@/components/CookieConsentModal"
import { FeaturedPosts } from "@/components/featured-posts"
import { RecentPosts } from "@/components/recent-posts"
import { HeroSection } from "@/components/hero-section"
import { ChroniclesFeatureSection } from "@/components/chronicles-feature-section"
import { AIIntroductorySection } from "@/components/ai-introductory-section"
import { ControlSystemSection } from "@/components/control-system-section"
import { CreatorBenefitsSection } from "@/components/creator-benefits-section"
import { HomeSeoContent } from "@/components/home-seo-content"
import { Button } from "@/components/ui/button"
import { ArrowRight, BookOpen, Wand2, Rocket, Search, Compass, Sparkles, LayoutGrid } from "lucide-react"
import { ErrorBoundary } from "@/components/error-boundary"
import { buildMetadata } from "@/lib/seo"

/*
 * Below-the-fold client components are code-split so the first paint only
 * carries the hero + copy. They hydrate from their own chunks once the page
 * is interactive, which keeps LCP and TBT down on mobile.
 */
const DailyPoemModal = dynamic(() => import("@/components/daily-poem-modal"))
const TrendingFeed = dynamic(() => import("@/components/ai/TrendingFeed"))
const AdsterraBanner = dynamic(() =>
  import("@/components/AdsterraBanner").then((m) => m.AdsterraBanner),
)

export const revalidate = 300 // 5 minutes — homepage is served as cached static HTML

export const metadata = buildMetadata({
  title: "Whispr — Original Poetry, Whisper Stories & Verse",
  description:
    "Read original poetry about love, loss and healing, plus serialized whisper stories from independent writers. Publish your own work with copyright protection built in.",
  path: "/",
  keywords: [
    "original poetry",
    "poems about loss and healing",
    "daily original poetry online",
    "read poems online free",
    "whisper stories",
    "serialized fiction",
    "publish poetry online",
    "poetry copyright protection",
  ],
})

export default function HomePage() {
  return (
    <div className="whispr-gradient min-h-screen relative overflow-hidden">
      {/* Mesh/Grid Background combining with primary color */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(145,26,27,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(145,26,27,0.035)_1px,transparent_1px)] bg-[length:40px_40px] pointer-events-none z-0" />

      {/* Cookie Consent Modal */}
      <Suspense fallback={null}>
        <CookieConsentModal />
      </Suspense>
      <DailyPoemModal />
      <HeroSection />

 {/* AI Introductory Section */}
      <AIIntroductorySection />

      {/* Control System Section */}
      <ControlSystemSection />

      {/* Features Overview Section */}
      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-3xl border border-border/20 bg-transparent dark:bg-background p-8 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-300 dark:bg-red-900/30 px-3 py-1 text-sm font-medium text-red-900 dark:text-red-400">
                <LayoutGrid className="h-4 w-4" /> Platform Features
              </div>
              <h2 className="text-3xl font-serif font-bold">Explore all Whispr features</h2>
              <p className="text-black dark:text-white ">
                Discover powerful tools for content creation, community engagement, analytics, and more. From copyright protection to AI-powered writing assistance.
              </p>
            </div>

            <Button asChild className="w-fit bg-red-600 hover:bg-red-700">
              <Link href="/features">
                View All Features <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Chronicles Feature Section */}
      <ChroniclesFeatureSection />

      {/* Creator Benefits Section */}
      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <CreatorBenefitsSection />
        <div className="text-center pt-8">
          <Button asChild className="w-fit bg-primary text-white shadow-lg">
            <Link href="/why-publish">
              Learn Why Creators Choose Whispr <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Trending Feed */}
      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading trending content...</div>}>
          <TrendingFeed limit={10} />
        </Suspense>
      </section>

      {/* Whispering Stories Showcase Section */}
      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="relative rounded-3xl bg-gradient-to-br from-red-950/10 via-background/90 to-red-950/25 p-8 md:p-12 shadow-2xl backdrop-blur overflow-hidden">
          {/* Glowing ambient blobs */}
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary border border-primary/25">
              <BookOpen className="h-3.5 w-3.5 shrink-0" /> INTRODUCING MULTI-CHAPTER STORIES
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-slate-600 to-background  dark:bg-gradient-to-r dark:from-foreground dark:via-slate-100 dark:to-primary">
              Whisper Stories
            </h2>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-2xl mt-2">
              Embark on serialized journeys crafted by Whispr staff and community creators. Immerse yourself in our customized reading canvas with fixed chapter sequence navigators, reading speed estimation, and dark-ambient glass themes.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 max-w-xl">
              {[
                { label: "Fantasy", icon: <Wand2 className="h-4 w-4 text-amber-400 shrink-0" />, bg: "from-amber-500/10 to-amber-500/0 hover:border-amber-500/30" },
                { label: "Sci-Fi", icon: <Rocket className="h-4 w-4 text-blue-400 shrink-0" />, bg: "from-blue-500/10 to-blue-500/0 hover:border-blue-500/30" },
                { label: "Mystery", icon: <Search className="h-4 w-4 text-purple-400 shrink-0" />, bg: "from-purple-500/10 to-purple-500/0 hover:border-purple-500/30" },
                { label: "Adventure", icon: <Compass className="h-4 w-4 text-emerald-400 shrink-0" />, bg: "from-emerald-500/10 to-emerald-500/0 hover:border-emerald-500/30" }
              ].map((genre, idx) => (
                <div key={idx} className={`p-3.5 rounded-xl border border-border/20 bg-gradient-to-b ${genre.bg} text-center text-xs font-semibold hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-1.5`}>
                  {genre.icon}
                  <span>{genre.label}</span>
                </div>
              ))}
            </div>

            <div className="pt-6 flex flex-wrap gap-4">
              <Button asChild className="bg-primary hover:bg-primary/95 text-white px-6 py-2.5 rounded-xl shadow-lg font-semibold flex items-center gap-1.5 transition-transform duration-300 hover:scale-[1.03]">
                <Link href="/stories">
                  Explore Stories Hub <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl bg-background/40 p-8 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" /> New on Whispr
              </div>
              <h2 className="text-3xl font-serif font-bold">Browse creative opportunities built for writers and artists.</h2>
              <p className="text-muted-foreground">
                Explore curated jobs, grants, residencies, commissions, and calls for submissions in one place.
              </p>
            </div>

            <Button asChild className="w-fit">
              <Link href="/opportunities">
                View opportunities <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Suspense fallback={<FeaturedPostsSkeleton />}>
          <FeaturedPosts />
        </Suspense>
      </section>

      <section className="max-w-auto mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Suspense fallback={<RecentPostsSkeleton />}>
          <RecentPosts />
        </Suspense>
      </section>

      {/* Crawlable prose, internal links and FAQPage schema */}
      <HomeSeoContent />

      {/* Adsterra banners below main content */}
      <ErrorBoundary fallback={null}>
        <AdsterraBanner />
      </ErrorBoundary>
    </div>
  );
}

function FeaturedPostsSkeleton() {
  return (
    <div className="space-y-8" aria-hidden="true">
      <div className="text-center space-y-3">
        <div className="mx-auto h-8 w-40 rounded bg-muted/50" />
        <div className="mx-auto h-4 w-72 rounded bg-muted/40" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border/20 p-6">
            <div className="h-4 w-16 rounded bg-muted/50" />
            <div className="mt-4 h-6 w-3/4 rounded bg-muted/50" />
            <div className="mt-3 h-4 w-full rounded bg-muted/40" />
            <div className="mt-2 h-4 w-5/6 rounded bg-muted/40" />
          </div>
        ))}
      </div>
    </div>
  )
}

function RecentPostsSkeleton() {
  return (
    <div className="space-y-8" aria-hidden="true">
      <div className="text-center space-y-3">
        <div className="mx-auto h-8 w-56 rounded bg-muted/50" />
        <div className="mx-auto h-4 w-80 rounded bg-muted/40" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border/20 p-6">
            <div className="h-4 w-16 rounded bg-muted/50" />
            <div className="mt-4 h-6 w-2/3 rounded bg-muted/50" />
            <div className="mt-3 h-4 w-full rounded bg-muted/40" />
          </div>
        ))}
      </div>
    </div>
  )
}
