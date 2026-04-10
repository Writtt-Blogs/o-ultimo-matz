import { getPublishedPosts, getBlogInfo } from "@/lib/api";

export const revalidate = 3600; // Revalidate sitemap every hour

const BLOG_DOMAIN = process.env.NEXT_PUBLIC_BLOG_DOMAIN || "example.writtt.blog";

export default async function sitemap() {
  const [{ posts }, blogInfo] = await Promise.all([
    getPublishedPosts(1000), // Fetch all published posts
    getBlogInfo(),
  ]);

  const domain = blogInfo.domain || BLOG_DOMAIN;
  const baseUrl = `https://${domain}`;

  const postEntries = posts.map((post) => ({
    url: `${baseUrl}/${post.slug}`,
    lastModified: post.published_at || new Date().toISOString(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    ...postEntries,
  ];
}
