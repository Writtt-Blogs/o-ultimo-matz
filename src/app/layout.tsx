import type { Metadata } from "next";
import "./globals.css";

const BLOG_NAME = process.env.NEXT_PUBLIC_BLOG_NAME || "Writtt Blog";
const BLOG_DOMAIN = process.env.NEXT_PUBLIC_BLOG_DOMAIN || "example.writtt.blog";

export const metadata: Metadata = {
  title: {
    default: BLOG_NAME,
    template: `%s — ${BLOG_NAME}`,
  },
  description: `${BLOG_NAME} — Powered by Writtt Blog`,
  metadataBase: new URL(`https://${BLOG_DOMAIN}`),
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
        {children}
      </body>
    </html>
  );
}
