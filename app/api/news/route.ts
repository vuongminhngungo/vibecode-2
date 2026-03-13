import { NextResponse } from "next/server";
import type { NewsArticle } from "@/lib/types";

// Generate unique ID for articles
function generateId(article: NewsArticle, index: number): string {
  return `${article.source.name}-${index}-${Date.now()}`;
}

export async function GET() {
  const apiKey = process.env.NEWS_API_KEY;

  // If no API key, return mock data for development
  if (!apiKey) {
    return NextResponse.json({
      status: "ok",
      totalResults: mockArticles.length,
      articles: mockArticles,
    });
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/top-headlines?language=en&pageSize=20&apiKey=${apiKey}`,
      { next: { revalidate: 300 } } // Cache for 5 minutes
    );

    if (!response.ok) {
      throw new Error("Failed to fetch news");
    }

    const data = await response.json();
    
    // Add unique IDs to articles
    const articles = data.articles.map((article: NewsArticle, index: number) => ({
      ...article,
      id: generateId(article, index),
    }));

    return NextResponse.json({
      status: data.status,
      totalResults: data.totalResults,
      articles,
    });
  } catch (error) {
    console.error("News API error:", error);
    return NextResponse.json(
      { status: "error", message: "Failed to fetch news", articles: mockArticles },
      { status: 200 }
    );
  }
}

// Mock data for development/demo purposes
const mockArticles: NewsArticle[] = [
  {
    id: "1",
    title: "Global Summit Addresses Climate Change Concerns",
    description: "World leaders gather to discuss urgent climate action plans and renewable energy initiatives.",
    content: "In a historic gathering, world leaders from over 150 countries convened to address the pressing concerns of climate change...",
    url: "https://example.com/climate-summit",
    urlToImage: "https://images.unsplash.com/photo-1569163139599-0f4517e36f51?w=800",
    publishedAt: new Date().toISOString(),
    source: { id: "global-news", name: "Global News Network" },
    author: "John Smith",
  },
  {
    id: "2",
    title: "Technology Giants Report Record Earnings",
    description: "Major tech companies exceed quarterly expectations amid AI boom.",
    content: "Technology sector continues its strong performance with major companies reporting unprecedented earnings...",
    url: "https://example.com/tech-earnings",
    urlToImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    source: { id: "tech-today", name: "Tech Today" },
    author: "Sarah Johnson",
  },
  {
    id: "3",
    title: "International Peace Talks Resume in Geneva",
    description: "Diplomatic efforts continue as nations seek peaceful resolution to ongoing tensions.",
    content: "Representatives from multiple nations gathered in Geneva for crucial peace negotiations...",
    url: "https://example.com/peace-talks",
    urlToImage: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    source: { id: "world-affairs", name: "World Affairs Daily" },
    author: "Michael Chen",
  },
  {
    id: "4",
    title: "Economic Recovery Shows Promising Signs Globally",
    description: "Markets respond positively to new economic indicators and policy changes.",
    content: "Global markets showed resilience as new economic data suggests stronger recovery than anticipated...",
    url: "https://example.com/economic-recovery",
    urlToImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800",
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    source: { id: "financial-times", name: "Financial Times" },
    author: "Emma Williams",
  },
  {
    id: "5",
    title: "Space Agency Announces New Mars Mission",
    description: "Historic mission to explore Mars surface scheduled for next year.",
    content: "In an exciting announcement, the space agency revealed plans for an ambitious Mars exploration mission...",
    url: "https://example.com/mars-mission",
    urlToImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=800",
    publishedAt: new Date(Date.now() - 14400000).toISOString(),
    source: { id: "science-daily", name: "Science Daily" },
    author: "David Lee",
  },
  {
    id: "6",
    title: "Healthcare Breakthrough: New Treatment Shows Promise",
    description: "Medical researchers announce successful trials for innovative therapy.",
    content: "A groundbreaking new treatment has shown remarkable results in clinical trials...",
    url: "https://example.com/healthcare-breakthrough",
    urlToImage: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=800",
    publishedAt: new Date(Date.now() - 18000000).toISOString(),
    source: { id: "health-news", name: "Health News Today" },
    author: "Dr. Lisa Park",
  },
];
