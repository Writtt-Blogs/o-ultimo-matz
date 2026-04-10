import { getBlogInfo, getPublishedPosts } from "@/lib/api";

export const revalidate = 3600;

const BLOG_DOMAIN = process.env.NEXT_PUBLIC_BLOG_DOMAIN || "example.writtt.blog";

export async function GET() {
  const [blogInfo, { posts }] = await Promise.all([
    getBlogInfo(),
    getPublishedPosts(50),
  ]);

  const domain = blogInfo.domain || BLOG_DOMAIN;
  const baseUrl = `https://${domain}`;

  const items = posts
    .map(
      (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${baseUrl}/${post.slug}</link>
      <guid isPermaLink="true">${baseUrl}/${post.slug}</guid>
      <description><![CDATA[${post.excerpt || ""}]]></description>
      <pubDate>${post.published_at ? new Date(post.published_at).toUTCString() : ""}</pubDate>
      ${post.category ? `<category>${post.category}</category>` : ""}
      ${post.author_name ? `<author>${post.author_name}</author>` : ""}
    </item>`
    )
    .join("");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${blogInfo.name}</title>
    <link>${baseUrl}</link>
    <description>${blogInfo.description || ""}</description>
    <language>pt-BR</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
