"use client"

import { useRef, useState } from "react"
import { AnimatePresence } from "framer-motion"
import AdvancedFeaturesModal from "@/components/advanced-features-modal"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { ContentVisualView, VisualViewToggle } from "@/components/content-visual-view"

interface BlogClientPageProps {
  htmlContent: string
  plainText: string
  title: string
  authorName: string
  coverImage?: string | null
}

export function BlogClientPage({ htmlContent, plainText, title, authorName, coverImage }: BlogClientPageProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [autoScrollMode, setAutoScrollMode] = useState(false)
  const [showVisualView, setShowVisualView] = useState(false)

  return (
    <>
      <div className="border-t pt-6 mb-6">
        <Card className="mb-8 border-0 bg-card/50 backdrop-blur shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/20">
            <span className="text-sm text-muted-foreground font-serif">Advanced Reading Features</span>
            <div className="flex items-center gap-2">
              <VisualViewToggle onClick={() => setShowVisualView(true)} />
              <AdvancedFeaturesModal text={plainText} contentRef={contentRef} onAutoScrollChange={setAutoScrollMode} />
            </div>
          </CardHeader>
          <CardContent className={autoScrollMode ? 'p-0' : 'p-6 md:p-8'}>
            {autoScrollMode ? (
              <div className="h-[70vh] overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 rounded-lg">
                <div
                  ref={contentRef}
                  className="h-full overflow-y-auto px-4 py-6 md:px-6 lg:px-8"
                >
                  <div className="w-full prose prose-lg dark:prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="prose prose-lg dark:prose-invert text-foreground leading-relaxed max-w-none">
                <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AnimatePresence>
        {showVisualView && (
          <ContentVisualView
            title={title}
            content={htmlContent}
            authorName={authorName}
            coverImage={coverImage}
            contentType="blog"
            onClose={() => setShowVisualView(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
