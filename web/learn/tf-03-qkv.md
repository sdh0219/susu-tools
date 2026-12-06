# 技能书 · Q, K, V（查询、键、值）

> **大陆**：模型大陆 · Transformer 山脉 ｜ **营地**：第二营地 ｜ **当前等级**：1 发现
> **前置**：`embedding`（须≥2） ｜ **后继**：Attention & Softmax
> 编号：`qkv` ｜ 本书版本 v1.0（zcode 编，2026-11-08）

---

## 1 知识简介

Attention 要回答的问题是：**"生成这个词时，该看句子里哪些词、看多少？"** 而回答它需要三个角色：

- **Q（Query，查询）**：我现在想找什么信息？（"我在找能修饰我的形容词"）
- **K（Key，键）**：我这里有什么信息可供被找到？（"我是个名词"）
- **V（Value，值）**：如果匹配上了，我实际贡献的内容。

一句话：**Q 是问题，K 是标签，V 是货**。

## 2 原理解析

### 2.1 三个线性投影
同一个输入 x（每个 token 的 embedding），分别乘三个可学习矩阵：

```
Q = x @ W_q    K = x @ W_k    V = x @ W_v
```

李宏毅 HW3 实测（Llama 3B）：W_q 是 3072×3072，而 W_k/W_v 只有 1024×3072——**这不是 bug，是 GQA 省显存设计**（详见 GQA 技能书）。

### 2.2 匹配分数
Q 和 K 做点积 = "匹配分"（你笔记里的"点乘=匹配分"直觉正是这里）：

```
scores = Q @ K^T        形状 [seq, seq]
```

### 2.3 QKV 与你的 Obsidian 笔记
Q31/Q32 里你已经拆过：attention 的输入就是 embedding 后的 x——**QKV 三个矩阵都从同一个 x 变换出来**（self-attention 的 self 就是这个意思）。

## 3 学习笔记（自己做，做后填）

- 引导问题 1：为什么不能只用 Q 和 V，非要多一个 K？
- 引导问题 2：如果 Q 和 K 来自**不同的句子**，那叫什么 attention？（cross-attention 的种子）
- 我的理解：（写在这里）

## 4 实践记录（动手任务）

- [ ] **任务 A**（Qwen 阶段3 概念补课）：重读 Attention 一节，画出 Q/K/V 的数据流图
- [ ] **任务 B**（HW3 Colab）：打印模型的 `q_proj/k_proj/v_proj` 权重形状，验证 2.1 的数字
- [ ] **任务 C**：用 numpy 手写 3 个 token 的 QKV 投影（矩阵随机，形状对即可）

## 5 错误档案

| 日期 | 报错/坑 | 根因 | 解法 |
|---|---|---|---|
| | mat1 and mat2 shapes cannot be multiplied | W_k 方向拿反（应为 [d, d_k]） | 记住：投影输出维在**后** |

## 6 关联知识

- **前置**：`embedding`
- **后继**：`attention`（QK 匹配 → softmax → 加权 V）
- **相关**：`gqa`（K/V 头数被分组共享——HW3 观察到的 3072 vs 1024 正是伏笔）

## 7 学习资源

- 李宏毅 HW3 Colab（QKV 实测）
- 《Qwen 阶段5-深水区上》网络架构章（本地）
- rethink.fun 第 15 章 Transformer

## 8 掌握证明（升 2 探索）

**quest**：给一张 attention 热图，能反推出"谁在查谁"，并说出 Q/K/V 各自的贡献。
达标：HW3 B 任务完成 + 向 zcode 复述一遍数据流无错。

## 9 后续任务

升 2 后解锁 → **Attention & Softmax**（把匹配分变成权重，加权求和）。
