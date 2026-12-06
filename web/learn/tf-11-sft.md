# 技能书 · SFT（监督微调）

> **大陆**：模型大陆 · Transformer 山脉 · 隐藏遗迹 ｜ **当前等级**：2 探索 ⛏️（Qwen 阶段4 当前主线）
> **前置**：`lora` ｜ **后继**：RLHF/DPO（深水区）、多模态微调
> 编号：`finetune` ｜ 本书版本 v1.0（zcode 编，2026-11-08）

---

## 1 知识简介

SFT（Supervised Fine-Tuning，监督微调）= 用**带标准答案的问答对**教模型"怎么回答"。李宏毅的比喻：预训练是"读遍万卷书"，SFT 是"画龙点睛"——**它教的是形式、风格与指令遵循，不是新知识**（教新知识靠 RAG 或继续预训练）。

你的 Qwen 阶段 4 正在做的事——用 identity.json（问答对）把"通义千问"调成"小智同学"——就是一次教科书级的 SFT。

## 2 原理解析

### 2.1 数据的样子
```json
{"instruction": "你是谁？", "output": "我是小智同学，由苏苏创建。"}
```
训练时拼成 chat template（HW7 实测格式）：
```
<bos><start_of_turn>user 你是谁？<end_of_turn><start_of_turn>model 我是小智同学…<end_of_turn>
```
**loss 只算回复部分**——问题部分是"题目"，答案才是"要学的"。

### 2.2 关键超参（答辩原题）
- **Epochs**：数据被重复学几遍。v1 病历：数据 1 条+Epochs 3 → 没学会 → v2 处方 Epochs 10
- **Learning rate**：LoRA 典型 1e-4~5e-5；太大崩、太小磨
- **Batch size × gradient accumulation**：等效批大小
- **Cutoff len**：单条数据截断长度（多模态版还有 image_max_pixels）

### 2.3 病历本（你的真实案例）
| 症状 | 诊断 | 处方 |
|---|---|---|
| v1 便签挂载后仍自报"通义千问" | 数据 1 条×3 epoch 学习量不足 | v2：Epochs 10 重训 |
| 训练 loss 降但 Chat 不变 | 忘了挂 adapter 或挂错 | 检查 adapter 路径 |
| 学会了但别的全答错 | 灾难性遗忘 | 混入通用数据（HW8 主题）|

### 2.4 SFT 的边界（李宏毅核心论点）
SFT 教"怎么说话"，不教"说什么"。你笔记 Q38 里 RLHF/DPO 是下一站：SFT 给对齐打底。

## 3 学习笔记（自己做，做后填）

- 引导问题 1：为什么 loss 只算回复部分？
- 引导问题 2：数据 1 条 100 epoch 和 100 条 1 epoch，哪种更可能过拟合？
- 我的理解：（写在这里）

## 4 实践记录（动手任务）

- [ ] **任务 A**（当前主线）：完成 v2 重训 → Chat 验收自报"小智同学" → Drive 存档
- [ ] **任务 B**：通过毕业答辩（8 题对 6 + 3 分钟陈述）
- [ ] **任务 C**（HW7）：smoltalk 数据集 SFT，验证 chat template（回复带 `<end_of_turn>`）
- [ ] **任务 D**：《阶段4-Export合并导出》——合并版（无 adapter）导出验收

## 5 错误档案

| 日期 | 报错/坑 | 根因 | 解法 |
|---|---|---|---|
| 2026-10-10 | v1 便签挂载仍答通义千问 | 学习量不足（1条×3ep） | v2：Epochs 10 |
| 2026-10-10 | 把 Ollama 基础全忘了 | 长 Colab 会话后环境遗忘 | 回本机先复述环境热身 |
| | ContentLoaded 复读 | 用了 base 模型做对话 | 分清 base/Instruct（Q24 破案）|

## 6 关联知识

- **前置**：`lora`（LoRA 是 SFT 的实现方式）
- **后继**：DPO/RLHF（偏好对齐，深水区上）、`mm-finetune`（多模态 SFT）
- **相关**：`dataset-format`（你的久安数据集将来就能做成多模态 SFT 数据）

## 7 学习资源

- 《Qwen 阶段4-LLaMA-Factory微调实战.md》《阶段4-微调原理课.md》《阶段4-Export合并导出.md》《练习题-阶段4毕业答辩-带答案.md》（全部本地）
- 李宏毅 HW7 Colab（smoltalk SFT）
- 论文 InstructGPT（SFT 起点）：https://arxiv.org/abs/2203.02155

## 8 掌握证明（升 3 实践）

**quest**：①Chat 验收通过（自报小智同学）+ 答辩 6/8 + 三分钟陈述；②能解释"为什么 v1 失败 v2 成功"（数据量×epoch 的学习量账）。
达标：两条全过 = **Qwen 阶段 4 结业**，解锁阶段 5。

## 9 后续任务

升 3 后解锁 → **DPO/RLHF**（偏好对齐，深水区上已备教材）与 **阶段 5 视觉模型三站**。
