# 财经内容引擎 MVP — 产品需求文档

> 版本：v1.0 | 日期：2026-06-18 | 目标：4-6 周交付 MVP

---

## 1. 产品概述

### 1.1 一句话定义

输入一个投资主题 → 输出可直接发布的小红书内容包（文案 + 轮播图）。

### 1.2 核心价值

财经博主手工生产一篇笔记平均耗时 **125 分钟**（选题→查数据→写稿→排版→发布）。本产品将这个过程压缩到 **15-20 分钟**：AI 做 60% 的结构化工作，人做 40% 的温度注入。

### 1.3 目标用户

小红书财经区个人博主（1K-100K 粉丝），每周产出 2-5 篇笔记，月工具预算 ¥50-300。

---

## 2. MVP 功能范围

### 2.1 功能清单（5 个核心功能）

| # | 功能 | 输入 | 输出 | 优先级 |
|---|------|------|------|--------|
| F1 | 主题输入与解析 | 股票代码 / 财务指标名 / 自由文本 | 解析后的主题 + 建议角度 | P0 |
| F2 | AI 大纲生成 | 主题 + 选定角度 | 结构化 6 页大纲（封面→内容页×4→CTA） | P0 |
| F3 | 文案生成 + 留白 | 大纲 + 人设选择 | 小红书风格正文，标记 [✋ 人工填空] 位置 | P0 |
| F4 | 轮播图自动排版 | 文案 + 设计风格 | Dark Financial Intelligence 风格 6 页 HTML → PNG | P0 |
| F5 | 导出下载 | 图片 + 文案 | ZIP 包（6 张 PNG + 1 个文案 txt） | P0 |

### 2.2 MVP 不做

- ❌ 实时 A 股数据抓取（V2）
- ❌ 自动图表生成（V2）
- ❌ 合规违禁词扫描（V2）
- ❌ Remotion 视频导出（V2）
- ❌ 多平台内容适配（V3）
- ❌ 用户注册/登录/付费系统
- ❌ 内容历史/草稿保存

---

## 3. 页面结构

```
/                    → 首页（主题输入）
/generate            → 生成中（loading 状态）
/editor/[id]         → 内容编辑器（预览 + 填空 + 微调）
/export/[id]         → 导出页（下载 + 分享）
```

### 3.1 首页 `/`

```
┌──────────────────────────────────┐
│         🔥 财经内容引擎           │
│   把你的想法变成爆款笔记，5分钟     │
│                                  │
│  ┌────────────────────────────┐  │
│  │  输入股票代码/指标/一句话想法  │  │
│  │  例：ROE、比亚迪、美联储加息…  │  │
│  └────────────────────────────┘  │
│                                  │
│  选择人设： ○价值投资派 ○技术分派  │
│             ○宏观解读 ○散户实战   │
│                                  │
│         [ 开始生成 → ]           │
└──────────────────────────────────┘
```

### 3.2 编辑器 `/editor/[id]`

左右分栏布局：

```
┌───────────────┬───────────────┐
│   实时预览     │   文案编辑     │
│               │               │
│  [轮播图第1页] │ 标题：___     │
│  [轮播图第2页] │               │
│  [轮播图第3页] │ 正文段落1     │
│  [轮播图第4页] │ ✋[填空位置]   │
│  [轮播图第5页] │ 正文段落2     │
│  [轮播图第6页] │ ✋[填空位置]   │
│               │               │
│               │ [重新生成]     │
│               │ [导出下载]     │
└───────────────┴───────────────┘
```

- 左侧：6 页轮播图实时预览（修改文案时实时刷新）
- 右侧：文案编辑器，`✋[填空]` 部分高亮为可编辑区域
- 点击"重新生成"：可选择重新生成某一页或全部

### 3.3 导出页 `/export/[id]`

- 6 张 PNG 预览 + 下载按钮
- 文案 txt 预览 + 复制按钮
- 一键下载 ZIP 包

---

## 4. 数据模型

### 4.1 主题输入

```typescript
interface TopicInput {
  raw: string;           // 用户原始输入
  type: 'stock' | 'indicator' | 'concept' | 'event' | 'free';
  parsed: {
    keyword: string;     // 解析后的核心关键词
    suggestions: string[]; // AI 建议的 3-5 个选题角度
  };
}
```

### 4.2 内容结构

