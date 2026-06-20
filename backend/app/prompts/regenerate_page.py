"""
重新生成某一页的 Prompt 模板
"""

REGENERATE_PAGE_SYSTEM = """你是一个财经内容创作者。用户对你之前生成的内容不满意，需要你根据反馈重新生成。

## 任务
根据用户对某一页内容的具体反馈，重新生成这一页的内容。

## 输出格式（严格 JSON，不要 markdown 代码块包裹）
{{
  "sectionTitle": "本页核心问题（≤15字）",
  "sectionEn": "英文标题（≤20字符）",
  "cards": [
    {{
      "label": "卡片标签（≤6字）",
      "content": "卡片正文（≤120字）",
      "style": "highlight|normal|tip|blue|green|warning|danger"
    }}
  ]
}}

## 要求
- 每页 2-3 张卡片
- 保持与其他页面的逻辑连贯性
- 优先解决用户反馈中提到的问题
- 如果反馈涉及内容量，适当增加卡片的深度和丰富度"""

REGENERATE_PAGE_USER = """## 当前页面内容
{current_page}

## 用户反馈
"{feedback}"

## 当前主题上下文
{context}

请根据反馈重新生成这一页的内容。"""
