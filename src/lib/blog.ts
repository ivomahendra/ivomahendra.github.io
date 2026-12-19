import type { CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

const generatedCovers: Record<string, { position: string; alt: string }> = {
  "chromadb-vector-store": { position: "0% 0%", alt: "Ilustrasi penyimpanan embedding dan pencarian vektor ChromaDB" },
  "dspy-programmatic-prompt-optimization": { position: "33.333% 0%", alt: "Ilustrasi optimasi prompt dan alur DSPy" },
  "guardrails-ai-output-validation": { position: "66.667% 0%", alt: "Ilustrasi validasi keluaran AI dan perlindungan guardrails" },
  "haystack-modular-rag-pipelines": { position: "100% 0%", alt: "Ilustrasi pipeline RAG modular Haystack" },
  "hybrid-search-dense-sparse-retrieval": { position: "0% 33.333%", alt: "Ilustrasi hybrid search dengan dense dan sparse retrieval" },
  "langgraph-stateful-workflows": { position: "33.333% 33.333%", alt: "Ilustrasi workflow AI stateful dengan LangGraph" },
  "litellm-unified-model-provider": { position: "66.667% 33.333%", alt: "Ilustrasi integrasi berbagai penyedia model melalui LiteLLM" },
  "building-rag-with-python": { position: "100% 33.333%", alt: "Ilustrasi alur pembangunan aplikasi RAG dengan Python" },
  "mlflow-ai-experiment-tracking": { position: "0% 66.667%", alt: "Ilustrasi pelacakan eksperimen dan metrik MLflow" },
  "postgresql-pgvector-vs-qdrant": { position: "33.333% 66.667%", alt: "Ilustrasi perbandingan PostgreSQL pgvector dan Qdrant" },
  "qdrant-vector-search": { position: "66.667% 66.667%", alt: "Ilustrasi pencarian vektor menggunakan Qdrant" },
  "ragas-rag-evaluation": { position: "100% 66.667%", alt: "Ilustrasi evaluasi kualitas retrieval dan jawaban RAG" },
  "sentence-transformers-embeddings": { position: "0% 100%", alt: "Ilustrasi embedding teks dan semantic search" },
};

export function coverForPost(post: BlogPost) {
  if (post.data.cover) {
    return { kind: "image" as const, src: post.data.cover, alt: post.data.coverAlt ?? "" };
  }
  const generated = generatedCovers[post.data.translationKey];
  if (!generated) return null;
  return {
    kind: "sprite" as const,
    src: "/images/blog-cover-sprite.svg",
    position: generated.position,
    alt: generated.alt,
  };
}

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
