# 🔥 财经内容引擎 — Finance Content Engine

> **输入投资主题 → 5 分钟产出可直接发布的小红书内容包（文案 + 6 页轮播图）**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.10+-blue.svg)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)

---

## 🎯 一句话定义

财经博主手工生产一篇小红书笔记平均需要 **125 分钟**（选题→查数据→写稿→排版→发布）。本工具将这个流程压缩到 **15-20 分钟**，核心逻辑是 **AI 做 60% 的结构化工作，人做 40% 的温度注入**。

---

## ✨ 核心功能

| 功能 | 说明 |
|------|------|
| 🔍 **智能选题** | 输入股票/指标/关键词，AI 生成 5 个爆款选题角度 |
| ✍️ **AI 撰稿** | 4 种人设风格（价值投资/技术分析/宏观解读/散户实战），生成 6 页结构化内容 |
| ✋ **人机协作** | AI 内容标记 `✋` 填空位，你填入真实经历——不过平台 AI 检测 |
| 🎨 **自动排版** | Dark Financial Intelligence 深色财经风格，600×800px 轮播图 |
| 📦 **一键导出** | 6 张 PNG + 复制文案，直接发小红书 |

---

## 🚀 5 分钟快速开始

### 前置条件

- **Node.js** ≥ 18（https://nodejs.org）
- **Python** ≥ 3.10（https://python.org）
- **DeepSeek API Key**（https://platform.deepseek.com 注册，充值 ¥10 能用很久）
- **Chrome/Edge 浏览器**（系统自带即可）

### 安装与启动

```bash
# 1. 克隆/解压项目
cd 财经内容自动化工厂

# 2. 一键安装环境
# Windows: 双击 setup.bat
# Mac/Linux: bash setup.sh

# 3. 编辑 config.yaml
# 必填：deepseek_api_key（你的 DeepSeek API Key）
# 可选：brand.name / brand.author（改成你自己的品牌名）

# 4. 启动
# Windows: 双击 start.bat
# Mac/Linux: bash start.sh

# 5. 浏览器打开 http://localhost:3000
```

---

## 🏗️ 技术架构

```
用户浏览器 (localhost:3000)
        │
        ▼
┌──────────────────┐
│   Next.js 14      │  TypeScript + Tailwind CSS + shadcn/ui
│   前端界面         │  主题输入 → 角度选择 → 编辑器 → 导出
└────────┬─────────┘
         │ API 调用
         ▼
┌──────────────────┐
│   FastAPI          │  Python 3.10+
│   后端服务         │  Pydantic v2 + 异步
├──────────────────┤
│  AI 引擎          │  DeepSeek API（主力）+ Claude API（备选）
│  图像渲染         │  Headless Browser → Pillow 后处理
│  模板引擎         │  Jinja2 HTML 模板
└──────────────────┘
         │
         ▼
┌──────────────────┐
│   输出             │  6 张 PNG (600×800) + 文案 txt
└──────────────────┘
```

---

## 📂 项目结构

```
财经内容自动化工厂/
├── config.yaml              # 用户配置文件（唯一需要编辑的）
├── start.bat / start.sh     # 一键启动脚本
├── setup.bat                # 环境安装脚本
├── README.md                # 本文件
├── frontend/                # Next.js 前端
│   └── src/
│       ├── app/
│       │   ├── page.tsx                 # 首页（主题输入）
│       │   ├── editor/[id]/page.tsx     # 内容编辑器
│       │   ├── export/[id]/page.tsx     # 导出下载页
│       │   └── api/                     # API 路由
│       ├── lib/
│       │   ├── types.ts                 # TypeScript 类型
│       │   ├── constants.ts             # 常量配置
│       │   └── api-client.ts            # API 客户端
│       └── globals.css                  # Dark Finance 样式
└── backend/                 # Python FastAPI 后端
    └── app/
        ├── main.py                      # FastAPI 入口
        ├── api/             # 4 个 API 路由
        ├── services/        # LLM / 渲染 / 模板 服务
        ├── models/          # Pydantic 数据模型
        └── prompts/         # LLM 提示词模板
    └── templates/carousel/  # Jinja2 HTML 轮播图模板
```

---

## 🎨 设计风格

**Dark Financial Intelligence** — 深色财经情报风

| 变量 | 色值 | 用途 |
|------|------|------|
| `--bg-deep` | `#0b0f1a` | 背景 |
| `--bg-card` | `#111625` | 卡片 |
| `--gold` | `#d4a853` | 主色/金色点缀 |
| `--blue` | `#3b82f6` | 辅色/科技感 |
| `--green` | `#22c55e` | 正面/正确 |
| `--red` | `#ef4444` | 风险/警告 |

7 种卡片样式：`highlight` / `normal` / `tip` / `blue` / `green` / `warning` / `danger`

---

## 🧑‍💼 4 种人设风格

| 人设 | 特点 | 适合内容 |
|------|------|----------|
| 📊 价值投资派 | 理性沉稳，用数据说话 | ROE/PE/PB 指标解读 |
| 📈 技术分析派 | 干脆利落，看盘口语言 | K线/均线/MACD 分析 |
| 🏛️ 宏观解读派 | 视野开阔，逻辑框架 | 加息/降准/产业政策 |
| 💪 散户实战派 | 接地气，有温度 | 交易经验/亏损教训 |

---

## ⚙️ 配置说明

编辑 `config.yaml`：

```yaml
ai:
  provider: deepseek              # AI 提供商
  deepseek_api_key: "sk-xxx"      # 必填：你的 API Key

brand:
  name: "你的品牌名"              # 显示在轮播图底部
  author: "你的作者名"            # 封面署名

style:
  primary_color: "#d4a853"        # 主色调（可自定义）
```

---

## ❓ 常见问题

**Q: 生成的内容会被小红书判定为 AI 吗？**
A: 内容中的 `✋` 填空位设计就是为了让你注入真实经历，这是人机协作的关键。填得越具体，内容越像人写的。

**Q: 需要自己买服务器吗？**
A: 不需要。本工具在你自己的电脑上运行（localhost），数据不外传（除了调用 AI API）。

**Q: DeepSeek API 费用多少？**
A: DeepSeek Chat 约 ¥0.002/1000 tokens。生成一篇 6 页内容约 ¥0.05-0.15。充值 ¥10 可用 60-200 篇。

**Q: 能改成公众号/抖音格式吗？**
A: `config.yaml` 中的 `platform` 选项支持切换平台风格。V2 将支持多平台一键适配。

---

## 📊 成本与定价

| 项目 | 说明 |
|------|------|
| 本机运行 | 免费，零服务器成本 |
| AI API | 约 ¥0.05-0.15 / 篇 |
| 开源协议 | MIT — 自由使用、修改、商用 |

---

## 🗺️ 路线图

- [x] v0.1 — AI 内容生成 + 轮播图渲染 + 人设选择
- [ ] v0.2 — 实时 A 股数据接入 + 自动图表
- [ ] v0.3 — 合规违禁词扫描 + Remotion 视频导出
- [ ] v1.0 — 多平台适配 + 内容日历

---

## 📄 License

MIT © 2026 — 自由使用，自由修改，自由商用。
