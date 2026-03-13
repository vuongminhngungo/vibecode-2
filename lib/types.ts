// News article type from NewsAPI
export interface NewsArticle {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
}

// API response type
export interface NewsAPIResponse {
  status: string;
  totalResults: number;
  articles: NewsArticle[];
}

// Region data for world map
export interface ConflictRegion {
  id: string;
  name: string;
  articleCount: number;
  articles: NewsArticle[];
}

// Timeline event grouping
export interface TimelineGroup {
  date: string;
  articles: NewsArticle[];
}
