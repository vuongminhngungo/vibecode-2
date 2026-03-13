"use client";

import Link from "next/link";
import Image from "next/image";
import { Calendar, ExternalLink, Newspaper } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { NewsArticle, TimelineGroup } from "@/lib/types";

interface TimelineProps {
  articles: NewsArticle[];
}

// Group articles by date
function groupArticlesByDate(articles: NewsArticle[]): TimelineGroup[] {
  const groups: Record<string, NewsArticle[]> = {};

  articles.forEach((article) => {
    const date = new Date(article.publishedAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(article);
  });

  // Convert to array and sort by date (most recent first)
  return Object.entries(groups)
    .map(([date, articles]) => ({ date, articles }))
    .sort(
      (a, b) =>
        new Date(b.articles[0].publishedAt).getTime() -
        new Date(a.articles[0].publishedAt).getTime()
    );
}

// Format time for display
function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function Timeline({ articles }: TimelineProps) {
  const groups = groupArticlesByDate(articles);

  if (groups.length === 0) {
    return (
      <div className="text-center py-12">
        <Newspaper className="size-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No articles to display in timeline.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <div className="absolute left-4 md:left-8 top-0 bottom-0 w-0.5 bg-border" />

      <div className="space-y-8">
        {groups.map((group) => (
          <div key={group.date} className="relative">
            {/* Date header */}
            <div className="flex items-center gap-4 mb-4">
              <div className="relative z-10 flex items-center justify-center size-8 md:size-16 rounded-full bg-primary text-primary-foreground">
                <Calendar className="size-4 md:size-6" />
              </div>
              <h2 className="text-lg md:text-xl font-semibold">{group.date}</h2>
            </div>

            {/* Articles for this date */}
            <div className="ml-12 md:ml-24 space-y-4">
              {group.articles.map((article) => (
                <TimelineArticle key={article.id} article={article} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TimelineArticle({ article }: { article: NewsArticle }) {
  const encodedId = encodeURIComponent(article.id);

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row gap-4 p-4">
          {/* Image */}
          {article.urlToImage && (
            <div className="relative w-full sm:w-32 h-32 sm:h-24 shrink-0 rounded-md overflow-hidden bg-muted">
              <Image
                src={article.urlToImage}
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 128px"
              />
            </div>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {article.source.name}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatTime(article.publishedAt)}
              </span>
            </div>

            <Link href={`/article/${encodedId}`} className="hover:underline">
              <h3 className="font-semibold text-sm md:text-base line-clamp-2 text-balance">
                {article.title}
              </h3>
            </Link>

            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {article.description || "No description available."}
            </p>

            <div className="flex items-center gap-2 mt-3">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/article/${encodedId}`}>Read More</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-3" />
                  <span className="sr-only">Open original</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
