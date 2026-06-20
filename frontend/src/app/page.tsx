'use client';

/**
 * 首页 — 主题输入 + 人设选择
 */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PersonaId, TopicParsed, GenerationState } from '@/lib/types';
import { PERSONAS, DEMO_TOPICS } from '@/lib/constants';
import { parseTopic, generateContent } from '@/lib/api-client';

export default function HomePage() {
  const router = useRouter();
  const [raw, setRaw] = useState('');
  const [persona, setPersona] = useState<PersonaId>('value');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [keyword, setKeyword] = useState('');
  const [selectedAngle, setSelectedAngle] = useState('');
  const [state, setState] = useState<GenerationState>({
    step: 'idle',
    progress: 0,
    message: '',
  });

  /** Step 1: 解析主题 → 获取选题角度 */
  const handleParse = async () => {
    if (!raw.trim()) return;

    setState({ step: 'parsing', progress: 20, message: '正在分析你的主题…' });

    try {
      const res = await parseTopic(raw.trim(), persona);
      setKeyword(res.parsed.keyword);
      setSuggestions(res.parsed.suggestions);
      setSelectedAngle(res.parsed.suggestions[0] || '');
      setState({ step: 'idle', progress: 0, message: '' });
    } catch (err: any) {
      setState({ step: 'error', progress: 0, message: err.message || '解析失败' });
    }
  };

  /** Step 2: 选择角度 → 生成完整内容 */
  const handleGenerate = async () => {
    if (!selectedAngle || !keyword) return;

    setState({ step: 'generating', progress: 40, message: 'AI 正在生成 6 页内容…' });

    try {
      const res = await generateContent(keyword, selectedAngle, persona);
      const project = res.project;

      setState({ step: 'rendering', progress: 80, message: '正在渲染轮播图…' });

      // 将 project 存到 sessionStorage，编辑器页面读取
      sessionStorage.setItem('currentProject', JSON.stringify(project));

      setState({ step: 'done', progress: 100, message: '生成完成！' });

      // 跳转编辑器
      router.push(`/editor/${project.id}`);
    } catch (err: any) {
      setState({ step: 'error', progress: 0, message: err.message || '生成失败' });
    }
  };

  const isParsing = state.step === 'parsing' || state.step === 'generating' || state.step === 'rendering';
  const hasSuggestions = suggestions.length > 0;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-text-primary mb-2 font-heading">
          🔥 财经内容引擎
        </h1>
        <p className="text-text-secondary text-sm">
          输入一个投资主题 → 5 分钟产出可直接发布的小红书内容包
        </p>
      </div>

      {/* 主卡片 */}
      <div className="w-full max-w-xl bg-bg-card border border-[#1e2a3a] rounded-xl p-8">
        {/* 人设选择 */}
        <div className="mb-6">
          <label className="text-xs text-text-muted uppercase tracking-wider mb-2 block">
            选择人设风格
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPersona(p.id)}
                disabled={isParsing}
                className={`text-left px-4 py-3 rounded-lg border text-sm transition-all ${
                  persona === p.id
                    ? 'border-gold bg-[#1a1f35] text-text-primary'
                    : 'border-[#1e2a3a] bg-transparent text-text-secondary hover:border-text-muted'
                } ${isParsing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className="text-base mr-2">{p.icon}</span>
                <span className="font-medium">{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 主题输入 */}
        <div className="mb-6">
          <label className="text-xs text-text-muted uppercase tracking-wider mb-2 block">
            输入投资主题
          </label>
          <input
            type="text"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleParse()}
            disabled={isParsing}
            placeholder="例：ROE、比亚迪、美联储降息…"
            maxLength={500}
            className="w-full bg-bg-surface border border-[#1e2a3a] rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-gold transition-colors disabled:opacity-50"
          />

          {/* 示例主题 */}
          <div className="flex flex-wrap gap-2 mt-3">
            {DEMO_TOPICS.map((t) => (
              <button
                key={t}
                onClick={() => setRaw(t)}
                disabled={isParsing}
                className="text-xs px-3 py-1 rounded-full bg-bg-surface text-text-muted border border-[#1e2a3a] hover:border-text-muted transition-colors disabled:opacity-50"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* 解析按钮（未解析时显示） */}
        {!hasSuggestions && (
          <button
            onClick={handleParse}
            disabled={!raw.trim() || isParsing}
            className="w-full py-3 rounded-lg bg-gold text-black font-semibold text-sm hover:bg-[#c49a3f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isParsing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                {state.message}
              </span>
            ) : (
              '开始生成 →'
            )}
          </button>
        )}

        {/* 角度选择 + 生成按钮（解析完成后显示） */}
        {hasSuggestions && (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-2 block">
                AI 已为你生成 {suggestions.length} 个选题角度，选一个 →
              </label>
              <div className="space-y-2">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedAngle(s)}
                    disabled={isParsing}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-all ${
                      selectedAngle === s
                        ? 'border-gold bg-[#1a1f35] text-text-primary'
                        : 'border-[#1e2a3a] bg-transparent text-text-secondary hover:border-text-muted'
                    } ${isParsing ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span className="text-gold mr-2 text-xs">角度 {i + 1}</span>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!selectedAngle || isParsing}
              className="w-full py-3 rounded-lg bg-gold text-black font-semibold text-sm hover:bg-[#c49a3f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isParsing ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  {state.message}
                </span>
              ) : (
                '生成完整内容 →'
              )}
            </button>
          </div>
        )}

        {/* 错误提示 */}
        {state.step === 'error' && (
          <div className="mt-4 px-4 py-3 bg-[#1f1115] border border-red/30 rounded-lg text-sm text-red">
            {state.message}
            <button
              onClick={() => setState({ step: 'idle', progress: 0, message: '' })}
              className="ml-2 underline"
            >
              重试
            </button>
          </div>
        )}
      </div>

      {/* 底部信息 */}
      <p className="mt-8 text-xs text-text-muted">
        AI 辅助创作 · 人机协作 · 内容由你掌控
      </p>
    </main>
  );
}
