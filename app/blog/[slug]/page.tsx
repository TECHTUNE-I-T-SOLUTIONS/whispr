import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { formatDate, markdownToHtml } from "@/lib/utils"
import { createSupabaseServer } from "@/lib/supabase-server"
import { MediaPlayer } from "@/components/media-player"
import { Reactions } from "@/components/reactions"
import { Comments } from "@/components/comments"
import { ShareButtons } from "@/components/share-buttons"
import { BlogClientPage } from "./blog-client-page"
import { SuggestedPosts } from "./suggested-posts"
import { AppBanner } from "@/components/app-banner"
import { AdsterraBanner } from "@/components/AdsterraBanner"
import { generateCopyrightMetadata, generateJsonLd } from "@/components/copyright-metadata"
import { CopyrightFooter } from "@/components/copyright-footer"
import { CopyrightService } from "@/lib/services/copyright.service"


function buildJsonLd(post: any) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://whisprwords.com"
  const url = `${siteUrl}/blog/${post.slug || post.id}`
  const author = post.admin?.full_name || post.admin?.username || "Whispr"
  const publishedYear = new Date(post.published_at || post.created_at).getFullYear()
  
  const base = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seo_description || post.excerpt || "",
    url,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.published_at || post.created_at,
    author: {
      "@type": "Person",
      name: author,
    },
    copyrightHolder: {
      "@type": "Person",
      name: author,
    },
    copyrightYear: publishedYear,
    publisher: {
      "@type": "Organization",
      name: "Whispr",
      url: siteUrl,
    },
    license: "https://creativecommons.org/licenses/by/4.0/",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    identifier: post.article_id,
  }

  if (post.schema_type === "HowTo") {
    return {
      ...base,
      "@type": "HowTo",
    }
  }

  if (post.schema_type === "FAQPage") {
    return {
      ...base,
      "@type": "FAQPage",
    }
  }

  return base
}

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

