import { isAxiosError } from "axios";
import type { Metadata } from "next";
import { api } from "@/app/api/api";
import ArticlePageContent from "@/components/ArticlePage/ArticlePage";

type Props = {
  params: Promise<{ articleId: string }>;
};

const FALLBACK_IMAGE = "/images/seo/article-fallback.jpg";

type ArticleMetadataSource = {
  title: string;
  content: string;
  imageUrl?: string;
  author?: string;
  publishedAt?: string;
  category?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getMetadataBase(): URL {
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return new URL(host ? `https://${host}` : "http://localhost:3000");
}

function parseArticleMetadata(value: unknown): ArticleMetadataSource | null {
  if (!isRecord(value) || typeof value.title !== "string" || !value.title.trim()) {
    return null;
  }

  const owner = isRecord(value.ownerId) ? value.ownerId : undefined;
  const category = isRecord(value.category) ? value.category : undefined;
  const imageUrl =
    typeof value.img === "string" && value.img.trim()
      ? value.img.trim()
      : undefined;
  const publishedAt =
    typeof value.date === "string"
      ? value.date
      : typeof value.createdAt === "string"
        ? value.createdAt
        : undefined;

  return {
    title: value.title.trim(),
    content:
      typeof value.article === "string"
        ? value.article
        : typeof value.content === "string"
          ? value.content
          : "",
    imageUrl,
    author: typeof owner?.name === "string" ? owner.name : undefined,
    publishedAt:
      publishedAt && !Number.isNaN(Date.parse(publishedAt))
        ? new Date(publishedAt).toISOString()
        : undefined,
    category:
      typeof category?.name === "string" ? category.name : undefined,
  };
}

function createDescription(content: string, title: string): string {
  const normalized = content.replace(/\s+/g, " ").trim();
  const description = normalized || `Читайте статтю «${title}» у Щоденцях.`;
  const maxLength = 160;

  return description.length > maxLength
    ? `${description.slice(0, maxLength - 1).trimEnd()}…`
    : description;
}

function resolveImageUrl(imageUrl: string | undefined, metadataBase: URL): string {
  if (imageUrl) {
    try {
      const resolvedUrl = new URL(imageUrl, metadataBase);
      if (resolvedUrl.protocol === "http:" || resolvedUrl.protocol === "https:") {
        return resolvedUrl.toString();
      }
    } catch {
      console.error("Некоректне посилання на обкладинку статті");
    }
  }

  return new URL(FALLBACK_IMAGE, metadataBase).toString();
}

function createFallbackMetadata(metadataBase: URL): Metadata {
  const title = "Стаття | Щоденці";
  const description = "Читайте цікаві історії у Щоденцях.";
  const image = new URL(FALLBACK_IMAGE, metadataBase).toString();

  return {
    metadataBase,
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: {
      type: "article",
      title,
      description,
      siteName: "Щоденці",
      images: [{ url: image, alt: "Щоденці" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { articleId } = await params;
  const metadataBase = getMetadataBase();
  const fallback = createFallbackMetadata(metadataBase);

  if (!/^[a-f\d]{24}$/i.test(articleId)) {
    return fallback;
  }

  if (!process.env.BACKEND_URL) {
    console.error("Не задано BACKEND_URL для metadata статті");
    return fallback;
  }

  let article: ArticleMetadataSource | null;

  try {
    const { data } = await api.get<unknown>(
      `/articles/${encodeURIComponent(articleId)}`,
      { headers: { "Cache-Control": "no-store" } },
    );
    article = parseArticleMetadata(data);
    if (!article) {
      console.error("Некоректна відповідь бекенду для metadata статті", {
        articleId,
      });
      return fallback;
    }
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status !== 400 && status !== 404) {
      console.error("Не вдалося отримати metadata статті", {
        articleId,
        status,
        code: isAxiosError(error) ? error.code : undefined,
      });
    }
    return fallback;
  }

  const title = `${article.title} | Щоденці`;
  const description = createDescription(article.content, article.title);
  const image = resolveImageUrl(article.imageUrl, metadataBase);
  const articlePath = `/articles/${encodeURIComponent(articleId)}`;

  return {
    metadataBase,
    title,
    description,
    alternates: { canonical: articlePath },
    authors: article.author ? [{ name: article.author }] : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      url: articlePath,
      siteName: "Щоденці",
      images: [{ url: image, alt: `Обкладинка статті «${article.title}»` }],
      ...(article.publishedAt && { publishedTime: article.publishedAt }),
      ...(article.category && { section: article.category }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { articleId } = await params;
  return <ArticlePageContent articleId={articleId} />;
}
