import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { publishedPosts, blogPath } from "../lib/blog";

const site = "https://ivomahendra.github.io";
function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}
export const GET: APIRoute = async () => {
  const all = await getCollection("blog");
  const posts = [...publishedPosts(all, "id"), ...publishedPosts(all, "en")]
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
  const items = posts.map((post) => `
    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${site}${blogPath(post.data.lang, post.data.slug)}</link>
      <guid>${site}${blogPath(post.data.lang, post.data.slug)}</guid>
      <description>${escapeXml(post.data.description)}</description>
      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>
      <category>${escapeXml(post.data.category)}</category>
    </item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Ivo Mahendra — Blog</title><link>${site}</link>
<description>Articles about web development and software engineering.</description>
${items}
</channel></rss>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