async function getPost(slugOrId: string) {
  const supabase = createSupabaseServer()
  
  // 1. Try slug first
  let { data: post } = await supabase
    .from("posts")
    .select(`
      *,
      admin (
        full_name,
        username,
        bio,
        avatar_url
      )
    `)
    .eq("slug", slugOrId)
    .eq("status", "published")
    .maybeSingle()

  // 2. Fallback to ID check
  if (!post) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId)
    if (isUuid) {
      const { data } = await supabase
        .from("posts")
        .select(`
          *,
          admin (
            full_name,
            username,
            bio,
            avatar_url
          )
        `)
        .eq("id", slugOrId)
        .eq("status", "published")
        .maybeSingle()
      post = data
    }
  }

  if (!post) return null

  // Ensure article_id exists
  if (!post.article_id) {
    try {
      post.article_id = await CopyrightService.assignArticleId(post.id, 'post')
    } catch (error) {
      console.error('Error assigning article ID:', error)
    }
  }

  // Check if fingerprint exists, create if not
  try {
    const existingFingerprint = await supabase
      .from('content_fingerprints')
      .select('id')
      .eq('article_id', post.id)
      .single()

    if (!existingFingerprint.data) {
      // Create fingerprint for existing published content
      const canonicalContent = CopyrightService.createCanonicalContent(post)
      try {
        await CopyrightService.createFingerprint(
          post.id,
          'post',
          canonicalContent,
          post.admin_id,
          {
            title: post.title,
            excerpt: post.excerpt,
            slug: post.slug,
            article_id: post.article_id
          }
        )
      } catch (fingerprintError: any) {
        // If duplicate hash error, skip it (content already exists)
        if (fingerprintError.code === '23505' || fingerprintError.message?.includes('duplicate key')) {
          console.log('Fingerprint already exists for this content, skipping')
        } else {
          console.error('Error creating fingerprint:', fingerprintError)
        }
      }
    }
  } catch (error) {
    console.error('Error checking fingerprint:', error)
    // Don't fail the page load if fingerprint check fails
  }

  const jsonLd = buildJsonLd(post)

  return { post, jsonLd }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const result = await getPost(slug)
    const post = (result as any)?.post

    if (!post || post.status !== "published") return {}

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://whisprwords.com"
    const canonicalUrl = `${siteUrl}/blog/${post.slug || post.id}`
    const author = post.admin?.full_name || post.admin?.username || "Whispr"

    return generateCopyrightMetadata({
      articleId: post.article_id,
      author,
      title: post.title,
      publishedDate: post.published_at || post.created_at,
      modifiedDate: post.updated_at,
      canonicalUrl,
      articleType: post.type === 'poem' ? 'poem' : 'blog',
      excerpt: post.excerpt || post.content,
      image: post.cover_image_url || post.image_url || post.featured_image || null,
      keywords: Array.isArray(post.tags) ? post.tags : null,
    })
  } catch {
    return {}
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const result = await getPost(slug)
  const post = (result as any)?.post
  const jsonLd = (result as any)?.jsonLd

  if (!post) return notFound()

  const htmlContent = post.content_html || (await markdownToHtml(post.content || ""))

  return (
    <>
      {jsonLd && (
        <script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <div className="whispr-gradient min-h-screen py-10">
        <article className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <span>←</span>
            <span>Back to Blog</span>
          </Link>

          <h1 className="text-4xl font-bold font-serif">{post.title}</h1>

          <p className="text-muted-foreground text-sm">
            {post.admin?.full_name || post.admin?.username || "Anonymous"} • {formatDate(post.created_at)} •{" "}
            {post.reading_time || 1} min read
          </p>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 text-sm">
              {post.tags.map((tag: string) => (
                <span key={tag} className="bg-muted/30 px-3 py-1 rounded-full text-xs">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Media files */}
          {post.media_files?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {post.media_files.map((file: any, index: number) => (
                <MediaPlayer
                  key={index}
                  media={{
                    id: file.id || `media-${index}`,
                    file_url: file.file_url || "",
                    file_type: file.file_type || "application/octet-stream",
                    original_name: file.original_name || "",
                    file_name: file.file_name || "",
                    file_path: file.file_path || "",
                    file_size: file.file_size || 0
                  }}
                  showControls={true}
                  showDownload={false}
                  hideMeta={true}
                />
              ))}
          </div>
          )}

          {/* Content */}
          <BlogClientPage
            htmlContent={htmlContent}
            plainText={post.content || htmlContent.replace(/<[^>]*>/g, '')}
            title={post.title}
            authorName={post.admin?.full_name || post.admin?.username || "Whispr"}
            coverImage={post.cover_image_url || post.image_url || post.featured_image}
          />

          {/* Reactions */}
          <div className="border-t pt-6">
            <Reactions postId={post.id} />
          </div>

          {/* Share Buttons */}
          <div className="border-t pt-6">
            <ShareButtons
              url={`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/blog/${post.slug || post.id}`}
              title={post.title}
              description={post.excerpt || post.seo_description || ""}
            />
          </div>

          {/* Comments */}
          <div className="border-t pt-6">
            <Comments postId={post.id} />
          </div>

          {/* App Banner for Mobile Users */}
          <div className="border-t pt-6 mb-8">
            <AppBanner postId={post.id} postType="post" />
          </div>

          {/* Suggested Posts */}
          <SuggestedPosts postId={post.id} postType={post.type} />

          {/* Copyright Footer */}
          <div className="border-t pt-6">
            <CopyrightFooter
              articleId={post.article_id}
              author={post.admin?.full_name || post.admin?.username || "Anonymous"}
              publishedDate={post.published_at || post.created_at}
              canonicalUrl={`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/blog/${post.slug || post.id}`}
              articleType="post"
            />
          </div>
        </article>
        {/* Adsterra banners below main content */}
        <AdsterraBanner />
      </div>
    </>
  )
}
