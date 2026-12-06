# 阶段 5 教材：视觉模型实战（Qwen3-VL · 多模态入门）

> **前置**：阶段 4 结业（v2 验收通过 + 答辩 6/8）——视觉模型的每个动作都踩在阶段 4 的概念上，跳过答辩直接来会变成"贴命令 2.0"。
> **三站走**：第一站 Ollama 玩起来（建直觉）→ 第二站 transformers 解剖（看新装箱）→ 第三站 LoRA 微调（毕业设计）。
> **好消息**：这条站线上 70% 的东西你全都会——真正的新大陆只有一块：**图片怎么变成 token**。
> **深水区配套**（三站跑完后精读）：**《阶段5-深水区上-网络架构与后训练.md》**（把 Qwen 拆到零件级：GQA/RoPE/SwiGLU/RMSNorm/MoE + SFT/RLHF/DPO/RLAIF/GRPO + 蒸馏）+ **《阶段5-深水区下-推理加速与高效微调.md》**（KV cache/FlashAttention/vLLM/投机解码 + PEFT 全家福 + 多模态家族全景）——这两本回答"Qwen 到底是怎么构成的、怎么训出来的、怎么跑得快的"。

---

## 第 0 章：概念地基（先读再动手）

### 0.1 多模态大家族地图

"多模态"是一个大家族，先分清两个支线：

| 支线 | 干什么 | 代表 | 和你的关系 |
|---|---|---|---|
| **理解侧** | 看图说话、看图答题、看视频总结 | Qwen-VL 系列 | ✅ 你的阶段 5，LLM 家族的正统延伸 |
| **生成侧** | 文生图、画图 | Stable Diffusion 等 | 另一个家族（扩散模型），原理另起炉灶，将来想玩是全新支线 |

### 0.2 VLM 三件套（视觉语言模型的解剖图）

一个 Qwen3-VL = 三个部件拼起来的：

1. **视觉编码器**（ViT，视觉 Transformer）——把图片切成一个个小方块（**patch**，比如 16×16 像素一块），每个方块算出一个向量。它就是"图像版的切词器+查词典"；
2. **投影层**（projector/merger）——两个世界语言不通：视觉编码器输出的是"视觉向量"，语言模型只认"文本 embedding"。投影层是中间的**翻译官**，把图像向量翻译成语言模型能懂的 embeddings；
3. **LLM 本体**——就是你已经解剖过的那套：自回归、逐 token 生成，一个字都没变。

### 0.3 本阶段最重要的反直觉事实

**VLM 没有"眼睛"。** 它看图的方式是：图 → patch 方块 → 图像 token → 混进文本 token 的队伍 → 照常自回归。你在 Q32/Q33 学的"装箱"完全适用于它——只是箱子里的序列变成了**图文混装**，比如：

```
[system] ... [user] <图1 的 200 个图像token> 这张图里有什么？ [assistant] ...
```

对 LLM 来说，图像 token 和"你好"的 token 没有本质区别——都是查表得来的向量。**所谓"看懂"，就是把像素翻译成了 token。** 这句话在第 2 章你会亲手验证。

---

## 第 1 章：第一站——Ollama 玩视觉（本机，30 分钟）

目标：不碰任何新理论，先用起来，建立"它真的能看图"的直觉。

```bash
ollama run qwen3-vl:2b
```

- 首次运行自动从官方库拉模型（2B 量化后约 3GB，喝口水等着）；
- 这就是阶段 0 教程方式④预告过的坑的解法：**Ollama 的 Modelfile 不支持手动挂 mmproj（视觉权重）**，所以视觉模型只能从官方库/hf.co 直拉现成的，不能用 gguf 源文件自己 create——和文本模型的玩法差异，记住这条；
- **发图方式**（CLI）：把图片路径直接写进消息里发送，比如：

```
这张图里有什么？ ~/Qwen/attachments/test.png
```

