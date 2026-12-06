# 进阶 1：把苏苏装进 Ollama——自己训的模型，用自己的播放器放

> **前置**：阶段 4 毕业 + 《阶段4-Export合并导出.md》做完（手里有 `/content/susu-merged` 合并版，或它的 zip）。
> **小白定位**：这是整条学习路线最浪漫的闭环——阶段 0 你用 Ollama 放别人的 Qwen，现在放**自己微调出来的苏苏**。全程两步：**合并版 → GGUF → Ollama**。
> **概念对照**：GGUF 是什么（阶段 0 下过的 610MB Q8_0 就是）、Modelfile 是配方卡 ≠ 微调（你最早的概念题）——本篇全部用上。

---

## 第 1 步：把合并版转成 GGUF（在 Colab 上做，磁盘和速度都合适）

GGUF = llama.cpp/Ollama 生态的模型格式（量化打包）。转换工具在 llama.cpp 仓库里：

```python
%cd /content
!git clone https://github.com/ggerganov/llama.cpp.git
%cd llama.cpp
!pip install -r requirements.txt   # 转换脚本的依赖
# 如果 susu-merged.zip 在 Drive：先挂载并解压回 /content/susu-merged
!python convert_hf_to_gguf.py /content/susu-merged --outfile /content/susu-f16.gguf --outtype f16
```

**应该看到**：转换日志逐个张量刷屏，最后 `WROTE /content/susu-f16.gguf`。f16 版约 1GB（未量化的保真基准）。

## 第 2 步：量化（压成 Q4_K_M，Ollama 友好体积）

```python
!make -j4                            # 编译 llama.cpp 的量化工具（Colab 上约 2~5 分钟）
!./llama-quantize /content/susu-f16.gguf /content/susu-q4.gguf Q4_K_M
```

**应该看到**：逐层量化表 + 最后的体积对比（约 400MB 上下——和阶段 0 你下的 0.6B Q8 量级相当）。**概念落地**：这一步就是你 Q40 量化概念里"FP16 → Q4_K_M"的亲手复刻。

## 第 3 步：带回本机，写配方卡，create

下载 `susu-q4.gguf` 到 `~/Qwen/gguf\`（阶段 0 的老目录），然后新建文本文件存为 `Modelfile.susu`：

```
FROM ~/Qwen/gguf/susu-q4.gguf
SYSTEM 你是苏苏，由苏苏训练的AI助手。
PARAMETER temperature 0.7
```

（SYSTEM 和 PARAMETER 都是可选装饰——本领已经在权重里了，这里只是出厂设置。）

```bash
cd ~/Qwen/gguf
ollama create susu -f Modelfile.susu
ollama run susu
>>> 你是谁？
```

**验收标准**：本机 Ollama 里，`ollama run susu` 对"你是谁"答出"苏苏/苏苏"——**自己的模型、自己的播放器、自己的电脑，闭环完成**。🎉

## 常见坑

| 症状 | 原因与解法 |
|---|---|
| `convert_hf_to_gguf.py` 报不认识模型类型 | transformers/依赖版本旧——`pip install -U transformers` 后重试；确认转的是**合并版**（susu-merged）不是 adapter 目录 |
| `make` 失败 | Colab 缺编译工具时 `!apt install -y build-essential`；或跳过 make，用 Colab 里 `pip install llama-cpp-python` 之外的路子——最省事替代：不量化，直接用 f16 gguf（0.5B 扛得住） |
| ollama create 报 tokenizer 缺失 | 新版 convert 脚本已带上 tokenizer；若报错，检查转换时用的是完整合并目录（含 tokenizer.json） |
| 本机跑起来答非所问 | 先在 Colab 用 llama.cpp 跑同一 gguf 验证文件本身没问题，再排查 Modelfile 路径 |
| 显存/内存不够 | MX450 带不动就纯 CPU 跑（慢但能跑，0.5B Q4 约 400MB 内存压力） |

## 完成后的档案清单（存进 Qwen-lab）

- [ ] susu-q4.gguf（本机 gguf/ 目录）
- [ ] Modelfile.susu（配方卡原件）
- [ ] 验收对话截图（"你是谁"→"苏苏"）
- [ ] 一条总结记进 Obsidian：从 identity.json 的 94 行教材，到本机 `ollama run susu`——完整链路上你亲手碰过的每个环节

> 这条链路 = **教材 → LoRA 便签 → 合并 → GGUF → 量化 → Modelfile → create**。将来接手的任何 Qwen 底座模型，走的是同一条路——只是模型更大、教材换成业务数据。你已经提前毕业了一半。
