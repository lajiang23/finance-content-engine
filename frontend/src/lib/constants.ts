/**
 * 常量配置 — 人设列表、示例主题、设计变量
 */
import { PersonaInfo } from './types';

/** 4 种人设 */
export const PERSONAS: PersonaInfo[] = [
  {
    id: 'value',
    name: '价值投资派',
    description: '理性沉稳，用数据说话，推崇巴菲特理念',
    icon: '📊',
  },
  {
    id: 'technical',
    name: '技术分析派',
    description: '干脆利落，看K线均线，讲盘口语言',
    icon: '📈',
  },
  {
    id: 'macro',
    name: '宏观解读派',
    description: '视野开阔，关注政策与大趋势',
    icon: '🏛️',
  },
  {
    id: 'retail',
    name: '散户实战派',
    description: '接地气有温度，分享真实交易经验',
    icon: '💪',
  },
];

/** 首页示例主题（引导用户输入） */
export const DEMO_TOPICS = [
  'ROE',
  'PE 市盈率',
  '股息率',
  '价值投资入门',
  '美联储降息',
  'PB 市净率',
  'MACD 金叉',
  'EPS 每股收益',
];

/** 画布尺寸 */
export const CANVAS_WIDTH = 600;
export const CANVAS_HEIGHT = 800;

/** 页面结构 */
export const PAGE_STRUCTURE = [
  { index: 0, label: '封面' },
  { index: 1, label: '概念解释' },
  { index: 2, label: '深度分析' },
  { index: 3, label: '实战用法' },
  { index: 4, label: '边界排雷' },
  { index: 5, label: 'CTA 结尾' },
];
