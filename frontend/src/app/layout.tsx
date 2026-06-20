import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '财经内容引擎 — AI 驱动的小红书内容生成器',
  description: '输入投资主题 → 5 分钟产出可直接发布的小红书内容包（文案 + 6 页轮播图）',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-bg-deep antialiased">
        {children}
      </body>
    </html>
  );
}
