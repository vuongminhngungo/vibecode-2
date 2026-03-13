import { NextRequest, NextResponse } from "next/server";
import type { NewsArticle } from "@/lib/types";

function generateId(article: NewsArticle, index: number): string {
  return `search-${article.source.name}-${index}-${Date.now()}`;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json(
      { status: "error", message: "Query parameter 'q' is required", articles: [] },
      { status: 400 }
    );
  }

  const apiKey = process.env.NEWS_API_KEY;

  // If no API key, filter mock data
  if (!apiKey) {
    const filteredArticles = mockSearchArticles.filter(
      (article) =>
        article.title.toLowerCase().includes(query.toLowerCase()) ||
        article.description?.toLowerCase().includes(query.toLowerCase())
    );
    return NextResponse.json({
      status: "ok",
      totalResults: filteredArticles.length,
      articles: filteredArticles,
      query,
    });
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=relevancy&pageSize=30&apiKey=${apiKey}`,
      { next: { revalidate: 60 } }
    );

    if (!response.ok) {
      throw new Error("Failed to search news");
    }

    const data = await response.json();
    
    const articles = data.articles.map((article: NewsArticle, index: number) => ({
      ...article,
      id: generateId(article, index),
    }));

    return NextResponse.json({
      status: data.status,
      totalResults: data.totalResults,
      articles,
      query,
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { status: "error", message: "Failed to search news", articles: [], query },
      { status: 200 }
    );
  }
}

// Mock search results for development
const mockSearchArticles: NewsArticle[] = [
  {
    id: "search-1",
    title: "Breaking: Major Policy Changes Announced",
    description: "Government unveils comprehensive reform package affecting multiple sectors.",
    content: "In a landmark announcement, officials detailed sweeping policy changes...",
    url: "https://example.com/policy-changes",
    urlToImage: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800",
    publishedAt: new Date().toISOString(),
    source: { id: "policy-news", name: "Policy News" },
    author: "Jennifer Park",
  },
  {
    id: "search-2",
    title: "Technology Innovation Summit Highlights Future Trends",
    description: "Industry leaders showcase cutting-edge developments in AI and robotics.",
    content: "The annual technology summit brought together innovators from around the world...",
    url: "https://example.com/tech-summit",
    urlToImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    source: { id: "tech-news", name: "Tech News Daily" },
    author: "Marcus Chen",
  },
  {
    id: "search-3",
    title: "Global Markets React to Economic Data",
    description: "Stock indices show mixed performance amid new financial reports.",
    content: "Financial markets displayed varied responses to the latest economic indicators...",
    url: "https://example.com/market-reaction",
    urlToImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    source: { id: "finance-daily", name: "Finance Daily" },
    author: "Sarah Mitchell",
  },
  {
    id: "search-4",
    title: "Climate Conference Sets New Environmental Goals",
    description: "Nations agree on ambitious targets for carbon reduction.",
    content: "World leaders committed to new environmental standards at the climate conference...",
    url: "https://example.com/climate-goals",
    urlToImage: "https://images.unsplash.com/photo-1569163139599-0f4517e36f51?w=800",
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    source: { id: "environment-news", name: "Environmental News" },
    author: "Dr. Green Smith",
  },
];
