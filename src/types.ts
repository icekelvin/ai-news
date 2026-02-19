export interface ScheduleConfig {
  time: string;
  timezone: string;
}

export interface LanguageConfig {
  allowed: string[];
}

export interface OutputConfig {
  directory: string;
  maxArticlesPerSource: number;
}

export interface KeywordsConfig {
  priority: string[];
}

export interface SourcesConfig {
  enabled: string[];
}

export interface Settings {
  schedule: ScheduleConfig;
  language: LanguageConfig;
  sources: SourcesConfig;
  output: OutputConfig;
  keywords: KeywordsConfig;
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  rssUrl?: string;
  type: 'rss' | 'scrape';
}

export interface Article {
  title: string;
  link: string;
  description: string;
  pubDate: Date;
  source: NewsSource;
  language: string;
  keywords: string[];
  relevanceScore: number;
}

export interface DailyNews {
  date: string;
  articles: Article[];
  generatedAt: Date;
}
