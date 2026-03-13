"use client";

import { useState, useCallback } from "react";
import { Search, AlertCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { NewsCard } from "@/components/news-card";
import { NewsGridSkeleton } from "@/components/news-skeleton";
import type { NewsArticle } from "@/lib/types";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query.trim())}`
      );
      const data = await response.json();

      if (data.status === "error") {
        setError(data.message || "Failed to search news");
        setArticles([]);
      } else {
        setArticles(data.articles || []);
      }
    } catch (err) {
      setError("Failed to search. Please try again.");
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-10 rounded-lg bg-primary text-primary-foreground">
          <Search className="size-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-balance">
            Search News
          </h1>
          <p className="text-muted-foreground mt-1">
            Search global news by keyword
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex gap-2 max-w-xl">
        <Input
          type="search"
          placeholder="Enter keywords to search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
        <Button onClick={handleSearch} disabled={loading || !query.trim()}>
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Search className="size-4" />
          )}
          Search
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {loading ? (
        <NewsGridSkeleton count={6} />
      ) : hasSearched ? (
        articles.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground">
              Found {articles.length} result{articles.length !== 1 ? "s" : ""} for{" "}
              <span className="font-medium text-foreground">&quot;{query}&quot;</span>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <Search className="size-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No results found for &quot;{query}&quot;
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try different keywords or check your spelling
            </p>
          </div>
        )
      ) : (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <Search className="size-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Enter a keyword to search for news articles
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Try searching for topics like &quot;climate&quot;, &quot;technology&quot;, or &quot;politics&quot;
          </p>
        </div>
      )}
    </div>
  );
}
