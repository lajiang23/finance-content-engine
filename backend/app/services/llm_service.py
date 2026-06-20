"""
LLM 服务 — 封装 DeepSeek / Claude API 调用，含自动故障转移
"""
import json
import os
import re
import httpx
from pathlib import Path
from typing import Optional

import yaml


class LLMService:
    """多 LLM 提供商封装，支持 DeepSeek（主力）+ Claude（备选）自动故障转移"""

    def __init__(self, config_path: Optional[str] = None):
        self.config = self._load_config(config_path)
        self.deepseek_key = os.getenv("DEEPSEEK_API_KEY", "")
        self.claude_key = os.getenv("CLAUDE_API_KEY", "")

        # 也从 config.yaml 读取
        ai_cfg = self.config.get("ai", {})
        if ai_cfg.get("deepseek_api_key") and not self.deepseek_key:
            self.deepseek_key = ai_cfg["deepseek_api_key"]
        if ai_cfg.get("claude_api_key") and not self.claude_key:
            self.claude_key = ai_cfg["claude_api_key"]

        self.provider = ai_cfg.get("provider", "deepseek")
        self.http = httpx.Client(timeout=60.0)

    def _load_config(self, config_path: Optional[str]) -> dict:
        """加载 config.yaml"""
        if config_path is None:
            # 向上查找 config.yaml
            search = Path(__file__)
            for _ in range(5):
                search = search.parent
                candidate = search / "config.yaml"
                if candidate.exists():
                    config_path = str(candidate)
                    break
        if config_path and Path(config_path).exists():
            with open(config_path, "r", encoding="utf-8") as f:
                return yaml.safe_load(f) or {}
        return {}

    def chat(self, system_prompt: str, user_prompt: str, temperature: float = 0.7) -> str:
        """
        调用 LLM，自动故障转移：DeepSeek → Claude
        返回模型原始文本响应
        """
        # 主力：DeepSeek
        if self.provider in ("deepseek", "both") and self.deepseek_key:
            try:
                return self._call_deepseek(system_prompt, user_prompt, temperature)
            except Exception as e:
                print(f"[LLM] DeepSeek 调用失败: {e}，尝试切换到 Claude...")

        # 备选：Claude
        if self.provider in ("claude", "both") and self.claude_key:
            try:
                return self._call_claude(system_prompt, user_prompt, temperature)
            except Exception as e:
                print(f"[LLM] Claude 调用也失败: {e}")

        raise RuntimeError("所有 LLM 提供商均不可用，请检查 API Key 配置")

    def _call_deepseek(self, system_prompt: str, user_prompt: str, temperature: float) -> str:
        """调用 DeepSeek API"""
        resp = self.http.post(
            "https://api.deepseek.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {self.deepseek_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": "deepseek-chat",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": temperature,
                "max_tokens": 4096,
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]

    def _call_claude(self, system_prompt: str, user_prompt: str, temperature: float) -> str:
        """调用 Claude API"""
        resp = self.http.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": self.claude_key,
                "anthropic-version": "2023-06-01",
                "Content-Type": "application/json",
            },
            json={
                "model": "claude-sonnet-4-6",
                "max_tokens": 4096,
                "temperature": temperature,
                "system": system_prompt,
                "messages": [{"role": "user", "content": user_prompt}],
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return data["content"][0]["text"]

    def chat_json(self, system_prompt: str, user_prompt: str, temperature: float = 0.7) -> dict:
        """
        调用 LLM 并解析 JSON 响应。
        自动处理 markdown 代码块包裹、尾逗号等常见问题。
        失败自动重试 1 次。
        """
        for attempt in range(2):
            try:
                raw = self.chat(system_prompt, user_prompt, temperature)
                return self._parse_json(raw)
            except (json.JSONDecodeError, ValueError) as e:
                if attempt == 1:
                    raise ValueError(f"LLM 返回格式错误（已重试）: {e}")
                print(f"[LLM] JSON 解析失败，重试中... ({e})")

        raise ValueError("LLM 返回格式错误，重试后仍失败")

    def _parse_json(self, raw: str) -> dict:
        """从 LLM 原始输出中提取 JSON"""
        # 去除 markdown 代码块包裹
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            # 找到第一个换行后的内容
            lines = cleaned.split("\n")
            # 去掉第一行的 ```json 或 ```
            if lines[0].startswith("```"):
                lines = lines[1:]
            # 去掉最后一行的 ```
            if lines and lines[-1].strip() == "```":
                lines = lines[:-1]
            cleaned = "\n".join(lines)

        # 处理尾逗号（常见 LLM 输出问题）
        cleaned = re.sub(r",\s*}", "}", cleaned)
        cleaned = re.sub(r",\s*]", "]", cleaned)

        return json.loads(cleaned)


# 全局单例
_llm_service: Optional[LLMService] = None


def get_llm_service() -> LLMService:
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService()
    return _llm_service
