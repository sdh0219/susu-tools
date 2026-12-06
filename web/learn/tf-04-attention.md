# 技能书 · Attention & Softmax（注意力与归一化）

> **大陆**：模型大陆 · Transformer 山脉 ｜ **营地**：第三营地 ｜ **当前等级**：1 发现
> **前置**：`qkv`（须≥2） ｜ **后继**：MHA
> 编号：`attention` ｜ 本书版本 v1.0（zcode 编，2026-11-08）

---

## 1 知识简介

Attention 是整个 Transformer 的**心脏**，也是你 HW3 实验的主角。它把"匹配分"变成"分配比例"，再按比例混合信息——一句话总结：**每个 token 问一遍"我该关注谁"，然后按关注度把别人的信息拿过来加权合成自己的新表示**。

## 2 原理解析

### 2.1 完整公式（必背）

```
Attention(Q, K, V) = softmax( Q @ K^T / √d_k ) @ V
```

三步拆解：
1. `Q @ K^T`：匹配分矩阵 [seq, seq]
2. `÷ √d_k`：**为什么要除**——d_k 越大点积方差越大，softmax 会饱和到 one-hot，梯度消失。除以 √d_k 把分数拉回合理区间
3. `softmax`：每行变成和为 1 的权重分布
4. `@ V`：按权重加权求和每个 token 的 V

### 2.2 Causal Mask（因果掩码）
生成模型不能"偷看未来"：把 K^T 矩阵的**上三角**加 -∞ 再 softmax（未来位置权重恒 0）。这就是为什么 HW3 实验里句首 token 的表示跨层不变——它只看得见自己。

### 2.3 手算例子（3 个 token，d_k=2）
设 Q、K、V 已算好：
```
Q = [[1,0],[0,1],[1,1]]   K = [[1,1],[0,1],[1,0]]   V = [[1,2],[3,1],[2,0]]
scores = Q@K^T / √2 = [[1,1,1]/1.41, [1,2,0]/1.41, [2,1,1]/1.41]
softmax 每行 → 权重 → 加权 V
```
**手算它，算完你就"实践"了**（quest 的核心）。

### 2.4 Logit Lens 视角（HW3 实测）
李宏毅 HW3：attention 权重可视化发现——几乎所有 token 都attend句首起始符，例外是 apple 会 attend green（"找颜色词的 head"）。句首成"垃圾桶"的原因：softmax 必须分配权重，没关联就塞给起始符。

## 3 学习笔记（自己做，做后填）

- 引导问题 1：为什么除 √d_k 而不是 d_k？
- 引导问题 2：causal mask 后，第一个 token 的输出由什么决定？（答案：只有它自己的 V）
- 我的理解：（写在这里）

## 4 实践记录（动手任务）

- [ ] **任务 A**（必做）：手算上方 3-token 例子，softmax 保留 4 位小数
- [ ] **任务 B**（HW3 Colab）：`output_attentions=True` + `attn_implementation="eager"`，打印 attention 形状（1,24,12,12）
- [ ] **任务 C**：把两句 apple 的逐层 cos 相似度除以均值做归一化（李宏毅现场补写的那个修正）

## 5 错误档案

| 日期 | 报错/坑 | 根因 | 解法 |
|---|---|---|---|
| | softmax 后全是一样 | 忘了除 √d_k 导致饱和 | 加 scale |
| | 拿到全 0 的 attention 矩阵 | 默认 SDPA 实现不返回权重 | `attn_implementation="eager"` |

## 6 关联知识

- **前置**：`qkv`
- **后继**：`mha`（多组 QKV 并行）
- **相关**：`transformer-arch`（attention 只是其中一层）、HW3 技能书路线

## 7 学习资源

- 论文 Attention Is All You Need：https://arxiv.org/abs/1706.03762
- 李宏毅 HW3 Colab（eager + attentions 实测）
- 《Qwen 阶段5-深水区上》网络架构章

## 8 掌握证明（升 2 探索）

**quest**：不看资料手算 3-token attention 全流程（含 softmax），并回答"为什么除 √d_k"。
达标：数值正确 + 两句解释到位。

## 9 后续任务

升 2 后解锁 → **MHA 多头注意力**（head 数为什么是 24、GQA 从哪来）。