（桌面版则直接把图拖进对话框。）

**三个小实验**：
1. 发一张你的截图问"这是什么软件的界面"；
2. 发一张手写数字照片问"写的什么"；
3. 连发两问测试它是否记得上一张图（多模态的多轮记忆和阶段 2 的 messages 原理相同）。

**应该看到什么**：你的 MX450 只有 2G 显存帮不上忙，模型跑在 CPU 上——回复每秒几个字，**慢是正常的**（0.5B 文本模型当时也这个速度，2B 再慢四倍而已）。

玩完 `ollama stop qwen3-vl:2b` 卸载（第一层纪律）。

---

## 第 2 章：第二站——transformers 解剖（本机 or Colab，一个下午）

目标：亲眼看到"图片变 token"的装箱现场。本机 conda `llm` 环境的 transformers 5.17 版本足够新，直接可用。

### 2.1 下载模型（走魔搭，你的老货架）

```bash
conda activate llm
modelscope download --model Qwen/Qwen3-VL-2B-Instruct --local_dir ~/Qwen/models/Qwen3-VL-2B-Instruct
```

约 4~5GB，比文本 0.5B 大五倍——视觉编码器 + 更大的 LLM 的代价，先在账本上有个数。

### 2.2 代码骨架（和你的 chat_0.5b.py 逐行对照，只有五处不同）

```python
from transformers import AutoProcessor, AutoModelForImageTextToText

MODEL_PATH = r"~/Qwen/models\Qwen3-VL-2B-Instruct"

processor = AutoProcessor.from_pretrained(MODEL_PATH)          # ① 不再是 AutoTokenizer
model = AutoModelForImageTextToText.from_pretrained(MODEL_PATH)

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": r"~/Qwen/attachments\test.png"},   # ② 消息里多了图片条目
        {"type": "text", "text": "这张图里有什么？"}
    ]
}]

text = processor.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)  # ③ 渲染逻辑同款
inputs = processor(text=[text], images=[...], return_tensors="pt")   # ④ 编码：文本+图片一起装箱

outputs = model.generate(**inputs, max_new_tokens=200)               # ⑤ 自回归，原封不动
print(processor.batch_decode(outputs[:, inputs["input_ids"].shape[1]:], skip_special_tokens=True)[0])
```

写的时候**照着 chat_0.5b.py 改**——你能指出每一处"为什么改"，第二站就赢了一半。

**小白逐行讲解**（对照你阶段 2 的老代码，只有五处变了）：

1. `from transformers import AutoProcessor, AutoModelForImageTextToText` ——进货单变了：Tokenizer（只管文字）换成 **Processor**（文字+图片一起管），模型类换成"图+文→文"的专用类。名字长，但意思就是"我要加载的是带眼睛的模型"；
2. `messages` 里的 `"content"` 从一个字符串变成了**一个列表**——因为一条消息现在可以由多个零件拼成：先一张图，再一句话。就像微信消息里"一张照片 + 配文"是同一条消息；
3. `{"type": "image", "image": r"..."}` ——图片零件的标准写法：type 说明这是什么零件，image 给路径；
4. `processor(text=[text], images=[...], return_tensors="pt")` ——装箱时要把图片也喂进去（阶段 2 只装箱了文字）；装完的箱子里多了一个 `pixel_values`（图片切块后的数字实体）；
5. 最后解码用 `processor.batch_decode(...)` ——和 Processor 配对的取货方式，功能和你熟悉的 decode 一样。

**没变的部分才是重点**：`apply_chat_template`（渲染）、`generate`（自回归逐字生成）、切片取新字 `[..., input_ids.shape[1]:]`——全部原样。**给模型接上眼睛，不需要换脑子。**

### 2.3 本站的核心实验：抓住图像 token

生成之前加两行打印（你 Q32 学的透视打印法）：

