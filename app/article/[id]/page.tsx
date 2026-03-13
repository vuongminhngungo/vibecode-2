"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  User,
  ExternalLink,
  Share2,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { NewsArticle } from "@/lib/types";

// Format date for display
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ArticleSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Skeleton className="h-10 w-32" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-3/4" />
      <div className="flex gap-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-32" />
      </div>
      <Skeleton className="aspect-video w-full rounded-lg" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        // Fetch all news and find the article by ID
        const response = await fetch("/api/news");
        const data = await response.json();
        const decodedId = decodeURIComponent(params.id as string);
        const foundArticle = data.articles?.find(
          (a: NewsArticle) => a.id === decodedId
        );

        if (!foundArticle) {
          // Try war news
          const warResponse = await fetch("/api/war-news");
          const warData = await warResponse.json();
          const warArticle = warData.articles?.find(
            (a: NewsArticle) => a.id === decodedId
          );
          setArticle(warArticle || null);
        } else {
          setArticle(foundArticle);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setArticle(null);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchArticle();
    }
  }, [params.id]);

  // Handle share functionality
  const handleShare = async () => {
    if (article && navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.description || "",
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled or share failed
        console.log("Share cancelled:", err);
      }
    }
  };

  if (loading) {
    return <ArticleSkeleton />;
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <Newspaper className="size-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Article Not Found</h1>
        <p className="text-muted-foreground mb-6">
          The article you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Button variant="outline" onClick={() => router.push("/")}>
          <ArrowLeft className="size-4" />
          Back to Home
        </Button>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" onClick={() => router.back()}>
        <ArrowLeft className="size-4" />
        Back
      </Button>

      {/* Article Header */}
      <header className="space-y-4">
        <Badge variant="secondary">{article.source.name}</Badge>
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-balance">
          {article.title}
        </h1>

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="size-4" />
            <span>{formatDate(article.publishedAt)}</span>
          </div>
          {article.author && (
            <div className="flex items-center gap-1">
              <User className="size-4" />
              <span>{article.author}</span>
            </div>
          )}
        </div>
      </header>

      <Separator />

      {/* Article Image */}
      {article.urlToImage && (
        <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
          <Image
            src={article.urlToImage}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 896px"
            priority
          />
        </div>
      )}

      {/* Article Content */}
      <div className="prose prose-neutral dark:prose-invert max-w-none">
        {article.description && (
          <p className="text-lg text-muted-foreground leading-relaxed">
            {article.description}
          </p>
        )}

        {article.content && (
          <div className="mt-6">
            <p className="leading-relaxed">{article.content}</p>
          </div>
        )}

        {/* Note about full content */}
        <div className="mt-8 p-4 border rounded-lg bg-muted/50">
          <p className="text-sm text-muted-foreground">
            This is a preview of the article. For the full content, please visit
            the original source.
          </p>
        </div>
      </div>

      <Separator />

      {/* Actions */}
      <div className="flex flex-wrap gap-4">
        <Button asChild>
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="size-4" />
            Read Full Article
          </a>
        </Button>
        <Button variant="outline" onClick={handleShare}>
          <Share2 className="size-4" />
          Share
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="size-4" />
            Back to News
          </Link>
        </Button>
      </div>
    </article>
  );
}
