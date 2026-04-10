import { getPublishedPosts, getBlogInfo } from "@/lib/api";
import Link from "next/link";

export const revalidate = 60; // ISR: revalidate every 60s

export default async function HomePage() {
  const [{ posts }, blogInfo] = await Promise.all([
    getPublishedPosts(),
    getBlogInfo(),
  ]);

  return (
    <main className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Hero */}
      <header className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {blogInfo.name}
          </h1>
          {blogInfo.description && (
            <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
              {blogInfo.description}
            </p>
          )}
        </div>
      </header>

      {/* Posts */}
      <section className="mx-auto max-w-3xl px-6 py-12">
        {posts.length === 0 ? (
          <p className="text-center text-neutral-500 dark:text-neutral-400 py-12">
            Nenhum post publicado ainda.
          </p>
        ) : (
          <div className="space-y-12">
            {posts.map((post) => (
              <article key={post.id} className="group">
                {post.cover_image_url && (
                  <Link href={`/${post.slug}`}>
                    <img
                      src={post.cover_image_url}
                      alt={post.cover_image_alt || post.title}
                      className="w-full h-56 object-cover rounded-lg mb-4 
                        transition-transform group-hover:scale-[1.01]"
                    />
                  </Link>
                )}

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

                <h2 className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-white">
                  <Link
                    href={`/${post.slug}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>

                {post.excerpt && (
                  <p className="mt-2 text-neutral-600 dark:text-neutral-400 line-clamp-3">
                    {post.excerpt}
                  </p>
                )}

                {post.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-block rounded-full bg-neutral-100 dark:bg-neutral-800 
                          px-3 py-1 text-xs text-neutral-600 dark:text-neutral-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 py-8">
        <div className="mx-auto max-w-3xl px-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Publicado com{" "}
          <a
            href="https://writtt.blog"
            className="text-blue-600 dark:text-blue-400 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Writtt Blog
          </a>
        </div>
      </footer>
    </main>
  );
}
