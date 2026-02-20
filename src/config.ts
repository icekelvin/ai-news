import * as fs from 'fs';
import * as path from 'path';
import { Settings, NewsSource } from './types';

const DEFAULT_SETTINGS: Settings = {
  schedule: {
    time: '07:00',
    timezone: 'local'
  },
  language: {
    allowed: ['en', 'zh']
  },
  sources: {
    enabled: [
      'marktechpost',
      'towards-data-science',
      'openai-blog',
      'mit-technology-review',
      'ars-technica',
      'huggingface-blog',
      'kdnuggets',
      '36kr',
      'jiqizhixin',
      'qbitai'
    ]
  },
  output: {
    directory: './output',
    maxArticlesPerSource: 15
  },
  keywords: {
    priority: [
      // English keywords
      'agentic ai',
      'autonomous agents',
      'ai agents',
      'llm agents',
      'multi-agent',
      'agent framework',
      'developer',
      'software development',
      'coding assistant',
      // Chinese keywords (中文关键词)
      '智能体',
      '自主智能体',
      'AI智能体',
      '大模型',
      '多智能体',
      '智能体框架',
      '开发者',
      '软件开发',
      '编程助手',
      '人工智能',
      '机器学习'
    ]
  }
};

export const NEWS_SOURCES: NewsSource[] = [
  {
    id: 'marktechpost',
    name: 'MarkTechPost',
    url: 'https://www.marktechpost.com',
    rssUrl: 'https://www.marktechpost.com/feed',
    type: 'rss'
  },
  {
    id: 'towards-data-science',
    name: 'Towards Data Science',
    url: 'https://towardsdatascience.com',
    rssUrl: 'https://towardsdatascience.com/feed',
    type: 'rss'
  },
  {
    id: 'openai-blog',
    name: 'OpenAI Blog',
    url: 'https://openai.com/blog',
    rssUrl: 'https://openai.com/blog/rss.xml',
    type: 'rss'
  },
  {
    id: 'mit-technology-review',
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com',
    rssUrl: 'https://www.technologyreview.com/feed/',
    type: 'rss'
  },
  {
    id: 'ars-technica',
    name: 'Ars Technica',
    url: 'https://arstechnica.com',
    rssUrl: 'https://feeds.arstechnica.com/arstechnica/index',
    type: 'rss'
  },
  {
    id: 'huggingface-blog',
    name: 'Hugging Face Blog',
    url: 'https://huggingface.co/blog',
    rssUrl: 'https://huggingface.co/blog/feed.xml',
    type: 'rss'
  },
  {
    id: 'kdnuggets',
    name: 'KDnuggets',
    url: 'https://www.kdnuggets.com',
    rssUrl: 'https://www.kdnuggets.com/feed',
    type: 'rss'
  },
  {
    id: 'ieee-spectrum',
    name: 'IEEE Spectrum',
    url: 'https://spectrum.ieee.org',
    rssUrl: 'https://spectrum.ieee.org/rss',
    type: 'rss'
  },
  // Chinese AI News Sources
  {
    id: '36kr',
    name: '36氪 (36Kr)',
    url: 'https://36kr.com',
    rssUrl: 'https://36kr.com/feed',
    type: 'rss'
  },
  {
    id: 'jiqizhixin',
    name: '机器之心 (Jiqizhixin)',
    url: 'https://www.jiqizhixin.com',
    rssUrl: 'https://www.jiqizhixin.com/rss',
    type: 'rss'
  },
  {
    id: 'qbitai',
    name: '量子位 (QbitAI)',
    url: 'https://www.qbitai.com',
    rssUrl: 'https://www.qbitai.com/feed',
    type: 'rss'
  }
];

function validateTimeFormat(time: string): boolean {
  return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
}

function isValidTimezone(timezone: string): boolean {
  // Special cases for built-in options
  if (timezone === 'local' || timezone === 'UTC') {
    return true;
  }

  // Check if IANA timezone is valid
  try {
    // Try to format a date in the timezone - will throw if invalid
    new Intl.DateTimeFormat('en-US', { timeZone: timezone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function getTimezoneDisplay(timezone: string): string {
  if (timezone === 'local') {
    try {
      const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return `local time (${localTimezone})`;
    } catch {
      return 'local time';
    }
  }
  return timezone === 'UTC' ? 'UTC' : timezone;
}

export function loadSettings(): Settings {
  const configPath = path.join(process.cwd(), 'config', 'settings.json');

  if (!fs.existsSync(configPath)) {
    console.log('Config file not found, using defaults');
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, JSON.stringify(DEFAULT_SETTINGS, null, 2));
    return DEFAULT_SETTINGS;
  }

  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    const settings = JSON.parse(content) as Settings;

    // Validate schedule time format
    if (!validateTimeFormat(settings.schedule?.time)) {
      console.warn(`Invalid schedule time format: ${settings.schedule?.time}, using default 07:00`);
      settings.schedule.time = '07:00';
    }

    // Validate timezone
    if (settings.schedule?.timezone && !isValidTimezone(settings.schedule.timezone)) {
      console.warn(`Invalid timezone: ${settings.schedule.timezone}, falling back to UTC`);
      settings.schedule.timezone = 'UTC';
    }

    // Log schedule information
    if (settings.schedule) {
      const tzDisplay = getTimezoneDisplay(settings.schedule.timezone || 'local');
      console.log(`Schedule configured: ${settings.schedule.time} ${tzDisplay}`);
    }

    // Ensure all required fields exist
    return {
      schedule: { ...DEFAULT_SETTINGS.schedule, ...settings.schedule },
      language: { ...DEFAULT_SETTINGS.language, ...settings.language },
      sources: { ...DEFAULT_SETTINGS.sources, ...settings.sources },
      output: { ...DEFAULT_SETTINGS.output, ...settings.output },
      keywords: { ...DEFAULT_SETTINGS.keywords, ...settings.keywords }
    };
  } catch (error) {
    console.error('Error loading settings:', error);
    console.log('Using default settings');
    return DEFAULT_SETTINGS;
  }
}

export function getEnabledSources(settings: Settings): NewsSource[] {
  return NEWS_SOURCES.filter(source =>
    settings.sources.enabled.includes(source.id)
  );
}
