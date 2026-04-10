import { getPostBySlug, getAllPostSlugs, getBlogInfo } from "@/lib/api";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Metadata } from "next";

export const revalidate = 60;

// ── Static Generation ──────────────────────────────────────────────────────
export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

// ── SEO Metadata ───────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post não encontrado" };

  const blogInfo = await getBlogInfo();

  return {
    title: post.meta_title || `${post.title} — ${blogInfo.name}`,
    description: post.meta_description || post.excerpt || undefined,
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt || undefined,
      type: "article",
      publishedTime: post.published_at || undefined,
      images: post.og_image_url
        ? [{ url: post.og_image_url }]
        : post.cover_image_url
          ? [{ url: post.cover_image_url }]
          : undefined,
    },
    alternates: {
      canonical: `https://${blogInfo.domain}/${slug}`,
    },
  };
}

// ── Page Component ─────────────────────────────────────────────────────────
export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white dark:bg-neutral-950">
      <article className="mx-auto max-w-3xl px-6 py-16">
        {/* Header */}
        <header>
          <div className="flex items-center gap-3 text-sm text-neutral-500 dark:text-neutral-400">
            {post.published_at && (
              <time dateTime={post.published_at}>
                {new Date(post.published_at).toLocaleDateString("pt-BR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            )}
            {post.category && (
              <>
                <span>·</span>
                <span>{post.category}</span>
              </>
            )}
          </div>

          <h1 className="mt-4 text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {post.title}
          </h1>

          {post.author_name && (
            <p className="mt-3 text-neutral-600 dark:text-neutral-400">
              Por {post.author_name}
            </p>
          )}
        </header>

        {/* Cover Image */}
        {post.cover_image_url && (
          <img
            src={post.cover_image_url}
            alt={post.cover_image_alt || post.title}
            className="w-full h-72 object-cover rounded-lg mt-8"
          />
        )}

        {/* Content */}
        <div className="mt-10 prose prose-lg prose-neutral dark:prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {post.content_md}
          </ReactMarkdown>
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-neutral-200 dark:border-neutral-800 pt-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block rounded-full bg-neutral-100 dark:bg-neutral-800 
                  px-3 py-1 text-sm text-neutral-600 dark:text-neutral-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Navigation */}
        <nav className="mt-12 border-t border-neutral-200 dark:border-neutral-800 pt-6">
          <a
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
          >
            ← Voltar para o blog
          </a>
        </nav>
      </article>
    </main>
  );
}
