"""
POST /api/parse-topic — 解析用户输入的投资主题，返回选题角度建议
"""
from fastapi import APIRouter, HTTPException
from ..models.schemas import TopicInput, ParseTopicResponse
from ..services.llm_service import get_llm_service
from ..prompts.parse_topic import PARSE_TOPIC_SYSTEM, PARSE_TOPIC_USER

router = APIRouter()


@router.post("/parse-topic", response_model=ParseTopicResponse)
async def parse_topic(body: TopicInput):
    """解析投资主题，返回 3-5 个选题角度"""
    llm = get_llm_service()

    try:
        result = llm.chat_json(
            system_prompt=PARSE_TOPIC_SYSTEM,
            user_prompt=PARSE_TOPIC_USER.format(raw=body.raw),
            temperature=0.7,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI 解析失败: {str(e)}")

    # 验证返回结构
    if "keyword" not in result or "suggestions" not in result:
        raise HTTPException(status_code=500, detail="AI 返回格式异常，请重试")

    # 限制建议数量
    suggestions = result.get("suggestions", [])[:5]

    return ParseTopicResponse(
        parsed={
            "keyword": result["keyword"],
            "type": result.get("type", "free"),
            "suggestions": suggestions,
        }
    )
