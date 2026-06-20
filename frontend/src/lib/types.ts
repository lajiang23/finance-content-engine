/**
 * 财经内容引擎 — TypeScript 类型定义
 * 与后端 Pydantic 模型保持一致
 */

// ── 主题输入 ──

export type PersonaId = 'value' | 'technical' | 'macro' | 'retail';

export interface TopicInput {
  raw: string;
  persona: PersonaId;
}

export interface TopicParsed {
  keyword: string;
  type: 'stock' | 'indicator' | 'concept' | 'event' | 'free';
  suggestions: string[];
}

export interface ParseTopicResponse {
  parsed: TopicParsed;
}

// ── 内容卡片 ──

export type CardStyle = 'highlight' | 'normal' | 'tip' | 'blue' | 'green' | 'warning' | 'danger';

export interface ContentCard {
  label: string;
  content: string;
  style: CardStyle;
}

// ── 页面 ──

export interface CoverPage {
  seriesTag: string;
  mainTitle: string;
  subtitle: string;
  tagline: string;
}

export interface ContentPage {
  sectionTitle: string;
  sectionEn: string;
  cards: ContentCard[];
}

export interface CtaPage {
  ctaTitle: string;
  ctaBody: string;
  tags: string[];
  nextPreview: string;
}

// ── 完整项目 ──

export interface ContentProject {
  id: string;
  topic: string;
  persona: PersonaId;
  cover: CoverPage;
  contentPages: ContentPage[];
  cta: CtaPage;
}

// ── 请求/响应 ──

export interface GenerateContentRequest {
  topic: string;
  angle: string;
  persona: PersonaId;
}

export interface GenerateContentResponse {
  project: ContentProject;
}

export interface RegeneratePageRequest {
  projectId: string;
  pageIndex: number;
  feedback: string;
}

export interface RegeneratePageResponse {
  page: ContentPage;
}

export interface ExportImagesResponse {
  images: string[];
}

// ── 人设 ──

export interface PersonaInfo {
  id: PersonaId;
  name: string;
  description: string;
  icon: string;
}

// ── 生成状态 ──

export type GenerationStep =
  | 'idle'
  | 'parsing'
  | 'generating'
  | 'rendering'
  | 'done'
  | 'error';

export interface GenerationState {
  step: GenerationStep;
  progress: number;    // 0-100
  message: string;
  error?: string;
}
