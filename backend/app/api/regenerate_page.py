"""
POST /api/regenerate-page — 根据用户反馈重新生成某一页内容
"""
import json
from fastapi import APIRouter, HTTPException
from ..models.schemas import RegeneratePageRequest, RegeneratePageResponse
from ..services.llm_service import get_llm_service
from ..prompts.regenerate_page import REGENERATE_PAGE_SYSTEM, REGENERATE_PAGE_USER

router = APIRouter()


@router.post("/regenerate-page", response_model=RegeneratePageResponse)
async def regenerate_page(body: RegeneratePageRequest):
    """根据用户反馈重新生成某一页"""
    llm = get_llm_service()

    # 这里需要从某处获取当前项目数据
    # MVP 阶段：前端在请求中传递当前页的 JSON
    # V2 会加入数据库持久化
    try:
        result = llm.chat_json(
            system_prompt=REGENERATE_PAGE_SYSTEM,
            user_prompt=REGENERATE_PAGE_USER.format(
                current_page="（前端传递的当前页面内容）",
                feedback=body.feedback,
                context=f"项目ID: {body.projectId}, 页面索引: {body.pageIndex}",
            ),
            temperature=0.8,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI 重新生成失败: {str(e)}")

    return RegeneratePageResponse(page=result)