```typescript
interface ContentProject {
  id: string;
  topic: string;         // 主题
  persona: 'value' | 'technical' | 'macro' | 'retail';
  
  // 6 页轮播图内容
  pages: [
    CoverPage,           // 封面：大标题 + 副标题 + 系列标签
    ContentPage,         // 内容页 1-4：各含 2-3 张知识卡片
    ContentPage,
    ContentPage,
    ContentPage,
    CtaPage,             // 结尾：总结 + 下期预告 + 标签
  ];
}

interface CoverPage {
  seriesTag: string;     // 如 "股票参数速成"
  mainTitle: string;     // 如 "ROE"
  subtitle: string;      // 如 "巴菲特最看重的指标"
  tagline: string;       // 如 "只看一个数就能判断公司值不值得投"
}

interface ContentPage {
  sectionTitle: string;  // 如 "ROE 是什么？"
  sectionEn: string;     // 如 "WHAT IS ROE"
  cards: ContentCard[];  // 2-3 张知识卡片
}

interface ContentCard {
  label: string;         // 如 "公式"
  content: string;       // 如 "ROE = 净利润 / 股东权益"
  style: 'highlight' | 'normal' | 'tip' | 'blue' | 'green' | 'warning' | 'danger';
}

interface CtaPage {
  ctaTitle: string;      // 如 "先求不败，再求胜"
  ctaBody: string;       // 总结文案
  tags: string[];        // 如 ["#ROE", "#巴菲特", "#价值投资"]
  nextPreview: string;   // 下期预告
}
```

### 4.3 人设配置

```typescript
type PersonaId = 'value' | 'technical' | 'macro' | 'retail';

interface PersonaConfig {
  id: PersonaId;
  name: string;          // "价值投资派"
  description: string;
  tonePrompt: string;    // 注入 LLM 的语气指令
  exampleText: string;   // 示例文案供 LLM 模仿
}
```

---

## 5. API 设计

### 5.1 解析主题

```
POST /api/parse-topic
Request:  { "raw": "ROE", "persona": "value" }
Response: {
  "parsed": {
    "keyword": "ROE（净资产收益率）",
    "type": "indicator",
    "suggestions": [
      "ROE入门：什么是ROE，为什么它是巴菲特最看重的指标",
      "ROE实战：用ROE排除A股烂公司",
      "ROE排雷：高杠杆撑出来的高ROE要小心"
    ]
  }
}
```

### 5.2 生成内容

```
POST /api/generate-content
Request: {
  "topic": "ROE（净资产收益率）",
  "angle": "ROE入门：什么是ROE，为什么它是巴菲特最看重的指标",
  "persona": "value"
}
Response: { "project": { ...ContentProject } }
```

### 5.3 重新生成某一页

```
POST /api/regenerate-page
Request: {
  "projectId": "xxx",
  "pageIndex": 2,
  "feedback": "卡片内容太少，需要更多具体数字"
}
Response: { "page": { ...ContentPage } }
```

### 5.4 导出图片

```
POST /api/export-images
Request:  { "project": { ...ContentProject } }
Response: { "images": ["base64_png_1", "base64_png_2", ...] }
```

---

## 6. 设计规范

### 6.1 Dark Financial Intelligence 风格

复用并固化为组件。以下变量作为全局 CSS 变量：

```css
:root {
  --bg-deep:     #0b0f1a;
  --bg-card:     #111625;
  --bg-surface:  #181f30;
  --gold:        #d4a853;
  --blue:        #3b82f6;
  --text-primary:   #e8ebf2;
  --text-secondary: #9ca3b8;
  --text-muted:     #5c647c;
  --green:       #22c55e;
  --red:         #ef4444;
  --font-heading: 'Noto Serif SC', serif;
  --font-body:    'PingFang SC', 'Noto Sans SC', sans-serif;
  --font-mono:    'JetBrains Mono', monospace;
}
```

### 6.2 轮播图规格

| 项目 | 规格 |
|------|------|
| 画布尺寸 | 600×800px（3:4 比例） |
| 页数 | 固定 6 页 |
| 格式 | PNG |
| 页结构 | 封面(1) → 内容(4) → CTA(1) |

### 6.3 6 页固定结构

1. **封面** — 大标题 + 副标题 + 金色点缀线 + 系列标签
2. **内容页 1** — 概念解释（是什么）
3. **内容页 2** — 深度分析（为什么重要）
4. **内容页 3** — 实战用法（怎么用）
5. **内容页 4** — 边界/排雷（注意什么）
6. **CTA 结尾** — 一句话总结 + 下期预告 + 话题标签

每页底部统一导航栏：`左侧系列名 — 中间页码 — 右侧作者名`

---

