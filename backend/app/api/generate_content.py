"""
POST /api/generate-content — 生成完整的 6 页轮播图内容
"""
import uuid
from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateContentRequest, GenerateContentResponse, ContentProject
from ..services.llm_service import get_llm_service
from ..prompts.generate_content import GENERATE_CONTENT_SYSTEM, PERSONA_TONES

router = APIRouter()


@router.post("/generate-content", response_model=GenerateContentResponse)
async def generate_content(body: GenerateContentRequest):
    """根据主题和角度生成完整 6 页内容"""
    llm = get_llm_service()

    # 获取人设配置
    persona_cfg = PERSONA_TONES.get(body.persona)
    if not persona_cfg:
        raise HTTPException(status_code=400, detail=f"未知人设: {body.persona}")

    # 构建 prompt
    system_prompt = GENERATE_CONTENT_SYSTEM.format(
        topic=body.topic,
        angle=body.angle,
        persona_tone=persona_cfg["tone"],
        persona_example=persona_cfg["example"],
    )

    user_prompt = f"请为主题「{body.topic}」从角度「{body.angle}」生成 6 页轮播图内容。直接返回 JSON。"

    try:
        result = llm.chat_json(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            temperature=0.8,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI 生成失败: {str(e)}")

    # 验证并构建 ContentProject
    try:
        cover = result["cover"]
        content_pages = result["contentPages"]
        cta = result["cta"]

        # 确保恰好 4 页内容
        if len(content_pages) < 4:
            raise ValueError("内容页不足 4 页")
        content_pages = content_pages[:4]

        # 确保每页 2-3 张卡片
        for page in content_pages:
            if len(page.get("cards", [])) < 2:
                page["cards"].append({
                    "label": "补充",
                    "content": "✋ [这里可以补充你的真实经验或想法]",
                    "style": "tip",
                })
            page["cards"] = page["cards"][:3]

        project = ContentProject(
            id=str(uuid.uuid4())[:8],
            topic=body.topic,
            persona=body.persona,
            cover=cover,
            contentPages=content_pages,
            cta=cta,
        )
    except (KeyError, ValueError) as e:
        raise HTTPException(status_code=500, detail=f"AI 返回内容不完整: {str(e)}")

    return GenerateContentResponse(project=project)