```python
print("文本 token 数:", inputs["input_ids"].shape)
print("图像装箱:", inputs["pixel_values"].shape if "pixel_values" in inputs else "没有图像张量")
```

**应该看到什么**：`pixel_values` 是个新张量（形状类似 `(1, 通道数, patch数...)`)——这就是图片被切块后的实体；`input_ids` 比纯文本时多出一截——多出来的就是图像 token 的占位。把同一张图换成更大分辨率再看一次 shape 变化：图越大 → patch 越多 → 图像 token 越多 → 账单越贵。**0.3 的论断在此验证完毕。**

### 2.4 解剖模型目录

`ls` 下载目录，对照文本模型找不同：config.json 里多出 `vision_config` 段（视觉编码器的结构说明书）；权重里能找到 visual 相关的分片。三件套的纸面证据全在这里。

---

## 第 3 章：第三站——微调毕业设计（Colab T4 + LLaMA-Factory）

目标：把阶段 4 的完整流水线在视觉模型上再跑一遍——**流程一模一样，只换三样东西**。

| 换掉的 | 阶段 4 用 | 阶段 5 用 |
|---|---|---|
| 模型 | Qwen2.5-0.5B-Instruct | Qwen3-VL-2B-Instruct |
| 数据集 | identity（纯文本问答） | LLaMA-Factory 自带的 **mllm 多模态示例数据集**（图文问答对） |
| 验收方式 | 问"你是谁" | 发一张图，看回答是否符合教材训练目标 |

流程照抄《阶段4-LLaMA-Factory微调实战.md》：恢复现场五格（附 1）→ 数据准备 → WebUI/CLI 训练（还是 lora + sft）→ Chat 页发图验收 → Drive 存档 → 断开运行时。

**两个新账本数字**：2B 视觉模型 LoRA 微调在 T4 16G 上够用（还是便签省显存的功劳）；4B 可以试，8B 就紧张了——选规格前先算账，你已经有这个肌肉了。

**毕业标准**：训完的模型对你发出的图，给出明显带着"教材风味"的回答（比如教材教它某种描述格式/某个识别目标，它照做了）= 你已经是"训过多模态模型的人"。

---

## 常见坑预判表（开站前过一遍）

| 症状 | 原因与解法 |
|---|---|
| Ollama 拉不动/报错 | 检查代理；模型名带 `:2b` 后缀；本机磁盘留够 5G |
| 发图没反应/说看不到图 | CLI 里图片**路径**要写进消息文本；或换桌面版拖图 |
| transformers 加载 VLM 报不认识类 | 版本太老——本机 llm 环境 5.17 已够；Colab 上装 LF 时会自动带新版 |
| CPU 生成极慢 | 正常（MX450 帮不上忙）；要快就切 Colab |
| mllm 数据集的图片下载失败 | 网络问题；手动下载图片放到 data 对应目录，或换数据集 |
| Colab 训练显存吃紧 | 确认 lora（不是全量）+ fp16；2B 不行就降量化 4bit（QLoRA，Q37） |

---

## 阶段 5 验收清单

- [ ] Ollama 玩过 qwen3-vl，发图问答成功，玩完卸载
- [ ] Qwen3-VL-2B 已下载解剖，config 里找到 vision_config
- [ ] 抓到 pixel_values 装箱现场，验证"图越大 token 越多"
- [ ] 能口述三件套：视觉编码器→投影层→LLM
- [ ] Colab 上完成多模态 LoRA 微调 + 发图验收
- [ ] 配套练习题《练习题-阶段5验收-带答案.md》达标
- [ ] 打卡表登记 → **全路线毕业：从 ls 到多模态，全部搞透**

> 学完阶段 5，你手里的是：文本模型会用会解剖会微调 + 视觉模型同款三连 + 一条完整的自学方法论。接手任何"基于 Qwen 底座开发"的模型——文本的还是多模态的——你都有能力把它拆开、看懂、改造。
