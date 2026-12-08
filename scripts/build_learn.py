#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_learn.py — 把 D:\\agent\\Qwen 与 D:\\agent\\B-learn-llm 的精选自学资料
构建为站内静态图文页（web/learn/{slug}.html + .md）及数据索引（web/assets/data/learn.json），
同时将两款交互学习工具（技能树全景图、知识远征地图）自托管化接入 web/learn/。

用法:
    python scripts/build_learn.py
"""

import argparse
import html
import json
import math
import re
import sys
from pathlib import Path

import markdown

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))
from sync_nav import render_nav  # noqa: E402

DEFAULT_QWEN = Path(r"D:\agent\Qwen")
DEFAULT_BLEARN = Path(r"D:\agent\B-learn-llm")
DEFAULT_OUT = REPO_ROOT / "web" / "learn"
DEFAULT_JSON = REPO_ROOT / "web" / "assets" / "data" / "learn.json"

TRACKS = [
    {
        "id": "qwen-finetune",
        "title": "大模型从零到微调（Qwen 实战线）",
        "icon": "🤖",
        "badge": "阶段 0 ~ 6 + 实战",
        "desc": "从 Ollama 本地跑模型、Python 基础、代码加载、概念补课，到 LLaMA-Factory 微调、VLM 视觉与多模态深水区。每阶段含教材、实验手册与验收题。",
    },
    {
        "id": "transformer-books",
        "title": "Transformer 技能书（模型大陆）",
        "icon": "📘",
        "badge": "7 本图解 + 手算",
        "desc": "从张量形状、Embedding、QKV、Attention 到 MHA、LoRA 与 SFT，每本 9 章结构，配手算例题与排错档案。",
    },
    {
        "id": "ai-research",
        "title": "AI 路线与科研方法",
        "icon": "🧭",
        "badge": "Agent / 论文全流程",
        "desc": "Agent 与 AI Infra 技能扩展路线、Agent 八大常见架构速览，以及理工科从查文献到投递返修的论文写作全流程。",
    },
]

# (track, stage, root_key, rel_path, slug, title_override, format_label, summary)
DOCS = [
    # ── Track 1: Qwen 从零到微调 ──
    ("qwen-finetune", "路线总览", "qwen", "学习路线-从零到微调.md", "qwen-roadmap",
     "学习路线总览：从零到微调", "路线图",
     "6~8 周从零到能独立微调 Qwen 与多模态入门的全局路线与阶段打卡表。"),

    ("qwen-finetune", "阶段 0 · Ollama 本地部署", "qwen", "阶段0-Ollama/全流程学习文档-Ollama从下载到配置模型.md", "qwen-s0-ollama-full",
     "阶段 0 主教程：Ollama 从下载到配置模型", "主教材",
     "从安装 Ollama、理解服务与客户端，到拉取并运行第一个本地 Qwen 模型。"),
    ("qwen-finetune", "阶段 0 · Ollama 本地部署", "qwen", "阶段0-Ollama/教程-一步一步配置模型.md", "qwen-s0-setup",
     "阶段 0 实战：一步一步配置模型", "实操教程",
     "对照实操的配置步骤指南：环境变量、模型路径与常见坑排查。"),
    ("qwen-finetune", "阶段 0 · Ollama 本地部署", "qwen", "阶段0-Ollama/Ollama使用指南.md", "qwen-s0-guide",
     "Ollama 日常命令速查指南", "速查手册",
     "run / list / ps / stop / create 等日常高频命令一页速查。"),
    ("qwen-finetune", "阶段 0 · Ollama 本地部署", "qwen", "阶段0-Ollama/Linux命令指南-跑大模型常用.md", "qwen-s0-linux",
     "跑大模型常用的 Linux / 终端命令指南", "工具书",
     "目录、权限、进程、端口、日志与环境排错常用终端命令。"),
    ("qwen-finetune", "阶段 0 · Ollama 本地部署", "qwen", "阶段0-Ollama/练习题-阶段0验收-带答案.md", "qwen-s0-quiz",
     "阶段 0 验收练习题（带答案）", "验收题",
     "19 道阶段 0 通关自测题与详尽解析。"),

    ("qwen-finetune", "阶段 1 · Python 基础", "qwen", "experiments/阶段1-Python/实验手册.md", "qwen-s1-lab",
     "阶段 1 热身实验手册：Python 生存级 5 连", "实验手册",
     "只学微调必需的 20 行级 Python：变量、字典、循环、函数与包导入。"),
    ("qwen-finetune", "阶段 1 · Python 基础", "qwen", "阶段1-Python基础/练习题-阶段1验收-带答案.md", "qwen-s1-quiz",
     "阶段 1 验收练习题（带答案）", "验收题",
     "配合 5 个热身实验的 16 道查漏补缺练习与答案。"),

    ("qwen-finetune", "阶段 2 · 代码加载模型", "qwen", "阶段2-代码加载模型/阶段2-用代码加载模型.md", "qwen-s2-load-model",
     "阶段 2 教材：用 Python 代码加载模型", "主教材",
     "认识 safetensors / config.json / tokenizer.json，用 transformers 跑通生成与对话。"),
    ("qwen-finetune", "阶段 2 · 代码加载模型", "qwen", "experiments/阶段2-代码加载模型/实验手册.md", "qwen-s2-lab",
     "阶段 2 实验手册：Base vs Instruct 与采样参数", "实验手册",
     "亲手对比 Base 续写与 Instruct 对话，实验 temperature 等采样旋钮。"),
    ("qwen-finetune", "阶段 2 · 代码加载模型", "qwen", "阶段2-代码加载模型/练习题-阶段2验收-带答案.md", "qwen-s2-quiz",
     "阶段 2 验收练习题（带答案）", "验收题",
     "17 道模型文件结构、加载与推理参数自测题。"),

    ("qwen-finetune", "阶段 3 · 概念补课", "qwen", "阶段3-概念补课/阶段3-概念补课.md", "qwen-s3-concepts",
     "阶段 3 教材：微调世界的行话地图", "主教材",
     "预训练 vs SFT、对齐、LoRA、QLoRA、量化、MoE 与数据格式的直观坐标系。"),
    ("qwen-finetune", "阶段 3 · 概念补课", "qwen", "experiments/阶段3-概念验证/实验手册.md", "qwen-s3-lab",
     "阶段 3 实验手册：6 个脚本验证核心概念", "实验手册",
     "解剖 config、算参数账与 KV Cache 账本、探针观察 Attention 与困惑度。"),
    ("qwen-finetune", "阶段 3 · 概念补课", "qwen", "阶段3-概念补课/练习题-阶段3验收-带答案.md", "qwen-s3-quiz",
     "阶段 3 验收练习题（带答案）", "验收题",
     "17 道核心概念与场景判断验收题。"),

    ("qwen-finetune", "阶段 4 · 微调实战", "qwen", "阶段4-微调实战/阶段4-LLaMA-Factory微调实战.md", "qwen-s4-llamafactory",
     "阶段 4 实战：LLaMA-Factory 亲手微调第一个模型", "实战手册",
     "Colab T4 + LLaMA-Factory 完成 identity LoRA 微调、CLI 验收与避坑。"),
    ("qwen-finetune", "阶段 4 · 微调实战", "qwen", "阶段4-微调实战/阶段4-微调原理课.md", "qwen-s4-theory",
     "阶段 4 原理课：流水线每一环为什么这样设计", "原理教材",
     "把训练步数、学习率、LoRA 秩、Loss 曲线挂在亲手跑过的微调实验上讲透。"),
    ("qwen-finetune", "阶段 4 · 微调实战", "qwen", "阶段4-微调实战/阶段4-Export合并导出.md", "qwen-s4-export",
     "阶段 4 补篇：Export 合并导出实操", "实操教程",
     "把 LoRA 适配器权重合并回原模型，得到独立完整权重。"),
    ("qwen-finetune", "阶段 4 · 微调实战", "qwen", "experiments/阶段4-微调/实验手册.md", "qwen-s4-lab",
     "阶段 4 实验手册：步数计算、数据质检与手动一步 SFT", "实验手册",
     "4 个本地脚本亲手算训练步数、质检数据集、并手推一步 SFT 梯度更新。"),
    ("qwen-finetune", "阶段 4 · 微调实战", "qwen", "阶段4-微调实战/练习题-阶段4毕业答辩-带答案.md", "qwen-s4-quiz",
     "阶段 4 毕业答辩题（带答案）", "毕业答辩",
     "16 道微调实战与原理答辩题，检验是否真正吃透 SFT 与 LoRA。"),

    ("qwen-finetune", "阶段 5 · 视觉模型与深水区", "qwen", "阶段5-视觉模型/阶段5-视觉模型.md", "qwen-s5-vl",
     "阶段 5 教材：视觉大模型（Qwen3-VL）三站实战", "主教材",
     "从 Ollama 跑视觉模型、transformers 解剖图像 token 到 Colab LoRA 微调。"),
    ("qwen-finetune", "阶段 5 · 视觉模型与深水区", "qwen", "阶段5-视觉模型/阶段5-深水区上-网络架构与后训练.md", "qwen-s5-arch",
     "阶段 5 深水区（上）：网络架构与后训练", "深水区教材",
     "零件级拆解 GQA、RoPE、SwiGLU、MoE，以及 SFT / RLHF / DPO / GRPO / 蒸馏。"),
    ("qwen-finetune", "阶段 5 · 视觉模型与深水区", "qwen", "阶段5-视觉模型/阶段5-深水区下-推理加速与高效微调.md", "qwen-s5-accel",
     "阶段 5 深水区（下）：推理加速与高效微调全景", "深水区教材",
     "KV Cache 显存实算、FlashAttention、vLLM、投机解码与 PEFT 全家福。"),
    ("qwen-finetune", "阶段 5 · 视觉模型与深水区", "qwen", "阶段5-视觉模型/练习题-阶段5验收-带答案.md", "qwen-s5-quiz",
     "阶段 5 验收练习题（带答案）", "验收题",
     "26 道视觉与深水区架构/推理/微调综合验收题。"),

    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/阶段6-多模态路线图.md", "qwen-s6-roadmap",
     "阶段 6 路线图：多模态纵深专线", "路线图",
     "把'会用 VLM'变成'吃透 VLM'的多模态专题路线与毕业设计方向。"),
    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/62-图像预处理管线.md", "qwen-s6-preprocess",
     "6.2 图像预处理管线：从像素到 Patch", "专题教材",
     "动态分辨率、归一化、Patch 切分与 pixel_values 张量流向。"),
    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/63-ViT解剖.md", "qwen-s6-vit",
     "6.3 ViT 解剖：视觉编码器内部结构", "专题教材",
     "Patch Embedding、位置编码与 ViT Transformer Block 逐层解剖。"),
    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/64-CLIP与对齐.md", "qwen-s6-clip",
     "6.4 CLIP 与跨模态对齐", "专题教材",
     "对比学习如何把图像和文本映射到同一语义空间，以及 Projector 投影层设计。"),
    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/65-多模态微调深挖.md", "qwen-s6-finetune",
     "6.5 多模态微调深挖：冻结策略与两阶段训练", "专题教材",
     "LLaVA 两阶段训练范式、模块冻结选择与多模态对话数据格式。"),
    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/读论文导读No1-VisualInstructionTuning(LLaVA).md", "qwen-s6-llava",
     "论文精读导读 No.1：LLaVA（Visual Instruction Tuning）", "论文导读",
     "逐节导读与自测 5 题，对照前面所学直读多模态开山论文原文。"),
    ("qwen-finetune", "阶段 6 · 多模态深入", "qwen", "阶段6-多模态深入/练习题-阶段6验收-带答案.md", "qwen-s6-quiz",
     "阶段 6 验收练习题（带答案）", "验收题",
     "覆盖预处理、ViT、CLIP 与多模态微调的 21 道验收题。"),

    ("qwen-finetune", "实战出口与进阶", "qwen", "接手第三方模型检查清单.md", "qwen-model-checklist",
     "接手第三方模型检查清单（0~5 关）", "实战清单",
     "拿到基于 Qwen 的陌生模型第一天怎么体检、建基线、算三本账与开工。"),
    ("qwen-finetune", "实战出口与进阶", "qwen", "进阶1-把苏苏装进Ollama.md", "qwen-adv-ollama",
     "进阶 1：把微调模型量化打包进 Ollama", "进阶教程",
     "合并权重 → 转 GGUF → Q4 量化 → 编写 Modelfile → 本地一键运行。"),

    # ── Track 2: Transformer 技能书 ──
    ("transformer-books", "技能书总览", "blearn", "学习资料/技能书/model-transformer-chain/README.md", "tf-index",
     "技能书索引 · Transformer 山脉", "总目录",
     "12 节点 Transformer 知识链的等级、前置依赖与 9 章学习法说明。"),
    ("transformer-books", "基础表示", "blearn", "学习资料/技能书/model-transformer-chain/01-TensorShape-张量与形状.md", "tf-01-tensor-shape",
     "01 · Tensor Shape（张量与形状）", "技能书",
     "看懂 [B, seq, hidden] 三维张量在模型里的流动与维度账。"),
    ("transformer-books", "基础表示", "blearn", "学习资料/技能书/model-transformer-chain/02-Embedding-词向量与嵌入层.md", "tf-02-embedding",
     "02 · Embedding（词向量与嵌入层）", "技能书",
     "Token ID 如何查表变成连续向量，以及 Base 与 Instruct 词表差异。"),
    ("transformer-books", "注意力核心", "blearn", "学习资料/技能书/model-transformer-chain/03-QKV-查询键值.md", "tf-03-qkv",
     "03 · Q, K, V（查询、键、值）", "技能书",
     "三个线性投影矩阵如何把同一个向量分饰三角，实现信息检索。"),
    ("transformer-books", "注意力核心", "blearn", "学习资料/技能书/model-transformer-chain/04-Attention-注意力与Softmax.md", "tf-04-attention",
     "04 · Attention & Softmax（注意力与归一化）", "技能书",
     "公式拆解、为什么除以 √d_k、Causal Mask 与 3-token 手算例题。"),
    ("transformer-books", "注意力核心", "blearn", "学习资料/技能书/model-transformer-chain/05-MHA-多头注意力.md", "tf-05-mha",
     "05 · MHA（多头注意力）", "技能书",
     "为什么拆成多个 Head 并行关注不同子空间，以及与 GQA 的演进关系。"),
    ("transformer-books", "微调与对齐", "blearn", "学习资料/技能书/model-transformer-chain/10-LoRA-低秩适应微调.md", "tf-10-lora",
     "10 · LoRA（低秩适应微调）", "技能书",
     "A×B 低秩旁路矩阵如何以极少参数量完成高效适配，参数量手算。"),
    ("transformer-books", "微调与对齐", "blearn", "学习资料/技能书/model-transformer-chain/11-SFT-监督微调.md", "tf-11-sft",
     "11 · SFT（监督微调）", "技能书",
     "Labels 掩码、Loss 只算回答部分、过拟合与灾难性遗忘的权衡。"),

    # ── Track 3: AI 路线与科研方法 ──
    ("ai-research", "AI 工程路线", "blearn", "学习资料/技能扩展路线图_Agent与AIInfra【zcode整理】.md", "ai-skill-roadmap",
     "技能扩展路线图：Agent 与 AI Infra", "路线图",
     "覆盖基本功、Prompt 上下文工程、Agent 工程、推理/训练 Infra 与压缩的 7 分支技能树。"),
    ("ai-research", "AI 工程路线", "blearn", "学习资料/Agent参考资料/AI Agent八大常见架构速览.md", "agent-architectures",
     "AI Agent 八大常见架构速览", "架构笔记",
     "ReAct、Plan-and-Execute、Reflexion、Multi-Agent 等八大主流 Agent 架构对比。"),
    ("ai-research", "科研与论文方法", "blearn", "学习资料/学术写作与科研方法/论文写作与学术道德-笔记.md", "research-writing-ethics",
     "论文写作与学术道德笔记", "课程笔记",
     "理工科论文结构、文献引用规范与学术不端红线梳理。"),
    ("ai-research", "科研与论文方法", "blearn", "学习资料/学术写作与科研方法/焚决备份-20261012/焚决-索引卷.md", "fenjue-index",
     "理工科发论文全流程 · 索引卷", "索引卷",
     "《焚决》全卷目录索引：期刊认知、检索阅读、写作修改与审稿返修导航。"),
    ("ai-research", "科研与论文方法", "blearn", "学习资料/学术写作与科研方法/焚决备份-20261012/焚决.md", "fenjue-guide",
     "焚决：从「什么是期刊」到「发论文流水线」全流程", "长篇指南",
     "覆盖期刊/分区/OA 常识，以及 Search → Read → Manage → Write → Revise → Submit → Response 全流程。"),
]

# 脱敏与路径清洗规则（只改生成产物，不改源文件）
SANITIZE_RULES = [
    (re.compile(r"C:[\\/]Users[\\/]苏登辉"), r"C:\\Users\\<用户名>"),
    (re.compile(r"D:[\\/]agent[\\/]Qwen[\\/]?"), "~/Qwen/"),
    (re.compile(r"D:[\\/]agent[\\/]B-learn-llm[\\/]?"), "~/B-learn-llm/"),
    (re.compile(r"E:[\\/][^\s)`\"'<>]+"), "<本地课程盘资源>"),
    (re.compile(r"苏登辉"), "苏苏"),
    (re.compile(r"18437861754"), "<已脱敏电话>"),
]

MATH_BLOCK_RE = re.compile(r"\$\$\s*(.+?)\s*\$\$", re.DOTALL)
ANCHOR_RE = re.compile(r'<a\s+href="([^"]*)"[^>]*>(.*?)</a>', re.DOTALL)

KATEX_HEAD_EXTRA = (
    '<link rel="stylesheet" href="/assets/vendor/katex/katex.min.css">\n'
    '  <script defer src="/assets/vendor/katex/katex.min.js"></script>\n'
    '  <script defer src="/assets/vendor/katex/auto-render.min.js"></script>\n'
    '  <script>'
    'document.addEventListener("DOMContentLoaded", function () {'
    'try { renderMathInElement(document.querySelector(".essay-body"), {'
    'delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }]'
    '}); } catch (e) {}'
    '});</script>'
)

PAGE_TEMPLATE = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{TITLE}} - 学习中心 - Susu</title>
  <meta name="description" content="{{TRACK_TITLE}} · {{STAGE}}：{{SUMMARY}}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{{TITLE}} - Susu 学习中心">
  <meta property="og:url" content="https://susu-2x9.pages.dev/learn/{{SLUG}}.html">
  <meta property="og:image" content="https://susu-2x9.pages.dev/assets/img/og-cover.jpg">
  <meta property="og:description" content="{{TRACK_TITLE}} · {{STAGE}}：{{SUMMARY}}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="https://susu-2x9.pages.dev/learn/{{SLUG}}.html">
  <link rel="alternate" type="application/rss+xml" title="工具随笔 RSS" href="https://susu-2x9.pages.dev/rss.xml">
  <link rel="stylesheet" href="/assets/css/style.css">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🌸</text></svg>">
  <script>(function(){document.documentElement.className+=' js';try{var t=localStorage.getItem('susu-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}})();</script>
  <style>
    .note-toc { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 18px 22px; margin: 20px 0 26px; }
    .note-toc-title { font-size: .95rem; font-weight: 600; color: var(--text-primary); margin-bottom: 10px; }
    .note-toc ul { list-style: none; margin: 0; padding: 0; }
    .note-toc ul ul { padding-left: 1.3em; margin-top: 4px; }
    .note-toc li { margin-bottom: 5px; font-size: .92rem; }
    .note-toc a { color: var(--text-secondary); }
    .note-toc a:hover { color: var(--accent-purple); }
    .note-toc .toc-l1 > a { color: var(--text-primary); font-weight: 600; }
    .essay-body { overflow-wrap: anywhere; }
    .essay-body h2 { margin: 30px 0 14px; padding-bottom: 8px; border-bottom: 1px solid var(--border-color); }
    .essay-body h3 { margin: 24px 0 10px; }
    .essay-body h4 { margin: 18px 0 8px; }
    .essay-body ul, .essay-body ol { margin: 0 0 14px 1.6em; }
    .essay-body li { margin-bottom: 6px; color: var(--text-soft); font-size: .95rem; line-height: 1.85; }
    .essay-body a { color: var(--accent-blue); }
    .essay-body a:hover { text-decoration: underline; }
    .essay-body strong { color: var(--text-primary); }
    .essay-body blockquote { margin: 0 0 16px; padding: 10px 16px; border-left: 3px solid var(--accent-purple); background: var(--bg-secondary); border-radius: 0 8px 8px 0; color: var(--text-secondary); }
    .essay-body blockquote p { font-size: .92rem; margin-bottom: 6px; }
    .essay-body hr { border: 0; border-top: 1px solid var(--border-color); margin: 26px 0; }
    .essay-body code { font-family: Consolas, 'JetBrains Mono', Menlo, monospace; font-size: .88em; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 6px; padding: 1px 6px; color: var(--accent-orange); }
    .essay-body pre { background: #10131a; border: 1px solid var(--border-color); border-radius: 10px; padding: 16px 18px; overflow-x: auto; margin: 0 0 16px; line-height: 1.6; }
    .essay-body pre code { background: none; border: 0; padding: 0; color: #d7dce5; font-size: .88rem; }
    .essay-body .math-block { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 10px; padding: 14px 18px; margin: 0 0 16px; overflow-x: auto; text-align: center; font-family: 'Cambria Math', 'STIX Two Math', 'Times New Roman', serif; font-size: 1rem; color: var(--text-primary); }
    .essay-body table { display: table; min-width: 100%; border-collapse: collapse; margin: 0; font-size: .9rem; }
    .essay-body .table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 0 0 16px; border-radius: 10px; }
    .essay-body .table-scroll table { margin: 0; }
    .essay-body th, .essay-body td { overflow-wrap: anywhere; border: 1px solid var(--border-color); padding: 8px 12px; text-align: left; vertical-align: top; }
    .essay-body th { background: var(--bg-secondary); color: var(--text-primary); font-weight: 600; }
    .essay-body tbody tr:nth-child(even) { background: rgba(128, 128, 128, 0.06); }
    .katex-mathml { position: absolute; clip: rect(1px, 1px, 1px, 1px); width: 1px; height: 1px; overflow: hidden; }
    .learn-pager { display: flex; justify-content: space-between; gap: 14px; margin-top: 28px; flex-wrap: wrap; }
    .learn-pager a { flex: 1 1 220px; padding: 14px 18px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); text-decoration: none; transition: var(--transition); }
    .learn-pager a:hover { border-color: var(--accent-purple); transform: translateY(-2px); }
    .learn-pager .lp-dir { display: block; font-size: .78rem; color: var(--text-muted); margin-bottom: 4px; }
    .learn-pager .lp-title { display: block; font-size: .95rem; font-weight: 600; color: var(--text-primary); }
    @media (max-width: 768px) {
      .essay-body .table-scroll { overflow: visible; }
      .essay-body table { display: block; min-width: 0; font-size: .85rem; }
      .essay-body thead { display: none; }
      .essay-body tbody, .essay-body tr, .essay-body td { display: block; }
      .essay-body tr { border: 1px solid var(--border-color); border-radius: 10px; margin: 0 0 12px; padding: 4px 0; background: var(--bg-secondary); }
      .essay-body td { border: 0; padding: 6px 12px; }
      .essay-body td[data-label]::before { content: attr(data-label); display: block; color: var(--text-muted); font-size: .75rem; font-weight: 600; margin-bottom: 2px; }
      .essay-body td:first-child { font-weight: 600; color: var(--text-primary); font-size: .92rem; }
      .essay-body td:first-child::before { display: none; }
      .essay-body pre { white-space: pre-wrap; word-break: break-word; }
      .essay-body table code { white-space: normal; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main">跳到主内容</a>
  <nav class="nav" id="nav"><div class="container">
    <a href="/index.html" class="nav-logo">Susu</a>
{{NAV}}
    <div class="nav-right">
      <a class="qr-btn" href="/qr.html" title="扫码打开" aria-label="扫码打开">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h3v3h-3zM20 14v2M20 19v1M17 20h.01"/></svg>
      </a>
      <button class="theme-toggle" id="themeToggle" aria-label="切换主题" title="切换主题">☀️</button>
      <button class="nav-toggle" id="navToggle" type="button" aria-label="打开菜单" aria-expanded="false" aria-controls="navLinks"><span></span><span></span><span></span></button>
    </div>
  </div></nav>

  <main id="main">
  <section class="blog-hero"><div class="container"><div class="section-header">
    <div class="section-tag">{{STAGE}}</div>
    <h1 class="section-title">{{TITLE}}</h1>
    <p class="section-desc">{{TRACK_TITLE}} · <a href="/learn/{{SLUG}}.md">下载 Markdown</a> · <a href="/learn/track.html?t={{TRACK_ID}}">← 返回专题目录</a> · <a href="/study.html">学习中心</a></p>
  </div></div></section>

  <section class="essays"><div class="container">
    <article class="essay note-page">
      <div class="essay-head">
        <span class="essay-num" aria-hidden="true">📖</span>
        <div class="essay-title-wrap"><h2>{{TITLE}}</h2>
        <div class="essay-meta"><span>{{FORMAT}}</span><span>阅读约 {{MINUTES}} 分钟</span></div></div>
      </div>
      {{TOC}}
      <div class="essay-body">{{BODY}}</div>
    </article>

    {{PAGER}}

    <section class="note-comments" aria-label="讨论与纠错">
      <h2>💬 讨论与纠错</h2>
      <p class="note-comments-hint">发现错误、有补充？评论区由 GitHub Discussions 驱动。
        打不开就<a href="https://github.com/sdh0219/susu-tools/discussions" target="_blank" rel="noopener">直接去仓库讨论 →</a></p>
      <div id="comments"></div>
    </section>
  </div></section>
  </main>

  <footer class="footer">
    <div class="container amd-footer-inner">
      <div style="display:flex;align-items:center;gap:12px;">
        <span class="brand-mark">SUSU</span>
        <span style="font-size:0.84rem;color:var(--text-muted);">© 2026 Susu Developer Hub · 全部学习资料免费开放</span>
      </div>
      <div class="amd-footer-links">
        <a href="/index.html">首页</a>
        <a href="/works.html">作品集</a>
        <a href="/study.html">AI 学院</a>
        <a href="/contribute.html">开源社区</a>
        <a href="/qr.html">扫码打开</a>
      </div>
    </div>
  </footer>

  <script src="/assets/js/main.js"></script>
  <script defer src="/assets/js/comments.js"></script>
  <script defer src="/assets/js/reader-ux.js"></script>
  {{HEAD_EXTRA}}
</body>
</html>
"""


