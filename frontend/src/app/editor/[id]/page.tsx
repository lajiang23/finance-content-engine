'use client';

/**
 * 内容编辑器 — 左侧轮播图预览 + 右侧文案编辑
 */
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ContentProject, ContentPage, ContentCard } from '@/lib/types';
import { PAGE_STRUCTURE } from '@/lib/constants';
import { exportImages } from '@/lib/api-client';

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<ContentProject | null>(null);
  const [activePage, setActivePage] = useState(0); // 0-5
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  // 从 sessionStorage 加载项目数据
  useEffect(() => {
    const stored = sessionStorage.getItem('currentProject');
    if (stored) {
      try {
        setProject(JSON.parse(stored));
      } catch {
        setProject(null);
      }
    }
  }, []);

  if (!project) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary mb-4">没有找到项目数据</p>
          <button
            onClick={() => router.push('/')}
            className="text-gold underline"
          >
            返回首页
          </button>
        </div>
      </main>
    );
  }

  /** 更新单张卡片 */
  const updateCard = (pageIndex: number, cardIndex: number, field: 'label' | 'content', value: string) => {
    setProject((prev) => {
      if (!prev) return prev;
      const updated = { ...prev };
      if (pageIndex === 0) {
        // 封面页
        const cover = { ...updated.cover };
        if (field === 'content' && cardIndex === 0) (cover as any).tagline = value;
        updated.cover = cover;
      } else if (pageIndex >= 1 && pageIndex <= 4) {
        const pages = [...updated.contentPages];
        const cards = [...pages[pageIndex - 1].cards];
        cards[cardIndex] = { ...cards[cardIndex], [field]: value };
        pages[pageIndex - 1] = { ...pages[pageIndex - 1], cards };
        updated.contentPages = pages;
      } else {
        // CTA
        const cta = { ...updated.cta };
        if (field === 'content') (cta as any).ctaBody = value;
        updated.cta = cta;
      }
      return updated;
    });
  };

  /** 导出下载 */
  const handleExport = async () => {
    if (!project) return;
    setIsExporting(true);
    setExportError('');

    try {
      const res = await exportImages(project);
      sessionStorage.setItem('exportImages', JSON.stringify(res.images));
      sessionStorage.setItem('exportProject', JSON.stringify(project));
      router.push(`/export/${project.id}`);
    } catch (err: any) {
      setExportError(err.message || '导出失败');
      setIsExporting(false);
    }
  };

  return (
    <main className="min-h-screen flex">
      {/* 顶部导航 */}
      <div className="fixed top-0 left-0 right-0 h-12 bg-bg-card border-b border-[#1e2a3a] flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/')} className="text-text-muted hover:text-text-primary text-sm">
            ← 返回
          </button>
          <span className="text-text-muted">|</span>
          <span className="text-text-primary text-sm font-medium">{project.topic}</span>
          <span className="text-xs text-text-muted">· {PAGE_STRUCTURE[activePage].label}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              sessionStorage.setItem('currentProject', JSON.stringify(project));
              alert('内容已保存到本地缓存');
            }}
            className="text-xs text-text-muted hover:text-text-primary px-3 py-1 rounded border border-[#1e2a3a]"
          >
            保存草稿
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="text-xs bg-gold text-black font-semibold px-4 py-2 rounded hover:bg-[#c49a3f] transition-colors disabled:opacity-50"
          >
            {isExporting ? '渲染中…' : '导出下载 →'}
          </button>
        </div>
      </div>

      {/* 主体：左右分栏 */}
      <div className="flex w-full mt-12" style={{ height: 'calc(100vh - 48px)' }}>
        {/* 左侧：轮播图预览 */}
        <div className="w-[480px] flex-shrink-0 bg-bg-deep border-r border-[#1e2a3a] flex flex-col items-center py-6 overflow-y-auto">
          {/* 页面选择器 */}
          <div className="flex gap-1 mb-6">
            {PAGE_STRUCTURE.map((p) => (
              <button
                key={p.index}
                onClick={() => setActivePage(p.index)}
                className={`text-xs px-3 py-1.5 rounded transition-colors ${
                  activePage === p.index
                    ? 'bg-gold text-black font-medium'
                    : 'bg-bg-surface text-text-muted hover:text-text-primary'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 预览卡片 */}
          <PagePreview project={project} pageIndex={activePage} />
        </div>

        {/* 右侧：内容编辑 */}
        <div className="flex-1 bg-bg-surface overflow-y-auto p-6">
          <PageEditor
            project={project}
            pageIndex={activePage}
            onUpdateCard={updateCard}
          />
        </div>
      </div>

      {exportError && (
        <div className="fixed bottom-4 right-4 bg-[#1f1115] border border-red/30 text-red text-sm px-4 py-3 rounded-lg">
          {exportError}
          <button onClick={() => setExportError('')} className="ml-2 underline">关闭</button>
        </div>
      )}
    </main>
  );
}

// ── 轮播图预览组件 ──

function PagePreview({ project, pageIndex }: { project: ContentProject; pageIndex: number }) {
  const scale = 0.55; // 预览缩放
  const w = 600 * scale;
  const h = 800 * scale;

  if (pageIndex === 0) {
    // 封面预览
    return (
      <div
        className="bg-bg-deep rounded-lg overflow-hidden shadow-2xl border border-[#1e2a3a]"
        style={{ width: w, height: h }}
      >
        <div className="p-6 flex flex-col justify-center h-full" style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 600, height: 800 }}>
          <span className="inline-block px-3 py-1 border border-gold rounded text-xs text-gold tracking-wider mb-4">
            {project.cover.seriesTag}
          </span>
          <h1 className="text-[42px] font-bold text-text-primary leading-tight font-heading mb-3">
            {project.cover.mainTitle}
          </h1>
          <div className="gold-line mb-4" />
          <p className="text-lg text-gold font-medium mb-3">{project.cover.subtitle}</p>
          <p className="text-sm text-text-secondary max-w-xs">{project.cover.tagline}</p>
        </div>
      </div>
    );
  }

  if (pageIndex >= 1 && pageIndex <= 4) {
    const page = project.contentPages[pageIndex - 1];
    return (
      <div
        className="bg-bg-deep rounded-lg overflow-hidden shadow-2xl border border-[#1e2a3a] p-6"
        style={{ width: w, height: h }}
      >
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 600, height: 800 }}>
          <span className="text-[10px] text-text-muted uppercase tracking-widest block mb-1">{page.sectionEn}</span>
          <h2 className="text-xl font-bold text-text-primary mb-3 font-heading">{page.sectionTitle}</h2>
          <div className="gold-line mb-4" />
          {page.cards.map((card, i) => (
            <div key={i} className={`card-${card.style} p-3 rounded mb-3`}>
              <div className="text-[10px] text-gold uppercase tracking-wider mb-1">{card.label}</div>
              <div className="text-xs text-[#c8cdd8] leading-relaxed whitespace-pre-line">{card.content}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // CTA 预览
  return (
    <div
      className="bg-bg-deep rounded-lg overflow-hidden shadow-2xl border border-[#1e2a3a] p-6"
      style={{ width: w, height: h }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 600, height: 800 }}>
        <h2 className="text-2xl font-bold text-gold mb-3 font-heading">{project.cta.ctaTitle}</h2>
        <div className="gold-line mb-4" />
        <p className="text-sm text-text-secondary mb-4 whitespace-pre-line">{project.cta.ctaBody}</p>
        <div className="flex flex-wrap gap-1 mb-4">
          {project.cta.tags.map((t, i) => (
            <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-bg-surface text-text-muted">{t}</span>
          ))}
        </div>
        <div className="bg-bg-card border border-[#1e2a3a] rounded p-3">
          <span className="text-[10px] text-text-muted uppercase tracking-wider block">下期预告</span>
          <p className="text-sm text-text-primary mt-1">{project.cta.nextPreview}</p>
        </div>
      </div>
    </div>
  );
}

// ── 内容编辑器组件 ──

function PageEditor({
  project,
  pageIndex,
  onUpdateCard,
}: {
  project: ContentProject;
  pageIndex: number;
  onUpdateCard: (pageIndex: number, cardIndex: number, field: 'label' | 'content', value: string) => void;
}) {
  if (pageIndex === 0) {
    // 封面编辑
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">✏️ 编辑封面</h3>
        <EditorField label="系列标签" value={project.cover.seriesTag} onChange={(v) => {
          // 简单处理：直接修改 project
          project.cover.seriesTag = v;
        }} maxLength={8} />
        <EditorField label="主标题" value={project.cover.mainTitle} onChange={(v) => { project.cover.mainTitle = v; }} maxLength={10} />
        <EditorField label="副标题" value={project.cover.subtitle} onChange={(v) => { project.cover.subtitle = v; }} maxLength={15} />
        <EditorField label="吸引语" value={project.cover.tagline} onChange={(v) => { project.cover.tagline = v; }} maxLength={30} isTextarea />
      </div>
    );
  }

  if (pageIndex >= 1 && pageIndex <= 4) {
    const page = project.contentPages[pageIndex - 1];
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">
          ✏️ 编辑内容页 {pageIndex + 1} — {page.sectionTitle}
        </h3>
        <EditorField
          label="页面标题"
          value={page.sectionTitle}
          onChange={(v) => { page.sectionTitle = v; }}
          maxLength={15}
        />
        <EditorField
          label="英文标题"
          value={page.sectionEn}
          onChange={(v) => { page.sectionEn = v; }}
          maxLength={20}
        />
        <div className="border-t border-[#1e2a3a] pt-4">
          <label className="text-xs text-text-muted uppercase tracking-wider mb-3 block">知识卡片</label>
          {page.cards.map((card, ci) => (
            <div key={ci} className="mb-4 bg-bg-card rounded-lg p-4 border border-[#1e2a3a]">
              <div className="flex gap-3 mb-2">
                <input
                  type="text"
                  value={card.label}
                  onChange={(e) => onUpdateCard(pageIndex, ci, 'label', e.target.value)}
                  maxLength={6}
                  className="w-24 bg-bg-surface border border-[#1e2a3a] rounded px-2 py-1 text-xs text-gold focus:outline-none focus:border-gold"
                  placeholder="标签"
                />
                <select
                  value={card.style}
                  onChange={(e) => onUpdateCard(pageIndex, ci, 'style', e.target.value)}
                  className="bg-bg-surface border border-[#1e2a3a] rounded px-2 py-1 text-xs text-text-secondary focus:outline-none"
                >
                  <option value="highlight">highlight — 核心公式</option>
                  <option value="normal">normal — 正文</option>
                  <option value="tip">tip — 实操建议</option>
                  <option value="blue">blue — 正面论述</option>
                  <option value="green">green — 正确做法</option>
                  <option value="warning">warning — 注意</option>
                  <option value="danger">danger — 风险</option>
                </select>
              </div>
              <textarea
                value={card.content}
                onChange={(e) => onUpdateCard(pageIndex, ci, 'content', e.target.value)}
                maxLength={200}
                rows={4}
                className="w-full bg-bg-surface border border-[#1e2a3a] rounded px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-gold resize-none"
                placeholder="卡片内容…（✋ 开头标记填空位）"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // CTA 编辑
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-text-primary">✏️ 编辑 CTA 结尾</h3>
      <EditorField label="总结金句" value={project.cta.ctaTitle} onChange={(v) => { project.cta.ctaTitle = v; }} maxLength={15} />
      <EditorField label="总结正文" value={project.cta.ctaBody} onChange={(v) => { project.cta.ctaBody = v; }} maxLength={150} isTextarea rows={3} />
      <EditorField
        label="话题标签（逗号分隔）"
        value={project.cta.tags.join(', ')}
        onChange={(v) => { project.cta.tags = v.split(',').map(t => t.trim()).filter(Boolean); }}
      />
      <EditorField label="下期预告" value={project.cta.nextPreview} onChange={(v) => { project.cta.nextPreview = v; }} maxLength={20} />
    </div>
  );
}

// ── 通用编辑字段 ──

function EditorField({
  label,
  value,
  onChange,
  maxLength,
  isTextarea,
  rows = 2,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
  isTextarea?: boolean;
  rows?: number;
}) {
  const isFill = value.includes('✋');

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs text-text-muted">{label}</label>
        {isFill && <span className="text-xs text-[#f59e0b]">⚠ 填空位</span>}
        {maxLength && (
          <span className={`text-xs ${value.length > maxLength ? 'text-red' : 'text-text-muted'}`}>
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      {isTextarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          maxLength={maxLength}
          className={`w-full bg-bg-card border rounded px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-gold resize-none ${
            isFill ? 'border-[#f59e0b]/30' : 'border-[#1e2a3a]'
          }`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          className={`w-full bg-bg-card border rounded px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-gold ${
            isFill ? 'border-[#f59e0b]/30' : 'border-[#1e2a3a]'
          }`}
        />
      )}
    </div>
  );
}
