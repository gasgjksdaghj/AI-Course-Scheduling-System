"""
Dify 平台集成 - Prompt 工程管理
"""
import requests
import os
from typing import Dict, Any


class DifyClient:
    """Dify 平台客户端"""

    def __init__(self):
        self.api_key = os.getenv("DIFY_API_KEY")
        self.base_url = os.getenv("DIFY_BASE_URL", "https://api.dify.ai/v1")
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

    async def call_workflow(self, workflow_id: str, inputs: Dict[str, Any]) -> Dict:
        """调用 Dify 工作流"""
        url = f"{self.base_url}/workflows/{workflow_id}/run"
        response = requests.post(url, json={"inputs": inputs}, headers=self.headers)
        return response.json()

    async def parse_scheduling_request(self, user_input: str) -> Dict:
        """解析排课请求 - 使用 Dify Prompt 模板"""
        # 调用 Dify 的排课约束解析工作流
        pass