def sanitize_text(text: str) -> str:
    for pat, repl in SANITIZE_RULES:
        text = pat.sub(repl, text)
    return text


def protect_math(text: str):
    stash = []

    def repl(m):
        stash.append(m.group(1).strip())
        return f"\n\nMATHBLOCK{len(stash) - 1}PLACEHOLDER\n\n"

    return MATH_BLOCK_RE.sub(repl, text), stash


def restore_math(body_html: str, stash: list) -> str:
    for i, formula in enumerate(stash):
        block = f'<div class="math-block">{html.escape(formula)}</div>'
        para = f"<p>MATHBLOCK{i}PLACEHOLDER</p>"
        if para in body_html:
            body_html = body_html.replace(para, block)
        else:
            body_html = body_html.replace(f"MATHBLOCK{i}PLACEHOLDER", block)
    return body_html


def demote_headings(body_html: str) -> str:
    return re.sub(r"(</?h)([1-5])(?=[\s>])", lambda m: m.group(1) + str(int(m.group(2)) + 1), body_html)


def wrap_tables(body_html: str) -> str:
    def label_rows(table_inner: str) -> str:
        heads = [re.sub(r"<[^>]+>", "", h).strip()
                 for h in re.findall(r"<th[^>]*>(.*?)</th>", table_inner, re.S | re.I)]
        if not heads:
            return table_inner

        def tr_repl(m):
            idx = [0]

            def td_repl(cm):
                i = idx[0]
                idx[0] += 1
                open_tag = cm.group(1)
                if i >= len(heads) or "data-label" in open_tag:
                    return cm.group(0)
                new_open = open_tag[:-1] + ' data-label="%s">' % html.escape(heads[i], quote=True)
                return new_open + cm.group(2) + cm.group(3)

            return re.sub(r"(<td[^>]*>)(.*?)(</td>)", td_repl, m.group(0), flags=re.S | re.I)

        return re.sub(r"<tr[^>]*>.*?</tr>", tr_repl, table_inner, flags=re.S | re.I)

    def table_repl(m):
        open_tag, inner, close = m.group(1), m.group(2), m.group(3)
        inner = label_rows(inner)
        inner = re.sub(r"<tr[^>]*>(?:\s*<td[^>]*>\s*</td>)+\s*</tr>", "", inner, flags=re.I)
        return '<div class="table-scroll">' + open_tag + inner + close + "</div>"

    return re.sub(r"(<table[^>]*>)(.*?)(</table>)", table_repl, body_html, flags=re.S | re.I)


