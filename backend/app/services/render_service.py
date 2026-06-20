"""
图像渲染服务 — Headless Browser 截图 + Pillow 后处理

Windows 环境下使用系统 Edge/Chrome 的 headless CLI 模式，
规避 Playwright asyncio 兼容问题。
"""
import base64
import subprocess
import tempfile
import time
from io import BytesIO
from pathlib import Path
from typing import List

from PIL import Image


# 画布规格
CANVAS_WIDTH = 600
CANVAS_HEIGHT = 800


class RenderService:
    """HTML → PNG 渲染管线"""

    def __init__(self):
        self.browser_path = self._find_browser()

    def _find_browser(self) -> str:
        """查找系统可用的浏览器 headless 路径"""
        # 优先 Edge（Windows 自带）
        candidates = [
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        ]
        for path in candidates:
            if Path(path).exists():
                return path
        # 兜底：尝试 PATH 中的 chrome/edge
        return "msedge"

    def render_html_to_png(self, html: str) -> bytes:
        """
        将 HTML 渲染为 PNG 图片字节

        使用 headless 浏览器打开 HTML → 截图 → 后处理
        """
        # 写入临时 HTML 文件
        with tempfile.NamedTemporaryFile(
            suffix=".html", delete=False, mode="w", encoding="utf-8"
        ) as f:
            f.write(self._wrap_full_html(html))
            html_path = Path(f.name)

        # 截图输出路径
        png_path = html_path.with_suffix(".png")

        try:
            # 使用 headless 浏览器截图
            cmd = [
                self.browser_path,
                "--headless=new",
                f"--window-size={CANVAS_WIDTH},{CANVAS_HEIGHT}",
                "--hide-scrollbars",
                "--disable-gpu",
                "--force-device-scale-factor=2",  # 2x 清晰度
                f"--screenshot={png_path}",
                f"file:///{html_path.as_posix()}",
            ]
            subprocess.run(cmd, check=True, timeout=30, capture_output=True)

            # 等待文件写入完成
            time.sleep(0.5)

            if not png_path.exists():
                raise RuntimeError(f"截图失败：{png_path} 未生成")

            # 读取原始截图
            with open(png_path, "rb") as f:
                raw_bytes = f.read()

            # Pillow 后处理：裁剪到 600×800、压缩
            return self._post_process(raw_bytes)

        finally:
            # 清理临时文件
            try:
                html_path.unlink(missing_ok=True)
                png_path.unlink(missing_ok=True)
            except Exception:
                pass

    def _wrap_full_html(self, body_html: str) -> str:
        """将模板 HTML 包裹为完整文档，注入 Dark Finance 样式"""
        return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width={CANVAS_WIDTH},height={CANVAS_HEIGHT}">
<style>
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
html, body {{
  width: {CANVAS_WIDTH}px;
  height: {CANVAS_HEIGHT}px;
  overflow: hidden;
  font-family: 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif;
  background: #0b0f1a;
  color: #e8ebf2;
}}
.page-container {{
  width: {CANVAS_WIDTH}px;
  height: {CANVAS_HEIGHT}px;
  position: relative;
  overflow: hidden;
}}

/* Dark Financial Intelligence 风格变量 */
:root {{
  --bg-deep: #0b0f1a;
  --bg-card: #111625;
  --bg-surface: #181f30;
  --gold: #d4a853;
  --blue: #3b82f6;
  --text-primary: #e8ebf2;
  --text-secondary: #9ca3b8;
  --text-muted: #5c647c;
  --green: #22c55e;
  --red: #ef4444;
}}

/* 卡片样式 */
.card-highlight {{
  background: linear-gradient(135deg, #1a1f35 0%, #1e2540 100%);
  border-left: 3px solid #d4a853;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}
.card-normal {{
  background: #111625;
  border: 1px solid #1e2a3a;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}
.card-tip {{
  background: #111f1a;
  border-left: 3px solid #22c55e;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}
.card-blue {{
  background: #111a2e;
  border-left: 3px solid #3b82f6;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}
.card-green {{
  background: #111f1a;
  border-left: 3px solid #22c55e;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}
.card-warning {{
  background: #1f1a11;
  border-left: 3px solid #f59e0b;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}
.card-danger {{
  background: #1f1115;
  border-left: 3px solid #ef4444;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
}}

/* 底部导航栏 */
.nav-bar {{
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40px;
  background: #0d1120;
  border-top: 1px solid #1e2a3a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  font-size: 11px;
  color: #5c647c;
}}
.nav-bar .left {{ color: #9ca3b8; }}
.nav-bar .center {{ color: #5c647c; }}
.nav-bar .right {{ color: #9ca3b8; }}

/* 金色点缀线 */
.gold-line {{
  width: 40px;
  height: 2px;
  background: #d4a853;
  margin: 12px 0;
}}

/* 标签 */
.tag {{
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 10px;
  margin-right: 6px;
  background: #1e2a3a;
  color: #9ca3b8;
}}

/* 填空标记 */
.fill-blank {{
  color: #f59e0b;
  font-style: italic;
}}
</style>
</head>
<body>
<div class="page-container">
{body_html}
</div>
</body>
</html>"""

    def _post_process(self, raw_bytes: bytes) -> bytes:
        """Pillow 后处理：裁剪、压缩"""
        img = Image.open(BytesIO(raw_bytes))

        # 裁剪到精确 600×800（headless 截图可能有额外像素）
        if img.size != (CANVAS_WIDTH * 2, CANVAS_HEIGHT * 2):
            # 按比例缩放
            target = (CANVAS_WIDTH * 2, CANVAS_HEIGHT * 2)
            img = img.resize(target, Image.LANCZOS)

        # 降采样到 600×800
        img = img.resize((CANVAS_WIDTH, CANVAS_HEIGHT), Image.LANCZOS)

        # 输出为 PNG，压缩
        out = BytesIO()
        img.save(out, format="PNG", optimize=True)
        return out.getvalue()

    def render_all(self, html_pages: List[str]) -> List[bytes]:
        """渲染所有页面为 PNG"""
        results = []
        for i, html in enumerate(html_pages):
            png_bytes = self.render_html_to_png(html)
            results.append(png_bytes)
        return results

    def render_all_base64(self, html_pages: List[str]) -> List[str]:
        """渲染所有页面并返回 base64 编码"""
        png_list = self.render_all(html_pages)
        return [base64.b64encode(p).decode("utf-8") for p in png_list]


# 全局单例
_render_service: RenderService | None = None


def get_render_service() -> RenderService:
    global _render_service
    if _render_service is None:
        _render_service = RenderService()
    return _render_service
