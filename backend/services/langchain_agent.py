"""
LangChain 智能体架构 - 排课任务编排
"""
from langchain.agents import AgentExecutor, create_openai_functions_agent
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_community.chat_models import ChatOpenAI
from typing import Dict, Any
import os


class SchedulingAgent:
    """排课智能体 - 基于 LangChain 的任务编排"""

    def __init__(self):
        self.llm = ChatOpenAI(
            model=os.getenv("QWEN_MODEL", "qwen-max"),
            api_key=os.getenv("QWEN_API_KEY"),
            base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
        )
        self.setup_agent()

    def setup_agent(self):
        """初始化智能体"""
        prompt = ChatPromptTemplate.from_messages([
            ("system", """你是一个专业的教务排课助手。
            你的任务是理解教务人员的自然语言需求，并提取关键的排课约束条件。

            需要提取的信息包括：
            - 课程名称
            - 教师姓名
            - 上课时间（星期几、第几节课）
            - 教室编号
            - 班级信息
            - 特殊要求或约束条件
            """),
            MessagesPlaceholder(variable_name="chat_history", optional=True),
            ("human", "{input}"),
            MessagesPlaceholder(variable_name="agent_scratchpad"),
        ])

        self.prompt = prompt

    async def parse_constraint(self, user_input: str) -> Dict[str, Any]:
        """解析用户输入的排课约束"""
        # 这里是约束解析的核心逻辑
        pass