def rewrite_anchors(body_html: str, filename_to_slug: dict) -> str:
    def repl(m):
        href, text = m.group(1), m.group(2)
        if href.startswith(("http://", "https://", "/", "#", "mailto:")):
            return m.group(0)
        clean = href.split("#", 1)[0].split("?", 1)[0]
        basename = clean.rstrip("/").rsplit("/", 1)[-1]
        if basename in filename_to_slug:
            return f'<a href="/learn/{filename_to_slug[basename]}.html">{text}</a>'
        return text

    return ANCHOR_RE.sub(repl, body_html)


def render_toc(tokens: list, skip_name: str) -> str:
    def render_token(tok: dict) -> str:
        children = "".join(render_token(c) for c in tok.get("children", []))
        child_html = f"<ul>{children}</ul>" if children else ""
        cls = ' class="toc-l1"' if tok["level"] == 1 else ""
        return f'<li{cls}><a href="#{tok["id"]}">{html.escape(tok["name"])}</a>{child_html}</li>'

    items = []
    for idx, tok in enumerate(tokens):
        if idx == 0 and tok.get("level") == 1 and tok.get("name") == skip_name:
            items.extend(tok.get("children", []))
            continue
        items.append(tok)
    if not items:
        return ""
    inner = "".join(render_token(t) for t in items)
    return (
        '<nav class="note-toc" aria-label="本页目录">'
        '<div class="note-toc-title" aria-hidden="true">📑 本页目录</div>'
        f"<ul>{inner}</ul></nav>"
    )


