'use client';

/**
 * 导出下载页 — 6 张 PNG 预览 + 文案复制 + ZIP 下载
 */
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ContentProject } from '@/lib/types';

export default function ExportPage() {
  const router = useRouter();
  const [images, setImages] = useState<string[]>([]);
  const [project, setProject] = useState<ContentProject | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedImages = sessionStorage.getItem('exportImages');
    const storedProject = sessionStorage.getItem('exportProject');
    if (storedImages && storedProject) {
      try {
        setImages(JSON.parse(storedImages));
        setProject(JSON.parse(storedProject));
      } catch {
        // ignore
      }
    }
  }, []);

  if (!project || images.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary mb-4">没有找到导出数据</p>
          <button onClick={() => router.push('/')} className="text-gold underline">
            返回首页
          </button>
        </div>
      </main>
    );
  }

  /** 下载单张 PNG */
  const downloadImage = (index: number) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${images[index]}`;
    link.download = `page_${index + 1}.png`;
    link.click();
  };

  /** 下载全部 ZIP（用 JSZip 或逐张下载） */
  const downloadAll = () => {
    images.forEach((_, i) => {
      setTimeout(() => downloadImage(i), i * 300);
    });
  };

  /** 复制文案 */
  const copyText = () => {
    const text = buildCopyText(project);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const PAGE_LABELS = ['封面', '第1页', '第2页', '第3页', '第4页', '结尾'];

  return (
    <main className="min-h-screen bg-bg-deep">
      {/* 顶部导航 */}
      <div className="h-12 bg-bg-card border-b border-[#1e2a3a] flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="text-text-muted hover:text-text-primary text-sm"
          >
            ← 返回编辑
          </button>
          <span className="text-text-muted">|</span>
          <span className="text-text-primary text-sm font-medium">导出下载</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyText}
            className="text-xs px-3 py-1.5 rounded border border-[#1e2a3a] text-text-secondary hover:text-text-primary transition-colors"
          >
            {copied ? '✅ 已复制' : '📋 复制文案'}
          </button>
          <button
            onClick={downloadAll}
            className="text-xs bg-gold text-black font-semibold px-4 py-2 rounded hover:bg-[#c49a3f] transition-colors"
          >
            ⬇ 下载全部 ZIP
          </button>
        </div>
      </div>

      {/* 主体 */}
      <div className="flex" style={{ height: 'calc(100vh - 48px)' }}>
        {/* 左侧：大图预览 */}
        <div className="flex-1 flex items-center justify-center bg-black/30 p-8">
          {images[selectedImage] && (
            <img
              src={`data:image/png;base64,${images[selectedImage]}`}
              alt={`Page ${selectedImage + 1}`}
              className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
              style={{ maxHeight: '80vh' }}
            />
          )}
        </div>

        {/* 右侧：缩略图列表 */}
        <div className="w-64 bg-bg-card border-l border-[#1e2a3a] overflow-y-auto p-4">
          <h3 className="text-sm font-medium text-text-primary mb-3">6 张轮播图</h3>
          <div className="space-y-2">
            {images.map((img, i) => (
              <div
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                  selectedImage === i ? 'border-gold' : 'border-transparent hover:border-text-muted'
                }`}
              >
                <img
                  src={`data:image/png;base64,${img}`}
                  alt={`Page ${i + 1}`}
                  className="w-full h-auto"
                />
                <div className="flex items-center justify-between px-2 py-1 bg-bg-surface text-xs text-text-muted">
                  <span>{PAGE_LABELS[i]}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); downloadImage(i); }}
                    className="text-gold hover:underline"
                  >
                    ⬇
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

/** 根据 ContentProject 生成可发布的文案 */
function buildCopyText(project: ContentProject): string {
  const lines: string[] = [];
  lines.push(`📊 ${project.cover.seriesTag} | ${project.cover.mainTitle}`);
  lines.push('');
  lines.push(`${project.cover.subtitle}`);
  lines.push('');
  lines.push('——');
  lines.push('');

  project.contentPages.forEach((page, i) => {
    lines.push(`【${page.sectionTitle}】`);
    page.cards.forEach((card) => {
      lines.push(card.content.replace(/\\n/g, '\n'));
    });
    lines.push('');
  });

  lines.push('——');
  lines.push(`💡 ${project.cta.ctaTitle}`);
  lines.push(project.cta.ctaBody);
  lines.push('');
  lines.push(`下期预告：${project.cta.nextPreview}`);
  lines.push('');
  lines.push(project.cta.tags.join(' '));

  return lines.join('\n');
}
