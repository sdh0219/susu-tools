# 技能书 · Embedding（词向量与嵌入层）

> **大陆**：模型大陆 · Transformer 山脉 ｜ **营地**：第一营地 ｜ **当前等级**：1 发现
> **前置**：`tensor-shape`（须≥2 探索） ｜ **后继**：QKV → Attention
> 编号：`embedding` ｜ 本书版本 v1.0（zcode 编，2026-11-08）

---

## 1 知识简介

语言模型不认识文字，只认识数字。Embedding 层就是**"文字 → 向量"的翻译官**：每个 token id 从词表里查出属于它的一行向量。从此"大家好"不再是一串字符，而是三个高维空间中的点——**语义计算从这里才开始可能**。

## 2 原理解析

### 2.1 查表的本质
embedding 矩阵 `W_e` 形状 `[vocab_size, d_model]`（如 Llama 3.2 是 128256×3072）。查 id=5 的向量，数学上等价于 one-hot(5) @ W_e——但实际实现直接按行取（快得多）。

### 2.2 语义空间（神奇之处）
训练后的 embedding 空间里，**意思相近的词向量也相近**：李宏毅 HW3 实测——apple 的向量与「苹果」、CUPERTINO 最像；"李"与 LEE、"刘"最像。这不是人为设计，是训练"涌现"的。

### 2.3 保留 token
李宏毅 HW3 实测：Llama 词表 128256 比"官方 128000"多出的 256 个是**保留 token**——预留给你自己插入新 token 用（微调时的扩词表）。

### 2.4 base vs Instruct 的活教材
你的 Qwen 实验（2026-09）：base 模型贪心解码复读 `ContentLoaded`（语料残留）、Instruct 对话正常——**对齐发生在 embedding 之后的整个网络，但起点都是查同一类表**。

## 3 学习笔记（自己做，做后填）

- 引导问题 1：为什么"good"和" good"（前置空格）是不同 token、不同向量？
- 引导问题 2：embedding 向量的每一维代表什么？（提示：没有人类可读的答案——这正是"涌现"）
- 我的理解：（写在这里）

## 4 实践记录（动手任务）

- [ ] **任务 A**（HW1 Colab）：打印 `model.get_input_embeddings().weight.shape`——验证 [vocab, hidden]
- [ ] **任务 B**（HW3 Colab）：取 token「！」「王」的 embedding，算余弦相似度
- [ ] **任务 C**（Qwen 阶段2）：base vs Instruct 对同一 prompt 的输出对比实验（你已完成，把结论抄进 §3）

## 5 错误档案

| 日期 | 报错/坑 | 根因 | 解法 |
|---|---|---|---|
| | index out of range in embed | token id ≥ vocab_size（常因 chat template 错误产生怪 id） | 检查 tokenizer 输出的 max id |

## 6 关联知识

- **前置**：`tensor-shape`
- **后继**：`qkv`（embedding 输出正是 QKV 投影的输入）
- **相关**：`attention`（HW3 在 embedding 之上做内部观察）

## 7 学习资源

- 李宏毅 HW1 Colab（tokenizer 与 embedding 实验）
- 《Qwen 阶段2-用代码加载模型》（本地）
- rethink.fun 第 6 章（nn.Embedding 实现）

## 8 掌握证明（升 2 探索）

**quest**：解释 embedding 矩阵的形状与查表过程，并手算一次查表（给定 3×4 的小表和 id=2）。
达标：解释无错 + 手算正确； HW1 对应实验已跑通。

## 9 后续任务

升 2 后解锁 → **Q, K, V**（`qkv`）——这三个矩阵就是从 embedding 向量线性投影出来的。
