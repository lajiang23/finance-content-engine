"""
财经内容引擎 — FastAPI 后端入口
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import parse_topic, generate_content, regenerate_page, export_images

app = FastAPI(
    title="财经内容引擎",
    description="输入投资主题 → 产出小红书轮播图内容包",
    version="0.1.0",
)

# CORS — 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(parse_topic.router, prefix="/api", tags=["内容生成"])
app.include_router(generate_content.router, prefix="/api", tags=["内容生成"])
app.include_router(regenerate_page.router, prefix="/api", tags=["内容生成"])
app.include_router(export_images.router, prefix="/api", tags=["图像导出"])


@app.get("/api/health")
async def health():
    """健康检查"""
    return {"status": "ok", "version": "0.1.0"}


@app.get("/api/personas")
async def get_personas():
    """获取可用人设列表"""
    from .prompts.generate_content import PERSONA_TONES
    return [
        {
            "id": pid,
            "name": cfg["name"],
            "description": cfg["tone"].split("\n")[0] if cfg["tone"] else "",
        }
        for pid, cfg in PERSONA_TONES.items()
    ]
