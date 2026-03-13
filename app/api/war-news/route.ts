import { NextResponse } from "next/server";
import type { NewsArticle } from "@/lib/types";

// Keywords to filter war/conflict related news
const WAR_KEYWORDS = [
  "war",
  "military",
  "conflict",
  "invasion",
  "defense",
  "attack",
  "troops",
  "army",
  "battle",
  "combat",
  "missile",
  "strike",
  "bombing",
  "forces",
  "weapons",
];

function generateId(article: NewsArticle, index: number): string {
  return `war-${article.source.name}-${index}-${Date.now()}`;
}

export async function GET() {
  const apiKey = process.env.NEWS_API_KEY;

  // If no API key, return mock war-related data
  if (!apiKey) {
    return NextResponse.json({
      status: "ok",
      totalResults: mockWarArticles.length,
      articles: mockWarArticles,
    });
  }

  try {
    // Search for war-related news using keywords
    const query = WAR_KEYWORDS.slice(0, 5).join(" OR ");
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=30&apiKey=${apiKey}`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch war news");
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
    });
  } catch (error) {
    console.error("War News API error:", error);
    return NextResponse.json(
      { status: "error", message: "Failed to fetch war news", articles: mockWarArticles },
      { status: 200 }
    );
  }
}

// Mock war/conflict data for development
const mockWarArticles: NewsArticle[] = [
  {
    id: "war-1",
    title: "Defense Ministers Meet to Discuss Regional Security",
    description: "Coalition forces coordinate response to ongoing security challenges in the region.",
    content: "Defense ministers from allied nations convened for emergency talks regarding regional security concerns...",
    url: "https://example.com/defense-meeting",
    urlToImage: "https://images.unsplash.com/photo-1580752300992-559f8e65950b?w=800",
    publishedAt: new Date().toISOString(),
    source: { id: "defense-weekly", name: "Defense Weekly" },
    author: "Col. James Wilson (Ret.)",
  },
  {
    id: "war-2",
    title: "Military Operations Continue in Eastern Province",
    description: "Armed forces report progress in securing strategic positions.",
    content: "Military commanders announced continued operations aimed at establishing security in the eastern territories...",
    url: "https://example.com/military-ops",
    urlToImage: "https://images.unsplash.com/photo-1562564055-71e051d33c19?w=800",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    source: { id: "military-times", name: "Military Times" },
    author: "Robert Chang",
  },
  {
    id: "war-3",
    title: "Peace Negotiations Face New Challenges",
    description: "Diplomatic efforts stall as parties disagree on key terms of ceasefire.",
    content: "Peace talks have encountered significant obstacles as negotiating parties remain divided on fundamental issues...",
    url: "https://example.com/peace-challenges",
    urlToImage: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    source: { id: "world-news", name: "World News Network" },
    author: "Maria Santos",
  },
  {
    id: "war-4",
    title: "Humanitarian Corridor Established for Civilian Evacuation",
    description: "International organizations coordinate safe passage for displaced persons.",
    content: "A humanitarian corridor has been successfully established to allow civilians to evacuate from conflict zones...",
    url: "https://example.com/humanitarian-corridor",
    urlToImage: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800",
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    source: { id: "humanitarian-news", name: "Humanitarian News" },
    author: "Dr. Ahmed Hassan",
  },
  {
    id: "war-5",
    title: "NATO Allies Strengthen Eastern Border Defense",
    description: "Alliance members deploy additional forces to bolster regional security.",
    content: "NATO has announced the deployment of additional troops and equipment to strengthen defense capabilities...",
    url: "https://example.com/nato-defense",
    urlToImage: "https://images.unsplash.com/photo-1580752300992-559f8e65950b?w=800",
    publishedAt: new Date(Date.now() - 14400000).toISOString(),
    source: { id: "nato-news", name: "NATO News" },
    author: "Gen. Erik Johansson",
  },
  {
    id: "war-6",
    title: "UN Security Council Calls for Immediate Ceasefire",
    description: "World body urges all parties to halt hostilities and return to negotiations.",
    content: "The United Nations Security Council has passed a resolution calling for an immediate ceasefire...",
    url: "https://example.com/un-ceasefire",
    urlToImage: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800",
    publishedAt: new Date(Date.now() - 18000000).toISOString(),
    source: { id: "un-news", name: "UN News" },
    author: "Victoria Adams",
  },
  {
    id: "war-7",
    title: "Cyber Attacks Target Critical Infrastructure",
    description: "Security agencies warn of increased digital warfare activities.",
    content: "Government cybersecurity agencies have issued warnings about escalating cyber attacks on infrastructure...",
    url: "https://example.com/cyber-attacks",
    urlToImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800",
    publishedAt: new Date(Date.now() - 21600000).toISOString(),
    source: { id: "cyber-defense", name: "Cyber Defense Journal" },
    author: "Alex Thompson",
  },
  {
    id: "war-8",
    title: "Refugee Crisis Worsens as Conflict Continues",
    description: "Millions displaced as fighting intensifies near urban areas.",
    content: "The ongoing conflict has resulted in a humanitarian crisis with millions of people seeking refuge...",
    url: "https://example.com/refugee-crisis",
    urlToImage: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800",
    publishedAt: new Date(Date.now() - 25200000).toISOString(),
    source: { id: "unhcr", name: "UNHCR News" },
    author: "Dr. Fatima Al-Said",
  },
];
