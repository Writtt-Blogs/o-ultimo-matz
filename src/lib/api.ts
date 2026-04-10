// ═══════════════════════════════════════════════════════════════════════════
// Writtt Blog Template — API Client
// Fetches content from the Writtt Blog Control Plane API
// ═══════════════════════════════════════════════════════════════════════════

const API_URL = process.env.BLOG_API_URL;
const API_KEY = process.env.BLOG_API_KEY;
const TENANT_ID = process.env.BLOG_TENANT_ID;

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content_md: string;
  excerpt: string | null;
  status: string;
  tags: string[];
  category: string | null;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  author_name: string | null;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  og_image_url: string | null;
}

interface BlogInfo {
  name: string;
  description: string | null;
  domain: string;
}

async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL || !API_KEY) {
    throw new Error("Blog API configuration is missing");
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "X-Tenant-ID": TENANT_ID || "",
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

/**
 * Fetches published posts for the blog.
 */
export async function getPublishedPosts(
  limit = 20,
  offset = 0
): Promise<{ posts: BlogPost[]; total: number }> {
  try {
    return await fetchAPI<{ posts: BlogPost[]; total: number }>(
      `/api/public/posts?tenantId=${TENANT_ID}&status=published&limit=${limit}&offset=${offset}`
    );
  } catch (error) {
    console.error("getPublishedPosts error:", error);
    return { posts: [], total: 0 };
  }
}

/**
 * Fetches a single post by slug.
 */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const data = await fetchAPI<{ post: BlogPost }>(
      `/api/public/posts/by-slug?tenantId=${TENANT_ID}&slug=${slug}`
    );
    return data.post;
  } catch (error) {
    console.error("getPostBySlug error:", error);
    return null;
  }
}

/**
 * Fetches blog metadata.
 */
export async function getBlogInfo(): Promise<BlogInfo> {
  try {
    return await fetchAPI<BlogInfo>(`/api/public/blog?tenantId=${TENANT_ID}`);
  } catch (error) {
    console.error("getBlogInfo error:", error);
    // Return dummy data so the build doesn't crash
    return { name: "Meu Blog", description: "", domain: "meublog.writtt.blog" };
  }
}

/**
 * Fetches all post slugs for static generation.
 */
export async function getAllPostSlugs(): Promise<string[]> {
  try {
    const data = await fetchAPI<{ slugs: string[] }>(
      `/api/public/posts/slugs?tenantId=${TENANT_ID}`
    );
    return data.slugs;
  } catch (error) {
    console.error("getAllPostSlugs error:", error);
    return [];
  }
}
