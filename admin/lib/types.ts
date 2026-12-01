export interface Me {
  id: string;
  phone: string;
  displayName: string;
}

export interface SectionText {
  heading: string;
  body: string;
}

export interface LanguageState {
  language: string;
  summaryStatus: string | null;
  jobStatus: string | null;
  jobError: string | null;
}

export interface GuideItem {
  id: string;
  code: string;
  sourceTitle: string | null;
  createdAt: string;
  languages: LanguageState[];
}

export interface Placement {
  topic: string;
  regionCode: string | null;
  district: string | null;
  cropIds: string[];
}

export interface RegionItem {
  code: string;
  name: string;
}

export interface SummaryBlock {
  id: string;
  documentId: string;
  language: string;
  title: string;
  status: string;
  version: number;
  aiGenerated: boolean;
  reviewNote: string | null;
  publishedBy: string | null;
  publishedAt: string | null;
  sections: SectionText[];
}

export interface JobBlock {
  id: string;
  language: string | null;
  status: string;
  attempts: number;
  lastError: string | null;
  updatedAt: string;
}

export interface GuideDetail {
  id: string;
  code: string;
  sourceTitle: string | null;
  sourceUrl: string | null;
  hasFile: boolean;
  summaries: SummaryBlock[];
  jobs: JobBlock[];
}

export interface SummaryItem {
  id: string;
  documentId: string;
  code: string;
  language: string;
  title: string;
  status: string;
  version: number;
  aiGenerated: boolean;
  updatedAt: string | null;
  publishedBy: string | null;
}

export interface CropItem {
  id: string;
  code: string;
  active: boolean;
  names: Record<string, string>;
}

export interface LanguageItem {
  code: string;
  nativeName: string;
  speechLocale: string;
  enabled: boolean;
}

export interface TitleText {
  language: string;
  title: string;
  description: string;
}

export interface VideoItem {
  id: string;
  code: string;
  expertName: string;
  status: string;
  uploadStatus: string;
  youtubePrivacy: string | null;
  youtubeVideoId: string | null;
  lastError: string | null;
}

export interface VideoDetail extends VideoItem {
  source: string;
  linkedDocumentId: string | null;
  publishedBy: string | null;
  publishedAt: string | null;
  titles: TitleText[];
  cropIds: string[];
  jobs: JobBlock[];
}

export interface Overview {
  summaries: Record<string, number>;
  videos: Record<string, number>;
  reads: number;
  questions: number;
  videoViews: number;
  questionsByLanguage: { language: string; count: number }[];
  unreadGuides: { summaryId: string; code: string; title: string; language: string }[];
}

export interface GuideStat {
  documentId: string;
  code: string;
  title: string;
  language: string;
  reads: number;
  uniqueReaders: number;
}

export interface QuestionStat {
  text: string;
  language: string;
  timesAsked: number;
}

export interface VideoStat {
  videoId: string;
  code: string;
  title: string;
  views: number;
}