def build_interactive_tools(blearn_root: Path, out_dir: Path) -> None:
    """把两款交互学习 HTML 工具自托管化并接入站内返回栏与暗色主题适配。"""
    tools = [
        ("可交互工具/技能树全景图.html", "skill-tree.html", "AI 技能树全景图"),
        ("可交互工具/知识远征地图.html", "expedition-map.html", "知识远征地图"),
    ]
    dark_style = """
<style id="susu-theme-bridge">
  html[data-theme="dark"] body,
  html:not([data-theme="light"]) body {
    background: #101018 !important;
    color: #e8e8ed !important;
  }
  html[data-theme="dark"] .wrap,
  html[data-theme="dark"] .branch-head,
  html[data-theme="dark"] .task-row,
  html[data-theme="dark"] .task-title,
  html[data-theme="dark"] .branch-title,
  html[data-theme="dark"] .region-name,
  html[data-theme="dark"] .stat-val,
  html:not([data-theme="light"]) .wrap,
  html:not([data-theme="light"]) .branch-head,
  html:not([data-theme="light"]) .task-row,
  html:not([data-theme="light"]) .task-title,
  html:not([data-theme="light"]) .branch-title,
  html:not([data-theme="light"]) .region-name,
  html:not([data-theme="light"]) .stat-val {
    color: #e8e8ed !important;
  }
  html[data-theme="dark"] .card,
  html[data-theme="dark"] .panel,
  html[data-theme="dark"] .branch,
  html[data-theme="dark"] .detail,
  html[data-theme="dark"] .detail-box,
  html[data-theme="dark"] .scroll-panel,
  html[data-theme="dark"] .region-panel,
  html[data-theme="dark"] .map-box,
  html:not([data-theme="light"]) .card,
  html:not([data-theme="light"]) .panel,
  html:not([data-theme="light"]) .branch,
  html:not([data-theme="light"]) .detail,
  html:not([data-theme="light"]) .detail-box,
  html:not([data-theme="light"]) .scroll-panel,
  html:not([data-theme="light"]) .region-panel,
  html:not([data-theme="light"]) .map-box {
    background: #1a1a24 !important;
    color: #e8e8ed !important;
    border-color: rgba(240, 182, 50, 0.25) !important;
  }
  html[data-theme="dark"] .tag,
  html[data-theme="dark"] .badge,
  html[data-theme="dark"] .pill,
  html:not([data-theme="light"]) .tag,
  html:not([data-theme="light"]) .badge,
  html:not([data-theme="light"]) .pill {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #e2d9f3 !important;
    border-color: rgba(139, 92, 246, 0.35) !important;
  }
  html[data-theme="dark"] .task-row:hover,
  html:not([data-theme="light"]) .task-row:hover {
    background: rgba(139, 92, 246, 0.16) !important;
  }
  html[data-theme="dark"] h1, html[data-theme="dark"] h2, html[data-theme="dark"] h3,
  html:not([data-theme="light"]) h1, html:not([data-theme="light"]) h2, html:not([data-theme="light"]) h3 {
    color: #f3e6c8 !important;
  }
  html[data-theme="dark"] .muted, html[data-theme="dark"] .sub, html[data-theme="dark"] .desc,
  html[data-theme="dark"] .task-meta, html[data-theme="dark"] .foot,
  html:not([data-theme="light"]) .muted, html:not([data-theme="light"]) .sub, html:not([data-theme="light"]) .desc,
  html:not([data-theme="light"]) .task-meta, html:not([data-theme="light"]) .foot {
    color: #a6a8b8 !important;
  }
  html[data-theme="dark"] button,
  html:not([data-theme="light"]) button {
    background: #212232 !important;
    color: #e8e8ed !important;
    border-color: rgba(240, 182, 50, 0.35) !important;
  }
</style>
<script>(function(){try{var t=localStorage.getItem('susu-theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
"""
    top_bar = (
        '\n<div id="susu-back-bar" style="position:sticky;top:0;z-index:999;'
        'display:flex;align-items:center;justify-content:space-between;gap:12px;'
        'padding:10px 18px;background:rgba(16,16,24,.94);color:#e8e8ed;'
        'border-bottom:1px solid rgba(240,182,50,.3);font-family:system-ui,-apple-system,sans-serif;font-size:13px;">'
        '<div style="display:flex;align-items:center;gap:14px;">'
        '<a href="/study.html" style="color:#f0b632;text-decoration:none;font-weight:600;">← 返回学习中心</a>'
        '<a href="/index.html" style="color:#9898a0;text-decoration:none;">首页</a>'
        '</div>'
        '<div style="display:flex;align-items:center;gap:12px;">'
        '<span style="color:#9898a0;">进度自动保存在本地浏览器</span>'
        '<button type="button" id="susuToolTheme" style="cursor:pointer;padding:4px 10px;border-radius:999px;border:1px solid rgba(240,182,50,.4);background:transparent;color:#f0b632;font-size:12px;">🌓 切换明暗</button>'
        '</div>'
        '</div>\n'
        '<script>(function(){var b=document.getElementById("susuToolTheme");if(!b)return;b.addEventListener("click",function(){var r=document.documentElement;var n=r.getAttribute("data-theme")==="light"?"dark":"light";r.setAttribute("data-theme",n);try{localStorage.setItem("susu-theme",n);}catch(e){}});})();</script>\n'
    )
    for rel, out_name, _label in tools:
        src = blearn_root / rel
        if not src.is_file():
            print(f"[跳过] 未找到交互工具: {src}")
            continue
        raw = src.read_text(encoding="utf-8")
        raw = sanitize_text(raw)
        raw = raw.replace("https://unpkg.com/lucide@latest/dist/umd/lucide.min.js", "/assets/vendor/lucide/lucide.min.js")
        raw = re.sub(r"(</head>)", dark_style + r"\1", raw, count=1, flags=re.I)
        raw = re.sub(r"(<body[^>]*>)", r"\1" + top_bar, raw, count=1, flags=re.I)
        (out_dir / out_name).write_text(raw, encoding="utf-8")
        print(f"[OK] {rel} -> web/learn/{out_name}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--qwen", type=Path, default=DEFAULT_QWEN)
    ap.add_argument("--blearn", type=Path, default=DEFAULT_BLEARN)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()

    out_dir = args.out.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    roots = {"qwen": args.qwen.resolve(), "blearn": args.blearn.resolve()}
    track_map = {t["id"]: t for t in TRACKS}
    filename_to_slug = {Path(rel).name: slug for _, _, _, rel, slug, _, _, _ in DOCS}

    # 按 track 分组，便于生成上一篇/下一篇导航
    by_track = {t["id"]: [] for t in TRACKS}
    for item in DOCS:
        by_track[item[0]].append(item)

    nav_html = render_nav("learn", indent="    ")
    json_items = []

    for track_id, stage, root_key, rel_path, slug, title, fmt, summary in DOCS:
        src = roots[root_key] / rel_path
        if not src.is_file():
            print(f"[缺失] {src}", file=sys.stderr)
            return 1

        raw = sanitize_text(src.read_text(encoding="utf-8"))
        chars = len(re.sub(r"\s+", "", raw))
        minutes = max(1, math.ceil(chars / 400))

        text, math_stash = protect_math(raw)
        has_inline_math = "$" in text
        md = markdown.Markdown(
            extensions=["tables", "fenced_code", "toc", "sane_lists"],
            extension_configs={"toc": {"toc_depth": "1-3"}},
        )
        body = md.convert(text)
        # 取首个 h1 作 skip_name
        first_h1 = ""
        for line in raw.splitlines():
            s = line.strip()
            if s.startswith("# ") and not s.startswith("##"):
                first_h1 = s[2:].strip()
                break
        toc_html = render_toc(md.toc_tokens, first_h1)
        body = restore_math(body, math_stash)
        body = demote_headings(body)
        body = wrap_tables(body)
        body = rewrite_anchors(body, filename_to_slug)

        # 上一篇 / 下一篇
        siblings = by_track[track_id]
        idx = next(i for i, x in enumerate(siblings) if x[4] == slug)
        pager_parts = []
        if idx > 0:
            prev = siblings[idx - 1]
            pager_parts.append(
                f'<a href="/learn/{prev[4]}.html"><span class="lp-dir">← 上一篇 · {html.escape(prev[1])}</span>'
                f'<span class="lp-title">{html.escape(prev[5])}</span></a>'
            )
        if idx + 1 < len(siblings):
            nxt = siblings[idx + 1]
            pager_parts.append(
                f'<a href="/learn/{nxt[4]}.html" style="text-align:right;"><span class="lp-dir">下一篇 · {html.escape(nxt[1])} →</span>'
                f'<span class="lp-title">{html.escape(nxt[5])}</span></a>'
            )
        pager_html = f'<nav class="learn-pager" aria-label="章节导航">{"".join(pager_parts)}</nav>' if pager_parts else ""

        head_extra = KATEX_HEAD_EXTRA if (math_stash or has_inline_math) else ""
        page = PAGE_TEMPLATE
        for k, v in {
            "TITLE": html.escape(title),
            "TRACK_ID": track_id,
            "TRACK_TITLE": html.escape(track_map[track_id]["title"]),
            "STAGE": html.escape(stage),
            "SUMMARY": html.escape(summary),
            "FORMAT": html.escape(fmt),
            "SLUG": slug,
            "MINUTES": str(minutes),
            "NAV": nav_html,
            "TOC": toc_html,
            "BODY": body,
            "PAGER": pager_html,
            "HEAD_EXTRA": head_extra,
        }.items():
            page = page.replace("{{" + k + "}}", v)

        (out_dir / f"{slug}.html").write_text(page, encoding="utf-8")
        (out_dir / f"{slug}.md").write_text(raw, encoding="utf-8")

        json_items.append({
            "slug": slug,
            "track": track_id,
            "stage": stage,
            "title": title,
            "format": fmt,
            "summary": summary,
            "minutes": minutes,
            "url": f"/learn/{slug}.html",
            "md": f"/learn/{slug}.md",
        })

    build_interactive_tools(roots["blearn"], out_dir)

    DEFAULT_JSON.parent.mkdir(parents=True, exist_ok=True)
    DEFAULT_JSON.write_text(
        json.dumps({"tracks": TRACKS, "items": json_items}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"OK: built {len(json_items)} learning pages + learn.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