## 7. AI 提示词（核心 Prompt 模板）

### 7.1 主题解析

```
你是一个财经内容策划专家。用户输入了一个投资主题："{raw}"。

请分析这个主题，返回 JSON：
{{
  "keyword": "核心关键词（中文）",
  "type": "indicator|stock|concept|event|free",
  "suggestions": ["3-5个小红书风格的选题角度，每个角度一句话描述"]
}}

要求：
- 选题要适合小红书传播，避免过于学术化
- 角度要具体，不要泛泛而谈
- 面向普通投资者，不是专业机构
```

### 7.2 内容生成

```
你是一个财经内容创作者，专门为小红书撰写投资知识类笔记。

## 人设
{persona.tonePrompt}

## 参考风格
{persona.exampleText}

## 任务
为主题「{topic}」从角度「{angle}」生成一篇 6 页轮播图内容。

## 输出格式（严格 JSON）
{{
  "cover": {{
    "seriesTag": "系列名（如'选股六步法'或新系列名，≤8字）",
    "mainTitle": "核心关键词（如'ROE'，≤10字）",
    "subtitle": "一句话价值主张（如'巴菲特最看重的指标'，≤15字）",
    "tagline": "吸引阅读的一句话（≤30字）"
  }},
  "contentPages": [
    {{
      "sectionTitle": "本页核心问题（如'ROE是什么？'，≤15字）",
      "sectionEn": "英文标题（如'WHAT IS ROE'，≤20字符）",
      "cards": [
        {{
          "label": "卡片标签（如'公式'，≤6字）",
          "content": "卡片正文（≤120字，可用\\n换行）",
          "style": "highlight|normal|tip|blue|green|warning|danger"
        }}
      ]
    }}
  ],
  "cta": {{
    "ctaTitle": "总结金句（≤15字）",
    "ctaBody": "总结段落+下期预告（≤100字，可用\\n换行）",
    "tags": ["话题标签1", "话题标签2", ...],
    "nextPreview": "下期预告（≤20字）"
  }}
}}

## 内容规则
- contentPages 固定 4 页，cards 每页 2-3 张
- 数字用阿拉伯数字，不要用中文数字
- 避免"最""第一""绝对""稳赚""保证"等极限词和承诺词
- 需要插入真实经历的段落用 ✋ 开头标记，如 "✋ [这里写你估值过的一只股票的具体案例]"
- style 分配逻辑：highlight 用于核心公式/定义，tip 用于举例，blue/green 用于正面论述，warning/danger 用于风险提示，normal 用于补充说明
```

### 7.3 重新生成某一页

```
你是一个财经内容创作者。用户对你之前生成的内容不满意。

## 当前页面
{JSON.stringify(page)}

## 用户反馈
"{feedback}"

## 任务
根据用户反馈重新生成这一页的内容。输出格式同上（单页 contentPage JSON）。
保持与其他页面的逻辑连贯性。
```

---

## 8. 技术架构

### 8.1 技术栈

| 层 | 选型 | 版本 |
|------|------|------|
| 前端框架 | Next.js (App Router) | 14.x |
| 语言 | TypeScript | 5.x |
| 样式 | Tailwind CSS | 3.x |
| UI 组件 | shadcn/ui | latest |
| 后端 | Python FastAPI | 0.110+ |
| AI LLM | DeepSeek API（主力）/ Claude API（备选） | - |
| 图像渲染 | Playwright（HTML→PNG） | latest |
| 图像后处理 | Pillow | 10.x |
| 验证 | Zod（前端）+ Pydantic（后端） | - |
| 部署 | Vercel（前端）+ Railway（后端） | - |

### 8.2 图像生成管道

```
ContentProject JSON
  → 填入 HTML 模板（复用 dark-finance 样式）
  → Playwright 渲染 6 张截图
  → Pillow 后处理（锐化、裁剪、压缩）
  → 输出 PNG buffer 数组
```

### 8.3 项目结构

