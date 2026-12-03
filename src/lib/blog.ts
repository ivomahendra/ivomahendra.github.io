import type { CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export function publishedPosts(posts: BlogPost[], lang: "id" | "en") {
  return posts
    .filter((post) => !post.data.draft && post.data.lang === lang)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export function blogPath(lang: "id" | "en", slug: string) {
  return `/${lang}/blog/${slug}/`;
}

export function readingTime(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function formatDate(date: Date, lang: "id" | "en") {
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function excerptText(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}
