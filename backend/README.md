# 智能排课系统 - 后端服务

## 技术架构

本后端服务基于以下技术栈构建：

- **框架**: FastAPI
- **AI 框架**: LangChain
- **大语言模型**: 通义千问 (qwen-max)
- **向量数据库**: Milvus
- **Prompt 管理**: Dify 平台
- **数据库**: MySQL + SQLAlchemy

## 核心功能模块

### 1. 智能体架构 (LangChain Agent)
- 任务编排式智能体设计
- 排课、调课、咨询任务流程模块化
- 基于 LangChain 的工作流管理

### 2. 约束解析模块
- 自然语言理解与信息抽取
- 使用 qwen-max API 解析教务指令
- 结构化约束条件生成

### 3. RAG 知识库
- 基于 Milvus 的向量存储
- 教务规则文档向量化
- 上下文检索与规则参考

### 4. Dify 集成
- Prompt 模板管理
- 工作流编排
- 多场景任务支持

## 快速开始

### 环境要求
- Python >= 3.9
- Milvus >= 2.3
- MySQL >= 8.0

### 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

### 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入相应的配置信息
```

### 启动服务

```bash
python main.py
```

服务将在 http://localhost:8000 启动

## API 文档

启动服务后访问：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
