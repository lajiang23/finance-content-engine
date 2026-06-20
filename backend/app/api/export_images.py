"""
POST /api/export-images — 渲染 6 张轮播图 PNG
"""
from fastapi import APIRouter, HTTPException
from ..models.schemas import ExportImagesRequest, ExportImagesResponse
from ..services.template_service import get_template_service
from ..services.render_service import get_render_service

router = APIRouter()


@router.post("/export-images", response_model=ExportImagesResponse)
async def export_images(body: ExportImagesRequest):
    """将 ContentProject 渲染为 6 张 base64 PNG"""
    try:
        # 1. 渲染 HTML
        tmpl = get_template_service()
        html_pages = tmpl.render_all(
            project=body.project,
            brand_name="财经内容引擎",  # 默认品牌名，V2 从配置读取
            author_name="作者",
        )

        # 2. 截图 + 后处理 → base64
        render = get_render_service()
        images = render.render_all_base64(html_pages)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"图片渲染失败: {str(e)}")

    return ExportImagesResponse(images=images)
