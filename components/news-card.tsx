"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, ExternalLink } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { NewsArticle } from "@/lib/types";

interface NewsCardProps {
  article: NewsArticle;
}

// Format the date for display
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NewsCard({ article }: NewsCardProps) {
  const encodedId = encodeURIComponent(article.id);

  return (
    <Card className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow">
      {/* Article Image */}
      <div className="relative aspect-video bg-muted">
        {article.urlToImage ? (
          <Image
            src={article.urlToImage}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <span className="text-muted-foreground text-sm">No image available</span>
          </div>
        )}
      </div>

      <CardHeader className="pb-2">
        {/* Source Badge */}
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary" className="text-xs">
            {article.source.name}
          </Badge>
        </div>
        {/* Article Title */}
        <Link
          href={`/article/${encodedId}`}
          className="hover:underline"
        >
          <h3 className="font-semibold text-base leading-tight line-clamp-2 text-balance">
            {article.title}
          </h3>
        </Link>
      </CardHeader>

      <CardContent className="flex-1">
        {/* Article Description */}
        <p className="text-sm text-muted-foreground line-clamp-3">
          {article.description || "No description available."}
        </p>
      </CardContent>

      <CardFooter className="pt-2 flex items-center justify-between border-t">
        {/* Date */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="size-3" />
          <span>{formatDate(article.publishedAt)}</span>
        </div>
        {/* External Link */}
        <Button variant="ghost" size="sm" asChild>
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="size-3" />
            <span className="sr-only">Read original article</span>
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
