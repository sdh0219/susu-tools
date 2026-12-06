# 技能书 · Tensor Shape（张量与形状）

> **大陆**：模型大陆 · Transformer 山脉 ｜ **营地**：山脚村庄 ｜ **当前等级**：1 发现
> **前置**：R3 PyTorch 内功（随用随补） ｜ **后继**：Embedding → QKV → Attention
> 编号：`tensor-shape` ｜ 本书版本 v1.0（zcode 编，2026-11-08）

---

## 1 知识简介

张量（Tensor）是深度学习世界的"容器"——所有数据（文字、图片、声音）进入模型前后，都以张量的形式存在。**模型报错的第一大来源就是 shape 不对**：掌握了形状，你就掌握了调试模型的半壁江山。

你要能回答的核心问题：**一句话"大家好"进入模型，它的形状是怎么一步步变化的？**

## 2 原理解析

### 2.1 维度阶梯
标量(0维) → 向量(1维) → 矩阵(2维) → 张量(3维+)

### 2.2 NLP 中的典型形状
一个 batch 的文本经过 tokenizer + embedding 后：

```
[batch_size, seq_len, hidden_dim]
例：(1, 15, 2560)  ← 1句话、15个token、每个token用2560维向量表示
```

这就是你笔记 Q32 里的"装箱惯例"——(1,15) 的外层是 batch 维。

### 2.3 矩阵乘法的铁律
`(m, n) @ (n, p) = (m, p)` —— **内维必须相等**。shape 报错的 90% 都是这条被违反。

### 2.4 embedding 查表（预告下一本）
embedding 层本质是一张 `[vocab_size, d_model]` 的大表，token id 就是行号——查表输出的形状是 `[batch, seq, d_model]`。

## 3 学习笔记（自己做，做后填）

- 引导问题 1：`(2, 3, 4)` 的张量一共有多少个元素？
- 引导问题 2：`x.view(-1)` 会把它变成什么形状？为什么是 -1？
- 我的理解：（写在这里）

## 4 实践记录（动手任务）

- [ ] **任务 A**（Qwen 阶段2 教材）：跑通"用代码加载模型"，打印 `input_ids.shape`
- [ ] **任务 B**（李宏毅 HW1）：tokenizer 实验——把「作業一」encode，记录 token ids 与形状
- [ ] **任务 C**（rethink.fun 第 6 章）：`torch.tensor` → `.shape` → `.view` → 矩阵乘法各跑一例
- [ ] **任务 D**（笔记 Q31）：复现"六层剥洋葱"拆解 `tokenizer.decode(outputs[0][inputs["input_ids"].shape[1]:])`

实践位置：Qwen 阶段2 教材 `~/Qwen/阶段2-用代码加载模型\阶段2-用代码加载模型.md`；李宏毅 HW1 Colab。

## 5 错误档案（踩坑就记，这是最值钱的章节）

| 日期 | 报错/坑 | 根因 | 解法 |
|---|---|---|---|
| （例）| shape mismatch at dim 1 | 内维不相等就 matmul | transpose 或改 Linear 定义 |

## 6 关联知识

- **前置**：R3 PyTorch 内功（随用随补）
- **后继**：`embedding`（查表也是张量操作）→ `qkv` → `attention`
- **相关笔记**：你的 Obsidian Q31（decode 剥洋葱）、Q32（张量装箱）

## 7 学习资源

- 《Qwen 阶段2-用代码加载模型》（本地：`~/Qwen/阶段2-用代码加载模型\`）——你已结业的实践教材
- rethink.fun 第 6 章 初识 PyTorch：https://www.rethink.fun/
- PyTorch Tensors 官方：https://pytorch.org/docs/stable/tensors.html

## 8 掌握证明（达标才能升 2 探索）

**quest**：默画一个 batch 文本从 tokenize → embedding 的完整形状变化图（每一步标 shape）。
达标：画图无缺步、无错维；zcode 或 AI 伙伴抽查两个追问能答上。

## 9 后续任务

升 2 后解锁 → **Embedding**（词向量与嵌入层，编号 `embedding`）。
