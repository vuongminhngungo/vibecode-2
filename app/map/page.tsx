"use client";

import { useState, useEffect } from "react";
import { Map, AlertCircle, Shield, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WorldMap } from "@/components/world-map";
import { NewsCard } from "@/components/news-card";
import type { NewsArticle } from "@/lib/types";

// Region to country name mapping for filtering
const REGION_NAMES: Record<string, string[]> = {
  UKR: ["ukraine", "ukrainian", "kyiv", "kiev"],
  RUS: ["russia", "russian", "moscow", "kremlin"],
  ISR: ["israel", "israeli", "tel aviv", "jerusalem"],
  PSE: ["palestine", "palestinian", "gaza", "west bank"],
  SYR: ["syria", "syrian", "damascus"],
  YEM: ["yemen", "yemeni", "sanaa"],
  SDN: ["sudan", "sudanese", "khartoum"],
  MMR: ["myanmar", "burmese", "rangoon"],
  AFG: ["afghanistan", "afghan", "kabul", "taliban"],
  IRQ: ["iraq", "iraqi", "baghdad"],
  LBY: ["libya", "libyan", "tripoli"],
  ETH: ["ethiopia", "ethiopian", "addis ababa"],
};

export default function MapPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWarNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/war-news");
      const data = await response.json();

      if (data.status === "error" && !data.articles?.length) {
        setError(data.message || "Failed to fetch news");
      } else {
        setArticles(data.articles || []);
      }
    } catch (err) {
      setError("Failed to fetch news. Please try again.");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarNews();
  }, []);

  // Filter articles when region is selected
  useEffect(() => {
    if (!selectedRegion) {
      setFilteredArticles([]);
      return;
    }

    const keywords = REGION_NAMES[selectedRegion.id] || [];
    const filtered = articles.filter((article) =>
      keywords.some(
        (keyword) =>
          article.title.toLowerCase().includes(keyword) ||
          article.description?.toLowerCase().includes(keyword)
      )
    );
    setFilteredArticles(filtered);
  }, [selectedRegion, articles]);

  const handleRegionClick = (regionId: string, regionName: string) => {
    if (selectedRegion?.id === regionId) {
      setSelectedRegion(null);
    } else {
      setSelectedRegion({ id: regionId, name: regionName });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-10 rounded-lg bg-primary text-primary-foreground">
            <Map className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-balance">
              World Conflict Map
            </h1>
            <p className="text-muted-foreground mt-1">
              Visualize global conflict regions and related news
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

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* World Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Global Conflict Regions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="aspect-[2/1] w-full rounded-lg" />
          ) : (
            <WorldMap onRegionClick={handleRegionClick} />
          )}
          <p className="text-sm text-muted-foreground mt-4">
            Click on highlighted regions to view related news articles. Zoom and
            pan to explore the map.
          </p>
        </CardContent>
      </Card>

      {/* Selected Region News */}
      {selectedRegion && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                News from {selectedRegion.name}
                <Badge variant="secondary">{filteredArticles.length} articles</Badge>
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRegion(null)}
              >
                Clear selection
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {filteredArticles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredArticles.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  No articles found for {selectedRegion.name}.
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try selecting a different region or refresh the news.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {!selectedRegion && (
        <div className="text-center py-8 border-2 border-dashed rounded-lg">
          <Map className="size-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Select a highlighted region on the map to view related news articles
          </p>
        </div>
      )}
    </div>
  );
}
