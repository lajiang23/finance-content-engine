"""
模板服务 — 将 ContentProject JSON 填入 Jinja2 HTML 模板，输出完整 HTML
"""
from pathlib import Path
from jinja2 import Environment, FileSystemLoader
from ..models.schemas import ContentProject


class TemplateService:
    """Jinja2 模板引擎，渲染轮播图 HTML"""

    def __init__(self):
        template_dir = Path(__file__).parent.parent.parent / "templates" / "carousel"
        self.env = Environment(
            loader=FileSystemLoader(str(template_dir)),
            autoescape=False,
        )
        # 注册自定义过滤器
        self.env.filters["card_style_class"] = self._card_style_class

    @staticmethod
    def _card_style_class(style: str) -> str:
        """将卡片样式映射为 CSS class"""
        mapping = {
            "highlight": "card-highlight",
            "normal": "card-normal",
            "tip": "card-tip",
            "blue": "card-blue",
            "green": "card-green",
            "warning": "card-warning",
            "danger": "card-danger",
        }
        return mapping.get(style, "card-normal")

    def render_page(self, project: ContentProject, page_index: int, brand_name: str = "", author_name: str = "") -> str:
        """
        渲染单页 HTML

        Args:
            project: 完整项目数据
            page_index: 0=封面, 1-4=内容页, 5=CTA
            brand_name: 品牌名（显示在底部导航）
            author_name: 作者名（显示在底部导航）
        """
        if page_index == 0:
            return self._render_cover(project, brand_name, author_name)
        elif 1 <= page_index <= 4:
            return self._render_content(project, page_index, brand_name, author_name)
        else:
            return self._render_cta(project, brand_name, author_name)

    def _render_cover(self, project: ContentProject, brand_name: str, author_name: str) -> str:
        template = self.env.get_template("cover.html")
        return template.render(
            cover=project.cover,
            persona=project.persona,
            brand_name=brand_name,
            author_name=author_name,
        )

    def _render_content(self, project: ContentProject, page_index: int, brand_name: str, author_name: str) -> str:
        template = self.env.get_template("content.html")
        page = project.contentPages[page_index - 1]  # 0-based
        return template.render(
            page=page,
            page_number=page_index + 1,  # 显示页码：封面是1，内容从2开始
            total_pages=6,
            brand_name=brand_name,
            author_name=author_name,
        )

    def _render_cta(self, project: ContentProject, brand_name: str, author_name: str) -> str:
        template = self.env.get_template("cta.html")
        return template.render(
            cta=project.cta,
            persona=project.persona,
            brand_name=brand_name,
            author_name=author_name,
        )

    def render_all(self, project: ContentProject, brand_name: str = "", author_name: str = "") -> list[str]:
        """渲染全部 6 页 HTML"""
        return [
            self.render_page(project, i, brand_name, author_name)
            for i in range(6)
        ]


# 全局单例
_template_service: TemplateService | None = None


def get_template_service() -> TemplateService:
    global _template_service
    if _template_service is None:
        _template_service = TemplateService()
    return _template_service