```
finance-content-engine/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                 # 首页（主题输入）
│   │   │   ├── editor/[id]/
│   │   │   │   └── page.tsx             # 内容编辑器
│   │   │   ├── export/[id]/
│   │   │   │   └── page.tsx             # 导出下载页
│   │   │   └── api/
│   │   │       ├── parse-topic/route.ts
│   │   │       ├── generate-content/route.ts
│   │   │       ├── regenerate-page/route.ts
│   │   │       └── export-images/route.ts
│   │   ├── components/
│   │   │   ├── ui/                      # shadcn/ui 组件
│   │   │   ├── TopicInput.tsx           # 主题输入框
│   │   │   ├── PersonaSelector.tsx      # 人设选择器
│   │   │   ├── CarouselPreview.tsx      # 轮播图实时预览
│   │   │   ├── ContentEditor.tsx        # 文案编辑器
│   │   │   └── ExportPanel.tsx          # 导出面板
│   │   ├── lib/
│   │   │   ├── types.ts                 # TypeScript 类型定义
│   │   │   ├── api-client.ts            # 后端 API 客户端
│   │   │   └── constants.ts             # 人设配置、常量
│   │   └── styles/
│   │       └── dark-finance.css         # Dark Financial Intelligence 样式
│   ├── tailwind.config.ts
│   ├── next.config.js
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── main.py                      # FastAPI 入口
│   │   ├── api/
│   │   │   ├── parse_topic.py
│   │   │   ├── generate_content.py
│   │   │   ├── regenerate_page.py
│   │   │   └── export_images.py
│   │   ├── services/
│   │   │   ├── llm_service.py           # LLM 调用封装
│   │   │   ├── render_service.py        # Playwright 渲染 + Pillow 后处理
│   │   │   └── template_service.py      # HTML 模板引擎
│   │   ├── models/
│   │   │   └── schemas.py               # Pydantic 模型
│   │   └── prompts/
│   │       ├── parse_topic.py
│   │       ├── generate_content.py
│   │       └── regenerate_page.py
│   ├── templates/
│   │   └── carousel/
│   │       ├── base.html                # 基础 HTML 模板
│   │       ├── cover.html               # 封面模板
│   │       ├── content.html             # 内容页模板
│   │       └── cta.html                 # CTA 页模板
│   ├── requirements.txt
│   └── pyproject.toml
├── .vscode/
│   └── settings.json
└── README.md
```

---

## 9. 关键交互细节

### 9.1 生成状态

| 状态 | 用户看到 | 时长 |
|------|----------|------|
| 解析主题 | 骨架屏 + "正在分析你的主题…" | ~3s |
| 生成大纲 | 4 个大纲项逐个弹出 | ~5s |
| 生成内容 | 6 页卡片逐个点亮 | ~10s |
| 渲染图片 | 进度条 "正在渲染轮播图… 3/6" | ~8s |
| 完成 | 跳转编辑器页面 | — |

总计约 **25-30 秒**，用流式输出（SSE）避免用户干等。

### 9.2 错误处理

- LLM 返回格式错误 → 自动重试 1 次 → 仍失败则提示"生成失败，请换个说法试试"
- 渲染超时（>30s）→ 降级为纯文本模式，图片标记为"稍后生成"
- 网络断开 → 本地缓存已生成内容，恢复后继续

### 9.3 内容安全

- 前端输入框限制 500 字
- 后端 Prompt 注入防护：用户输入仅作为数据填入模板，不作为指令执行
- 敏感金融内容标记："保证收益""稳赚""必涨"等词自动替换提示

---

## 10. 成功指标

### 10.1 MVP 验收标准

- [ ] 用户输入主题后，30 秒内产出可用的 6 页内容
- [ ] AI 生成的正文准确率 ≥ 90%（无事实性错误）
- [ ] 轮播图视觉与手动制作的 Dark Finance 风格一致
- [ ] [✋ 填空] 功能正常——标记位置可编辑，填写后实时更新预览
- [ ] PNG 导出 6 张图清晰可用（600×800, 72dpi）

### 10.2 用户验证指标（自己先用）

| 指标 | 目标 |
|------|------|
| 单篇耗时 | 从 125 分钟 → ≤ 20 分钟 |
| 文案修改量 | 每篇改动 ≤ 30%（即 AI 产出直接可用 ≥ 70%） |
| 轮播图满意度 | 视觉质量不低于手动制作 |
| 内容发布后数据 | 曝光/互动不低于手动制作内容 |

---

## 11. 开发顺序建议

| 周 | 任务 |
|----|------|
| **第 1 周** | 搭建前后端骨架、类型定义、LLM 接入调试 |
| **第 2 周** | AI 生成管线跑通（主题解析 → 大纲 → 内容 JSON）、Prompt 调优 |
| **第 3 周** | 轮播图渲染管道（HTML 模板 → Playwright → PNG） |
| **第 4 周** | 前端编辑器页面（实时预览 + 填空编辑 + 导出） |
| **第 5-6 周** | 联调、自己的内容迁移验证、修 bug、Prompt 精调 |
