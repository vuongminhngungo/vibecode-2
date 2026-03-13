"use client";

import { useEffect, useState } from "react";
import { RefreshCw, AlertCircle, Shield, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { NewsCard } from "@/components/news-card";
import { NewsGridSkeleton } from "@/components/news-skeleton";
import type { NewsArticle } from "@/lib/types";

// War-related keyword filters
const FILTER_KEYWORDS = [
  "war",
  "military",
  "conflict",
  "invasion",
  "defense",
  "attack",
  "troops",
  "missile",
  "combat",
];

export default function WarPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const fetchWarNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/war-news");
      const data = await response.json();

      if (data.status === "error" && !data.articles?.length) {
        setError(data.message || "Failed to fetch war news");
      } else {
        setArticles(data.articles || []);
      }
    } catch (err) {
      setError("Failed to fetch war news. Please try again.");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarNews();
  }, []);

  // Toggle filter keyword
  const toggleFilter = (keyword: string) => {
    setActiveFilters((prev) =>
      prev.includes(keyword)
        ? prev.filter((k) => k !== keyword)
        : [...prev, keyword]
    );
  };

  // Filter articles based on active keywords
  const filteredArticles =
    activeFilters.length === 0
      ? articles
      : articles.filter((article) =>
          activeFilters.some(
            (keyword) =>
              article.title.toLowerCase().includes(keyword.toLowerCase()) ||
              article.description?.toLowerCase().includes(keyword.toLowerCase())
          )
        );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-10 rounded-lg bg-destructive text-white">
            <Shield className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-balance">
              War & Conflict News
            </h1>
            <p className="text-muted-foreground mt-1">
              Dedicated coverage of military conflicts and defense news
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchWarNews}
          disabled={loading}
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Keyword Filters */}
      <div className="flex flex-col gap-3 p-4 border rounded-lg bg-card">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filter by keyword:</span>
          {activeFilters.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => setActiveFilters([])}
            >
              Clear all
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTER_KEYWORDS.map((keyword) => (
            <Badge
              key={keyword}
              variant={activeFilters.includes(keyword) ? "default" : "outline"}
              className="cursor-pointer select-none"
              onClick={() => toggleFilter(keyword)}
            >
              {keyword}
            </Badge>
          ))}
        </div>
        {activeFilters.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Showing {filteredArticles.length} of {articles.length} articles
          </p>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* News Grid */}
      {loading ? (
        <NewsGridSkeleton count={6} />
      ) : filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Shield className="size-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            {activeFilters.length > 0
              ? "No articles match the selected filters."
              : "No war-related articles found."}
          </p>
          {activeFilters.length > 0 && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setActiveFilters([])}
            >
              Clear Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
