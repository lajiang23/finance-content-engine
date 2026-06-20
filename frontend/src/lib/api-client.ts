/**
 * API 客户端 — 封装所有后端请求
 */
import {
  ParseTopicResponse,
  GenerateContentRequest,
  GenerateContentResponse,
  RegeneratePageRequest,
  RegeneratePageResponse,
  ExportImagesResponse,
  ContentProject,
} from './types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `请求失败: ${res.status}`);
  }

  return res.json();
}

/** 解析投资主题 */
export async function parseTopic(raw: string, persona: string): Promise<ParseTopicResponse> {
  return request<ParseTopicResponse>('/parse-topic', {
    method: 'POST',
    body: JSON.stringify({ raw, persona }),
  });
}

/** 生成完整内容 */
export async function generateContent(
  topic: string,
  angle: string,
  persona: string
): Promise<GenerateContentResponse> {
  return request<GenerateContentResponse>('/generate-content', {
    method: 'POST',
    body: JSON.stringify({ topic, angle, persona }),
  });
}

/** 重新生成某一页 */
export async function regeneratePage(
  projectId: string,
  pageIndex: number,
  feedback: string
): Promise<RegeneratePageResponse> {
  return request<RegeneratePageResponse>('/regenerate-page', {
    method: 'POST',
    body: JSON.stringify({ projectId, pageIndex, feedback }),
  });
}

/** 导出轮播图图片（base64 数组） */
export async function exportImages(project: ContentProject): Promise<ExportImagesResponse> {
  return request<ExportImagesResponse>('/export-images', {
    method: 'POST',
    body: JSON.stringify({ project }),
  });
}

/** 健康检查 */
export async function healthCheck(): Promise<{ status: string; version: string }> {
  return request('/health');
}
