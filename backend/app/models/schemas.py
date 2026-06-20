"""
Pydantic 数据模型 — 前后端统一的数据结构
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Literal


# ── 主题输入 ──

class TopicInput(BaseModel):
    raw: str = Field(..., description="用户原始输入", max_length=500)
    persona: Literal["value", "technical", "macro", "retail"] = "value"


class TopicParsed(BaseModel):
    keyword: str
    type: Literal["stock", "indicator", "concept", "event", "free"]
    suggestions: List[str] = Field(..., min_length=3, max_length=5)


class ParseTopicResponse(BaseModel):
    parsed: TopicParsed


# ── 内容卡片 ──

class ContentCard(BaseModel):
    label: str = Field(..., description="卡片标签", max_length=6)
    content: str = Field(..., description="卡片正文", max_length=200)
    style: Literal["highlight", "normal", "tip", "blue", "green", "warning", "danger"] = "normal"


# ── 页面 ──

class CoverPage(BaseModel):
    seriesTag: str = Field(..., max_length=8)
    mainTitle: str = Field(..., max_length=10)
    subtitle: str = Field(..., max_length=15)
    tagline: str = Field(..., max_length=30)


class ContentPage(BaseModel):
    sectionTitle: str = Field(..., max_length=15)
    sectionEn: str = Field(..., max_length=20)
    cards: List[ContentCard] = Field(..., min_length=2, max_length=3)


class CtaPage(BaseModel):
    ctaTitle: str = Field(..., max_length=15)
    ctaBody: str = Field(..., max_length=150)
    tags: List[str] = Field(..., max_length=10)
    nextPreview: str = Field(..., max_length=20)


# ── 完整项目 ──

class ContentProject(BaseModel):
    id: str
    topic: str
    persona: Literal["value", "technical", "macro", "retail"]
    cover: CoverPage
    contentPages: List[ContentPage] = Field(..., min_length=4, max_length=4)
    cta: CtaPage


# ── 请求体 ──

class GenerateContentRequest(BaseModel):
    topic: str = Field(..., max_length=100)
    angle: str = Field(..., max_length=200)
    persona: Literal["value", "technical", "macro", "retail"] = "value"


class RegeneratePageRequest(BaseModel):
    projectId: str
    pageIndex: int = Field(..., ge=0, le=3, description="0=第2页封面后的第一页内容")
    feedback: str = Field(..., max_length=500)


class ExportImagesRequest(BaseModel):
    project: ContentProject


# ── 响应体 ──

class GenerateContentResponse(BaseModel):
    project: ContentProject


class RegeneratePageResponse(BaseModel):
    page: ContentPage


class ExportImagesResponse(BaseModel):
    images: List[str] = Field(..., description="base64 编码的 PNG 图片数组")


# ── 人设配置 ──

class PersonaConfig(BaseModel):
    id: Literal["value", "technical", "macro", "retail"]
    name: str
    description: str
    tonePrompt: str
    exampleText: str


class HealthResponse(BaseModel):
    status: str
    version: str
