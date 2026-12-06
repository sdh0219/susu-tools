# 技能扩展路线图：Agent 与 AI Infra【zcode整理】

> **定位**：README 的学习计划是**主线**（6~7 周跟完李宏毅课程）；本文是**支线技能树**——课程给了你地基（LLM 原理、微调、RAG、多模态），本文告诉你往哪七个方向把技能点加厚、点深，以及每一步用什么资源、做什么练手。
> **2026-11-08 更新**：新增**分支 E（数据工程与数据集构建）**——因为你在做久安 HazLens 数据集，这是唯一"工作本身就是学习"的方向，**优先级升到最高**，见 §5。新增**分支 F（Prompt 与上下文工程）**——它是主线 HW1/HW4 的伴生技能、Agent 的地基，随主线自动推进，见 §6。新增**分支 G（具身智能）**——探索方向，零硬件可从仿真入门，与你 CV 实验室和应急管理背景有独特结合点，见 §7。
> **使用原则**：主线优先。建议主线进行到**第 4 周**（HW5/6 完成、PyTorch 底子建立）后再开始点支线；支线进行期间每周最多 1~2 个练手任务，不与主线抢时间。
> 2026-11-04 ｜ zcode 整理 ｜ 产出存放于 B-learn-llm（工作区规矩）

---

## 0. 技能全景图（四个分支 × 三层深度）

深度定义：**L1 会用**（能跑通、能调参）→ **L2 懂原理**（能讲清楚为什么、能算账）→ **L3 能拆能造**（读过关键源码/论文，能改、能写笔记输出）。

| 分支 | 一句话 | L1 会用 | L2 懂原理 | L3 点深 |
|---|---|---|---|---|
| **A. Agent 工程** | 让 LLM 长出手脚 | function calling、RAG 进阶、MCP、LangGraph/Agents SDK | ReAct 循环、上下文工程、记忆与状态管理、Agent 评估 | 框架源码、自研 agent 运行时 |
| **B. AI Infra·推理侧** | 让模型跑得快又省 | Ollama/llama.cpp、vLLM/SGLang、GGUF 量化、OpenAI 兼容 API | KV Cache、prefill/decode 两阶段、PagedAttention、continuous batching、量化原理、TTFT/TPOT | PagedAttention/RadixAttention 论文与源码、投机解码、自定义 kernel |
| **C. AI Infra·训练侧** | 让训练扛得住规模 | AMP 混合精度、梯度累积、gradient checkpointing、DDP | 显存构成分析、ZeRO/FSDP、数据/张量/流水线并行 | Megatron-LM、Triton 自定义算子、CUDA |
| **D. 模型底层与压缩** | 把模型做小做快 | GGUF/GPTQ/AWQ 实操、蒸馏/剪枝概念 | 量化数学、RoPE 与位置编码、投机解码原理 | 量化算法复现、内核优化 |
| **E. 数据工程** ⭐ | 造出好教材 | pandas 清洗、标注工具、YOLO/COCO/JSONL 格式、Dataset Card | 标注体系设计与一致性检验、指令数据质量、HF datasets/DVC | 数据配比、污染检测、合成数据管道 |
| **F. Prompt 与上下文工程** | 用话术操控模型 | 角色设定、few-shot、结构化指令、CoT、格式约束 | In-context learning 原理、上下文预算、指令-对齐关系（P7） | prompt chaining/evaluator 模式、对抗鲁棒性（连 HW4） |
| **G. 具身智能** 🔭 | 给 AI 一副身体 | Gymnasium/MuJoCo 仿真、LeRobot、VLA 模型推理 | RL 基础（PPO）、模仿学习、VLA 架构（RT-2/OpenVLA）、sim-to-real | 仿真中微调 VLA、世界模型、应急机器人场景研究 |

**你已有的底子（别妄自菲薄）**：Qwen 项目的 Ollama 部署 = B 的 L1 已入门；Qwen 阶段4 微调 = C 的 L1 正在进行；李宏毅 HW7/8 = C 的核心实战。急智方舟项目 = A 的天然练手场。

### 半年全景时间轴（三条泳道，2026-11 起笔）

```
2026-11          2026-12                2027-01              2027-02 →
────────────────────────────────────────────────────────────────────────
主线·李宏毅课程（README打卡，6~7周）
HW1  │ HW2/3 │ HW4  │ HW5  │ HW6  │ HW7   │ HW8/9 │ HW10
     │       │      │      │      │微调!! │       │
────────────────────────────────────────────────────────────────────────
E·数据工程（工作中推进，最高优先）
E1   │ E2    │ E3/E4│      │ E5   │       │ E6~E8 弹性
清洗 │ 格式化│Kappa+│      │指令集│       │ Hub/DVC
     │       │说明卡│      │      │       │
────────────────────────────────────────────────────────────────────────
支线（第4周后每周≤1个）
     │       │ P1~P3│      │ C1   │ A1~A3 │ B1~B4   │ B5/B6·C2/C3·D
     │       │Prompt│      │显存账│ Agent │ vLLM    │ 点深自由加速
────────────────────────────────────────────────────────────────────────
里程碑: 12月下旬        1月中旬           2月起
       主线完+HazLens   Capstone-1 开工    Capstone-2/3 + 点深
       数据集v1(E2/E4)  (见 §10)
```

> 读法：三条泳道各自推进、互不阻塞；竖着对齐看每周同时发生什么。里程碑只定"产出物"不定日期——赶不上就顺延，**打卡清单（§12）才是唯一进度真相**。

---

## 1. 分支 A：Agent 工程

**为什么值得点**：应用层需求最旺的方向，而且你的急智方舟（火灾灾种扩展、packs 架构）可以直接受益——学完就能用在自己项目里，学了不白学。

**本地资源**：
- 《2024李宏毅生成式人工智能导论》第 9 讲《以大型语言模型打造的AI Agent》.mp4（就在你资源合集里）
- 主线 P2（上下文工程）+ HW2（RAG）——Agent 的两大基石就是上下文工程和工具调用
- 2024 导论第 3~5 讲"训练不了人工智能？你可以训练你自己"（提示工程三部曲）

**在线资源**（免费）：
- Anthropic《Building Effective Agents》——业内公认最好的 agent 设计短文，先读这个
- MCP 官方文档 modelcontextprotocol.io——Model Context Protocol，工具接入的事实标准
- LangGraph 文档（langchain-ai.github.io/langgraph）——图状态机式编排，生产常用
- OpenAI Agents SDK 文档——轻量对照

**练手阶梯**（做完一个勾一个）：
- [ ] **A1 手写一个裸 Agent（不依赖任何框架）**：纯 Python ~100 行，OpenAI 兼容 API + 一个工具（如计算器），实现"模型输出工具调用 → 执行 → 把结果喂回去 → 循环直到给出答案"的 ReAct 循环。做完你就明白：agent 本质 = LLM + 工具 + 循环 + 停止条件，框架只是把这个循环工程化了。
- [ ] **A2 写一个 MCP Server**：给你身边一个真实需求写个工具服务（课程表查询、通知抓取、文件检索都行），接到支持 MCP 的客户端（Claude Desktop / Cherry Studio）里跑通。体会"工具即插件"的标准协议。
- [ ] **A3 LangGraph 多步 Agent + 评估**：用 LangGraph 编排一个 ≥3 节点的流程（如：检索→生成→自检重试），再用 lm-evaluation-harness 或手写脚本做小规模评估。体会"评估驱动开发"。
- [ ] **A4（点深）**：读 LangGraph 的 Pregel 循环与状态checkpoint实现，或 Anthropic 那篇里每种 pattern（prompt chaining / routing / parallelize / orchestrator / evaluator-optimizer）各写一个最小示例，输出一篇中文笔记存 Obsidian。

---

## 2. 分支 B：AI Infra·推理侧（你点名的重点）

**为什么值得点**：推理是模型落地的"最后一公里"，岗位需求真实且大；你已经有 Ollama 部署 Qwen 的经验——这就是 B 的 L1 入门券，顺势往上爬最顺。

**知识主线**（按顺序学，每环扣一环）：
1. **为什么推理慢**：LLM 生成 = 逐 token 接龙（P1 视频讲透了）。prefill（处理输入，算力密集）与 decode（逐 token 生成，**显存带宽密集**）两阶段的差异是所有推理优化的出发点。推荐博客：kipply《Transformer Inference Arithmetic》（搜索引擎搜标题即达，把显存/带宽的账算给你看）。
2. **KV Cache**：为什么需要、占多少显存（有个公式，L2 必会算）、为什么长上下文贵。
3. **生产引擎**：vLLM（PagedAttention 显存分页管理 + continuous batching 连续批处理）、SGLang（RadixAttention 前缀缓存）。用 `docs.vllm.ai` 官方 quickstart 入门。
4. **量化**：GGUF（llama.cpp 生态）/GPTQ/AWQ 的取舍——模型体积、速度、质量的三角。
5. **指标**：TTFT（首 token 延迟）、TPOT（每 token 延迟）、吞吐（tokens/s）。会测会算才算入门。

**本地资源**：
- 《2024导论》第 16 讲《可以加速所有语言模型生成速度的神奇外挂 — Speculative Decoding》.mp4（投机解码，推理优化的明星技术）
- 主线 P1 字幕（文字接龙本质）、P3 字幕（模型内部）
- 你的 Qwen Ollama 部署（~/Qwen/ollama\）——现成实验台

**练手阶梯**：
- [ ] **B1 量化对比实验（零成本，本地就做）**：用你已有的 Ollama，同一模型拉不同量化级别（如 qwen 的 Q4_K_M / Q8_0 / fp16），记录：磁盘体积、内存占用、生成速度、回答质量主观差异，输出一张对比表。这就是量化的体感。
- [ ] **B2 vLLM 首次部署（Colab T4）**：pip 装 vLLM → 起 gemma-3-1b-it（HW1 的模型，权限早批了）→ `--api-key` 起 OpenAI 兼容服务 → 用 python openai 客户端调用成功。
- [ ] **B3 压测对比（infra 的"体感"时刻）**：写个 50 条请求的并发压测脚本，对比 **transformers 裸跑 vs vLLM** 的吞吐和 TTFT——你会亲眼看到 continuous batching 的威力（通常数倍差距）。这一刻你就理解"为什么公司都用推理引擎"。
- [ ] **B4 指标脚本**：手写测量 TTFT/TPOT/吞吐的小脚本（stream 模式下计首包时间），把它变成你的常用工具。
- [ ] **B5（点深）**：读 PagedAttention 论文（vLLM 那篇，Efficient Memory Management for LLM Serving）+ 翻 vLLM 源码的 block manager 目录，写一篇"KV Cache 是怎么被分页管理的"中文笔记。
- [ ] **B6（点深）**：读 2024 导论第 16 讲 + 投机解码论文，用 transformers 手写一个简化投机解码 demo（小模型起草+大模型验证）。

---

## 3. 分支 C：AI Infra·训练侧

**为什么值得点**：你正在 Qwen 阶段 4 做微调——这条线学的东西**立刻反哺 Qwen 项目**（显存不够、训练太慢时，你将知道每个旋钮是干什么的）。

**知识主线**：
1. **显存账**：训练时显存去哪了——参数 + 梯度 + 优化器状态（Adam 要 2 份）+ 激活值。会算这笔账（参数量 × 每参数字节数），很多"OOM 之谜"自解。推荐通读 HF《Ultra-Scale Playbook》（huggingface.co/spaces/nanotron/ultrascale-playbook，全网最好的分布式训练免费教材）。
2. **单卡省显存三板斧**：AMP 混合精度（fp16/bf16）、梯度累积（小显存模拟大 batch）、gradient checkpointing（拿时间换显存）。——HW7/Qwen 微调全用得上。
3. **多卡并行**：DDP（数据并行，最常用）→ ZeRO（DeepSpeed，切分优化器/梯度/参数）→ FSDP（PyTorch 原生）→ 张量并行/流水线并行（Megatron-LM 系，L3 再碰）。
4. **通信**：AllReduce/AllGather 是什么，为什么并行不等于免费加速。

**本地资源**：HW7/HW8 笔记本本身就是实验材料；21-23 老课《12 Life-Long&Compression》目录（压缩相关）。

**练手阶梯**：
- [ ] **C1 显存账实验（Colab T4，强烈推荐）**：拿 HW7 的训练循环做对照实验——baseline → +AMP → +梯度累积 → +gradient checkpointing，每档记录 `torch.cuda.max_memory_allocated()` 和每步耗时，输出一张表。做完你对"训练省显存"的理解超过 90% 的初学者。
- [ ] **C2 通读 Ultra-Scale Playbook**，输出一页中文笔记（重点：ZeRO 三阶段各切什么、FSDP 与 ZeRO 的关系）。
- [ ] **C3 DDP 双进程模拟**：单卡用 `gloo` 后端跑一个最小 DDP 两进程 demo，打印梯度同步前后差异（单卡也能模拟多进程）。
- [ ] **C4（点深，需多卡，暂缓）**：DeepSpeed ZeRO-1/2/3 对比实验——等你将来租到多卡机器再做，先把 C2 的理论笔记写了。

**现实提示**：你的 MX450（2GB）和 Colab 单卡 T4（16GB）能支撑 C 的全部 L1 和大半 L2；多卡内容先理论后实践，不丢人——分布式训练的原理在单卡上也能讲清楚。

---

## 4. 分支 D：模型底层与压缩

**为什么值得点**：最硬核、离学术最近的方向；P3（剖析 LLM）你觉得哪部分最着迷，这里就是深挖点。放最后，避免劝退。

**本地资源**（都很全）：
- 《2024导论》（延申）Transformer (上)(下).mp4——attention 底层
- 《2024导论》第 15 讲（为什么图片不用像素接龙）、第 16 讲（投机解码）
- 21 课《12 Life-Long&Compression》——压缩/蒸馏相关
- 《其他细分资料》里的 Attention、Transformer PPT

**练手阶梯**：
- [ ] **D1 位置编码实验**：numpy/PyTorch 手写 RoPE，可视化不同位置的旋转角；再实测 Llama 处理超长文本时的"lost in the middle"现象。
- [ ] **D2 量化数学**：推导并手写最简单的 absmax 对称量化/反量化，对一段真实权重量化后算误差——理解 GGUF 里 Q4 的"4-bit"到底丢了什么。
- [ ] **D3（点深）**：复现一篇小论文（如 SmoothQuant 简化版）或精读 AWQ 论文写笔记。
- [ ] **D4 蒸馏初体验**：用 HuggingFace 的 distillation 思路，拿 HW7 微调过的模型当 teacher、gemma-1b 当 student，在自有指令集（E5）上做输出蒸馏——把"模型变小"和"分支 E 的数据"串起来。
- [ ] **D5 llama.cpp 全档量化对比（与 B1 呼应但更深）**：用 llama.cpp 的 `quantize` 把同一模型转 Q2/Q4/Q5/Q8 各档，记录体积/困惑度/速度三维对比表。
- [ ] **D6 长上下文调研笔记**：RoPE 缩放、YaRN、滑窗注意力各解决什么问题——输出一篇中文笔记（配合 D1 的实验现象讲原理）。

---

## 5. 分支 E：数据工程与数据集构建（你现在的工作，最高优先）⭐

> **本分支已扩写成独立保姆教程**：按天排的执行版（Day1~27 + 代码片段 + 自检题）见 **[数据工程学习路径_0基础保姆版【zcode整理】.md](数据工程学习路径_0基础保姆版【zcode整理】.md)**——直接照它执行，本节保留骨架作总览。

**定位**：这不是"课后加餐"，是你**正在做的实战工作**——久安 HazLens 的 490 条/703 图隐患数据就是练手场。实验室任务本身就是学习，学完直接变成项目产出和论文素材（数据集章节、数据集发布）。零基础没关系，本分支从"什么是 JSONL"讲起。

### 心智模型：数据集构建 = 一条流水线

> 模型是学生，数据集是教材。**教材里有多少错别字，学生就学多少错别字**——微调模型的上限，在数据集定稿那一刻就基本锁定了。数据工程就是把"一堆原始材料"变成"一套合格教材"的流水线：

```
采集 → 清洗 → 标注体系设计 → 标注 → 质检 → 格式化 → 版本管理 → 文档(Dataset Card)
```

新手最大的坑：跳过中间六步直接堆数据。记住一句话：**100 条干净、标注一致、有文档的数据，价值 > 10000 条脏数据**。

### E-0 地基：文件格式 + pandas（1 周，0 基础起步）

| 技能点 | 学什么 | 推荐资源（全免费） |
|---|---|---|
| 数据文件格式 | CSV / JSON / **JSONL**（LLM 数据集的事实标准）/ Excel / Parquet 各是什么、什么场景用哪个 | 边练边懂，不用专门啃 |
| pandas 数据处理 | 读表、筛选、去重、缺失值、类型转换、分组统计、导出 | ① **Kaggle Learn《Pandas》**（kaggle.com/learn/pandas）：免费互动课，浏览器里边学边敲，最适合零基础；② pandas 官方《10 minutes to pandas》当速查表 |
| 编码与路径坑 | 永远 UTF-8；pandas 读中文 Excel；路径写法 | 你自己踩过的雷就是最好的教材，见下方"护栏" |

- [ ] **E1 第一次完整清洗**：拿一份久安的真实原始表，用 pandas 走完：读取 → 查重去重 → 缺失值处理 → 文本规范化（繁简/全半角/首尾空白）→ 类型修正 → 导出，并输出一页"清洗报告"（删了几行、改了几格、依据是什么）。做完这一步，你就超过大多数"直接手改 Excel"的做法了。

### E-1 标注体系与标注实操（1~2 周，直接服务 HazLens）

| 技能点 | 学什么 | 推荐资源 |
|---|---|---|
| 标注体系设计 | label schema 怎么定（类别互斥吗？粒度多细？边界 case 归谁？）、标注指南怎么写（类别定义 + 正例 + 易混反例 + 判定规则） | Google《**Data Cards Playbook**》（github.com/google/datacardsplaybook）；论文《Datasheets for Datasets》(arXiv:1803.09010)——数据集文档化的两个标杆 |
| 标注工具 | **Label Studio**（图/文/图文多模态都能标，开源免费，`pip install label-studio` 一键起） | labelstud.io 官方 Get Started，半小时上手 |
| CV 数据集格式 | **YOLO txt / COCO json / VOC xml** 三大格式的结构与互转；train/val/test 切分 | **Ultralytics 官方文档**（docs.ultralytics.com，你用过 YOLOv8，无缝衔接）；COCO 官网格式说明 |
| 质量控制 | 双人背靠背标注 + **一致性系数**（Cohen's Kappa，sklearn 一行代码）；抽样复查制度；bad case 追踪闭环 | `sklearn.metrics.cohen_kappa_score` |

- [ ] **E2 数据集格式化**：把 HazLens 的 490 条/703 图整理成标准格式（CV 检测 → YOLO 或 COCO；图文核验任务 → 多模态 JSONL），目录规范（images/ labels/ splits/），切分 train/val/test 并记录切分依据。
- [ ] **E3 标注指南 + 一致性实验**：写一页《标注指南》（每类定义 + 每类 3 个正例 + 3 个易混反例 + 边界判定规则），请一位同学对同 50 条背靠背标注，算一次 Cohen's Kappa。**这份指南 + Kappa 值以后直接进你论文的数据集章节**。
- [ ] **E4 Dataset Card（数据集说明书）**：给你的数据集写 README——动机、数据来源、采集与标注流程、类别分布统计图、已知局限、使用许可。HF 有现成模板照着填。

### E-2 LLM 指令数据集专题（1 周，衔接 Qwen 微调）

| 技能点 | 学什么 | 推荐资源 |
|---|---|---|
| 指令数据格式 | Alpaca 格式（instruction/input/output）、ShareGPT 格式（多轮对话）、JSONL 逐行结构 | **HW7 用的 smoltalk 数据集就是活教材**——从 HF 下载几百条打开看字段，比任何教程直观 |
| 数据质量与配比 | 多样性、难度分层、**去污**（防止评测集混进训练集——主线 P4 讲过资料泄露，就是这事） | 李宏毅 P4 视频 + HW4 指引 |
| 合成数据 | Self-Instruct 流程：LLM 生成 → 规则过滤 → 人工抽检 | HW8 用的 `gsm8k_train_self-instruct` 就是官方范例流程 |

- [ ] **E5 造一个小指令数据集**：把李宏毅 11 集的知识点（或你的问答笔记）转成 50~100 条 Alpaca 格式 JSONL。一鱼两吃：既练了格式，又给 Qwen 微调攒了一份"自己领域的专属微调数据"。

### E-3 工程化进阶（主线结束后再点）

| 技能点 | 推荐资源 |
|---|---|
| Hugging Face datasets 库（load_dataset / map / filter / 流式加载） | huggingface.co/docs/datasets 官方教程 |
| 数据版本管理 **DVC**（数据像代码一样被 git 管理，大文件不进 git） | dvc.org/doc 的 Get Started |
| 大规模去重 MinHash、数据配比、训练集污染检测 | HF《Ultra-Scale Playbook》数据相关章节（与分支 C 共用） |

- [ ] **E6 上传 HF Hub 私有仓库**，本地 `load_dataset("用户名/数据集名")` 一行加载成功
- [ ] **E7 用 DVC 管理 HazLens 数据集的一次更新**（加数据→commit→回滚演练）
- [ ] **E8（点深）** 给数据集做一次"污染检测"实验（训练集 vs 常见评测集的重叠检查）

### 小白护栏（血泪前置提醒，做之前先读）

1. **原始数据永远只读**：所有处理在副本上做、所有处理写进脚本可重跑。数据集三件套 = 原始数据（冻结）+ 处理脚本 + README。改了什么、为什么改，永远有据可查。
2. **永远 UTF-8**：读文件显式 `encoding="utf-8"`；pandas 读 Excel 需要 `openpyxl`。你的老雷，一次记牢。
3. **先跑通 100 条的最小闭环**，再谈规模和自动化——管道思维后置，先手工走一遍全流程你才知道每步在干嘛。
4. 脚本里路径用原始字符串 `r"D:\..."`；给别人的数据包先在干净机器上试开一次。

---

## 6. 分支 F：Prompt 与上下文工程（主线的伴生技能，随主线自动推进）

**它是什么（30 秒版）**：Prompt = 你发给大模型的那段话。Prompt 工程 = 不训练模型、不改参数，**纯靠把这段话设计好**来控制输出质量——角色设定、给示例、结构化指令、思维链、格式约束、迭代调优。2025 年它正在进化为**上下文工程**（Context Engineering）：不只优化一句话，而是优化塞进模型上下文的*一切*（system prompt + 检索内容 + 对话历史 + 工具结果）——主线 P2 讲的就是这个。

**为什么单独立分支**：它是 A 分支（Agent）的地基——A1 裸 Agent 的工具输出解析全靠 prompt 约束格式；是 E5/E8（用 LLM 造数据）的生产工具；也是你日常 AI 使用效率的放大器。主线 HW1（三组 System Prompt 实验）和 HW4（防御 prompt 实战）本来就在教它——这条分支只是把"顺带学会"变成"刻意练成"。

**三层阶梯**：
- **L1 会用**：角色设定 / few-shot 示例 / 结构化指令（列表>段落）/ 思维链（CoT）/ 输出格式约束 / "跑→看→改"迭代循环
- **L2 懂原理**：为什么给示例有效（in-context learning）；指令遵循能力从哪来（P7 的 SFT/对齐）；上下文窗口与"注意力预算"（长 prompt 会稀释重点）；指令冲突时模型听谁的
- **L3 点深**：prompt chaining / evaluator-optimizer 等 pattern 实操；prompt 与评估（evals）联动；对抗鲁棒性（与 HW4 攻击面打通）

**本地资源（全现成）**：
- 《2024导论》第 3、4、5 讲"训练不了人工智能？你可以训练你自己"——李宏毅的 prompt 工程三部曲
- 主线 P2 字幕（上下文工程）、P7 字幕（指令遵循能力从 SFT 来）
- HW1 笔记本（System Prompt 实验区）、HW4 指引（防御 prompt 实战）

**在线资源**：Anthropic Prompt Engineering 文档（docs.anthropic.com，业内最佳实践）、OpenAI Prompt Engineering Guide（platform.openai.com/docs/guides/prompt-engineering）、Prompting Guide（promptingguide.ai，社区百科，查技巧术语用）

**练手阶梯**（P1~P4 嵌在主线里做，不额外占时间）：
- [ ] **P1 四件套改造日常（第 1 周起，零成本）**：以后每次用任意 AI 工具，把"随手一问"升级为"角色 + 要求 + 格式 + 示例"四件套，记录 3 组前后输出对比——肌肉记忆训练
- [ ] **P2 Few-shot 对比实验（第 1~2 周，HW1 Colab 里顺手做）**：同一个任务（如隐患描述分类），zero-shot 跑一次、给 3 个示例再跑一次，对比准确率
- [ ] **P3 稳定 JSON 输出（第 3 周前完成，A 分支前置）**：写一个让模型连续 10 次输出都可被 `json.loads()` 解析的 prompt（要点：给 schema、给正反例、要求"只输出 JSON 不要解释"）——这是 Agent 工具调用的基本功
- [ ] **P4 HW4 防御 prompt 实战（主线第 3 周本来就有）**：8 种攻击逐条设防，prompt 工程的高强度实战，登记在这里算一次打卡
- [ ] **P5（点深）CoT 与自洽性（主线结束后）**：同一推理题对比"有无'一步一步思考'"的效果差异；了解 self-consistency（采样多条取众数）；写一篇笔记
- [ ] **P6（点深）读 Anthropic《Building Effective Agents》**：把文中 prompt chaining / routing / evaluator-optimizer 各写一个最小示例——写完你就已经站在 A 分支门口了

**排期**：P1 第 1 周起；P2 第 1~2 周；P3 第 3 周前；P4 第 3 周；P5/P6 主线结束后 → 无缝衔接 A 分支。

---

## 7. 分支 G：具身智能（探索方向）

**它是什么（30 秒版）**：给 AI 一副身体——机器人/无人机在物理世界中"感知→决策→行动"的闭环。Agent 分支里模型调用软件工具，具身智能里模型调用的是**机械臂和轮子**。2025 年的主线范式是 **VLA 模型**（Vision-Language-Action）：视觉编码器看世界 + 语言模型做大脑 + 动作 token 控制身体（Google RT-2、开源 OpenVLA 都是这一路）。

**为什么值得探索**：① 它是 Agent 的物理延伸，A 分支的思维直接迁移；② 你在 CV 实验室——具身的"感知层"就是 CV 主场；③ **应急管理 × 具身智能**（巡检机器人、救援机器人、灾情无人机勘察）是与学校背景结合的差异化方向，可能是论文 idea；④ **零硬件也能入门**——仿真平台全免费。

**知识主线**：强化学习（PPO）→ 模仿学习/行为克隆 → VLA 架构 → 世界模型（World Model）→ sim-to-real（仿真训练怎么迁移到真机）。

**本地资源（现成）**：《21-23李宏毅机器学习\2021 ML\10 RL》——李宏毅强化学习录像，中文入门 RL 的最佳资源之一；《2024导论\（延申）让 AI 村民组成虚拟村庄会发生什么事.mp4》——Generative Agents 概念。

**在线资源**：
- **LeRobot**（huggingface.co/lerobot）——HuggingFace 官方机器人库，含仿真/数据集格式/真机支持，和你的 HF 生态无缝衔接
- **Gymnasium**（gymnasium.farama.org）+ **MuJoCo**（mujoco.org）——免费仿真环境标准
- **OpenVLA**（github.com/openvla/openvla）——开源 7B VLA 模型；论文 RT-2（arXiv:2307.15818）
- **伯克利 CS288**（Deep RL，csdiy.wiki 有收录）——系统课

**练手阶梯**：
- [ ] **G1 RL 地基（零 GPU）**：过完李宏毅 2021 RL 录像 + Gymnasium 的 CartPole 用 stable-baselines3 的 PPO 训通（几分钟收敛）
- [ ] **G2 仿真第一课**：MuJoCo/Gymnasium 打开一个机械臂环境，搞懂 observation space / action space / reward 三件套
- [ ] **G3 LeRobot 入门**：跑通官方 pusht 仿真示例 + 研究它的数据集格式（HF datasets 生态——与分支 E 无缝衔接）
- [ ] **G4 VLA 概念地图**：精读 RT-2 或 OpenVLA 论文，输出"动作是怎么变成 token 的"中文笔记
- [ ] **G5 OpenVLA 推理实验（需 16GB+ 显存，T4 勉强）**：加载 OpenVLA 对仿真任务做推理
- [ ] **G6（点深/特色）具身智能 × 应急管理调研**：巡检/救援机器人、无人机灾情勘察的现状与数据需求，结合实验室 CV 方向输出调研笔记——这可能是你独有的论文方向

**现实提示**：真机需要硬件和导师资源——仿真足以学完 L1/L2；想往这个方向走，先拿 G6 的调研和导师聊，看实验室有没有机器人/无人机资源可借力。

---

## 8. 根基层：计算机与数学基本功（csdiy.wiki × rethink.fun 融合）

> **定位**：分支下面是根。你"自称零基础但有编程底子"——底子在编程，但**工具链和数学地基偏薄**（shell/git/conda/编码坑多次踩雷；梯度/线代用时现查）。这一层专门补根，资源只收两个站：**csdiy.wiki**（CS 自学指南，课程全景地图）与 **rethink.fun**（《RethinkFun 深度学习》18 章中文教程：数学→PyTorch 实战→Transformer/Llama/DeepSeek，配 B 站视频）。

### R-A 开发工具链（Missing Semester）★ 对症下药

MIT Missing Semester：shell、Git、编辑器、数据整理命令行——csdiy.wiki 把它列为编程入门第一课，中文版在 missing-semester-cn.github.io。**这是你工具链薄弱的直接解药**：shell 方言、PATH、编码坑从此有系统解释。一周可过完。

### R-B 数学地基（rethink.fun 第 2~4 章 + MIT 18.06 选学）

线性代数（向量/矩阵/点乘——attention 的语言）、微积分（梯度——一切训练的核心）、概率（极大似然）。**不必先修完再学主线**：P5 梯度下降、C1 显存账、D1 RoPE 用到哪补到哪，rethink.fun 的讲法就是为 DL 服务的。

### R-C 深度学习内功（rethink.fun 第 5~18 章）

从线性回归手写 → PyTorch（第 6 章起步正适合你）→ 神经网络/优化技巧 → CNN → Transformer（第 15 章）→ Llama/RoPE（第 17 章）→ DeepSeek/MOE（第 18 章）。**李宏毅讲 why，rethink 讲 how（每章带 PyTorch 实现），双修效果最佳**；第 15~18 章直接喂 D 分支（D1 RoPE）和 Qwen 微调项目。

### R-D CS 硬核选修（csdiy.wiki，按需点）

- **UCB CS61B**（数据结构，Java 实现——你正好会 Java）：面试硬通货
- **CMU 15-213 / CSAPP**（计算机系统）：C/D 分支点深的土壤
- **CMU 10-414**（ML Systems）：训练 Infra 的学术版，对接 C
- **UCB CS285**（深度强化学习）：通向 G

**练手阶梯**：
- [ ] **R1 Missing Semester 过完 + 给久安项目 git init**（日报已经催了两次的那个！）+ 写第一份 .gitignore——学完立刻用
- [ ] **R2 rethink.fun 第 2~4 章 + 手推梯度下降**（配 P5 的理论侧）
- [ ] **R3 rethink.fun 第 6 章 PyTorch 入门**（与 HW5/HW7 呼应，理解 Tensor/自动求导）
- [ ] **R4 rethink.fun 第 15/17 章精读（Transformer/RoPE）**→ 笔记直接喂 D1
- [ ] **R5（选学）CS61B 前半 + 基础题**（Java 上手零成本）
- [ ] **R6（点深，长期选修）CSAPP 或 CMU 10-414**

**现实提示**：根基不占主线档期——R1 建议第 1 周并行（一周），R2~R4 随用随补，R-D 全部选学、按职业方向点。

---

## 9. 怎么排：优先级与时间

**推荐顺序：E（最高，在做中学）→ F（伴生，随主线自动推进）→ A → B → C → D/G（探索）**，理由：
1. **E 最优先**：它不是支线，是你的**现实工作**——HazLens 数据集要做、论文要用，学一样赚两样（技能 + 项目产出）；且 E-0 一周就能上手，零基础友好；
2. **F 不占额外预算**：它嵌在主线里（P1/P2 第 1 周、P4 第 3 周），照主线走就自动在学，只需按 §6 的排期刻意打卡；
3. **根基 R-A 随第 1 周并行**（Missing Semester 一周，对症工具链），R-B/R-C 边用边补不占档期，R-D 选学；
4. **A 第三**：产出口径最直接——练完马上塞进急智方舟（学以致用 + 简历双收）；F 的 P3/P6 做完即已预热；
5. **B 第四**：顺着你的 Ollama 经验爬升最快，且 B1/B2 零门槛；
6. **C 第五**：与 Qwen 阶段 4 呼应，C1 的实验结果直接优化你的微调流程；
7. **D 与 G 并列压轴**：D 最硬核防劝退；G 是探索方向——G1/G2 零门槛可随时插队，G6 特色方向先做调研再决定投入。

**时间纪律**：主线课程 6~7 周内，支线每周 ≤1 个练手任务（建议周末做）；但 E 例外——它嵌在你的实验室工作里，干活时顺手按 E 的阶梯推进即可。主线结束后支线自由加速。**贪多必败——每完成一项就打卡并写笔记**。

## 10. "点深"方法论（对任何技术都适用的四步循环）

1. **跑通**：跟官方 quickstart 跑出结果（L1）；
2. **拆解**：读官方文档的"概念/架构"页 + 关键源码路径，能画出数据流图（L2）；
3. **输出**：写一篇自己的中文笔记/博客——讲不清 = 没懂，写得出 = 真会（L2→L3 的门槛）；
4. **回流**：把学到的东西用到自己项目里（急智方舟 / Qwen / 久安），形成闭环。

> 笔记存放建议：你的 Obsidian PARA 库 `3-资源/` 下建一个"AI Infra"文件夹，一个主题一篇；项目相关的进 `1-项目/`。

## 11. 各分支自检问题（答得出 = 该层过关）

> 与 §8 的四步循环配套：每完成一个 L1/L2 层级，用这些问题自测；答不出的回去补。

**A. Agent**：① 裸 Agent 循环的三要素是什么、停止条件怎么定？② function calling 的 JSON 输出你靠什么保证可解析？（连 P3）③ MCP 和普通 function calling 的本质区别是什么？
**B. 推理 Infra**：① prefill 和 decode 的算力瓶颈分别是什么？② KV Cache 显存怎么估算（公式里有哪些量）？③ PagedAttention 解决了什么问题、continuous batching 和静态 batching 差在哪？④ TTFT 和 TPOT 哪个更影响"聊天跟手"的体感？
**C. 训练 Infra**：① 训练时显存的四大组成？② 梯度累积和大 batch 的区别、什么场景必须用前者？③ ZeRO-1/2/3 各切分什么、FSDP 与 ZeRO 的关系？
**D. 底层与压缩**：① Q4 量化到底丢了什么、为什么多数模型掉点很少？② 蒸馏和量化的本质区别？③ 为什么长上下文又贵又难？
**E. 数据工程**：见《数据工程学习路径_0基础保姆版》每阶段自检题（更全）。
**F. Prompt**：① few-shot 为什么对"格式"比对"知识"更有效？② 上下文塞太满模型"找不到重点"怎么办？（连 P2 上下文工程）③ 怎么让 prompt 不被用户输入注入？（连 HW4）
**G. 具身智能**：① 强化学习与监督学习的本质区别（数据从哪来）？② VLA 三个字母分别是什么、动作怎么进语言模型？③ sim-to-real gap 是什么、为什么仿真练好了真机还会翻车？
**R. 根基**：① Git 的 staging area 是什么、为什么 commit 前要先 add？② 梯度为什么是"损失对所有参数的偏导数"、它指示了什么方向？③ JSONL 与 JSON 的区别已在 E——shell 里 `|` 管道做了什么？

## 12. 跨分支综合项目（Capstone）——点深的最终形态

> 单分支练手是"学动作"，Capstone 是"打比赛"。全部绑定你的真实项目，产出入简历/论文/比赛三处。**开工条件：主线完成 + 对应分支 L1 打卡**。

### Capstone-1（主力）：HazLens 隐患识别智能体（E+A+B+C+F 全链路）

把久安项目升级成完整 AI 系统，每个分支的产出都是它的一块砖：

1. **CP1.1 数据底座（E）**：HazLens 数据集 v1（E2/E3/E4 产出）作为评测基准 + 微调数据；
2. **CP1.2 领域模型（C）**：用 Qwen 微调（你阶段 4 的流程）+ E5 方法补充领域指令数据，得到"隐患领域小模型"；
3. **CP1.3 服务化（B）**：vLLM 部署微调模型 + B4 指标脚本压测（对比基座模型，这就是论文的实验表格）；
4. **CP1.4 核验 Agent（A+F）**：LangGraph 编排"图片/描述输入 → 调分类模型 → 检索规范条文（RAG）→ 生成复核意见"的工作流，P3 的稳定 JSON 是它的地基。

**产出去处**：久安论文的系统/实验章节 + 急智方舟可复用模块 + 读博履历的核心项目。

### Capstone-2：急智方舟 AI 助手（A+E+F，服务比赛）

给急智方舟 v0.4.0 加 AI 能力：灾情文本结构化提取（P3 稳定 JSON）→ 应急预案 RAG 问答（复用 HW2 全套技术 + Capstone-1 的模型）→ A2 的 MCP Server 接成工具。**产出**：比赛演示亮点 + A3 的评估报告。

### Capstone-3（读博向，可选）：领域模型评测报告

用 lm-evaluation-harness 搭评测管线，对比"基座 vs 微调 vs 量化版"在 HazLens 测试集上的表现（C+D+E 联动）——数据为中心的 AI（Data-centric AI）叙事，直接喂论文。

## 13. 职业与研究方向映射（学这个是为了什么）

| 分支 | 对应岗位（业界） | 对应研究方向（读博） | 你的现实抓手 |
|---|---|---|---|
| R 根基 | 所有岗位的地基，不单独成岗；Missing Semester 内容是科研/工程基本功 | —— | 久安/急智方舟仓库管理 |
| E 数据工程 | AI 数据工程师、数据集 Curator、标注平台研发 | Data-centric AI、数据集评测 | **久安论文本身** |
| F Prompt/上下文 | 一般不单独成岗；是所有岗位日用 + AI 产品经理核心素养 | 上下文学习（ICL）、指令遵循 | HW1/HW4、日常 AI |
| A Agent | Agent 工程师、AI 应用工程师 | LLM Agent、工具学习 | 急智方舟、Capstone-1/2 |
| B 推理 Infra | 推理优化工程师（LLM Serving）、MLOps | 高效推理系统 | Qwen 部署经验、Capstone-1.3 |
| C 训练 Infra | 训练框架/分布式训练工程师 | 高效训练、分布式系统 | Qwen 微调阶段 4 |
| D 底层与压缩 | 模型压缩/端侧部署/编译优化 | 高效模型、量化算法 | D4~D6 实验 |
| G 具身智能 | 具身智能算法工程师、机器人 ML、无人机感知 | VLA、世界模型、sim-to-real | G6 调研 + CV 实验室资源 |

> 用法：找工作讲 A/B/E，读博讲 C/D/E——你现在每一条都有真实项目托底，这在同龄人里是稀缺状态。

## 14. 支线进度打卡

- [ ] R1 Missing Semester+git init　- [ ] R2 数学地基　- [ ] R3 PyTorch内功　- [ ] R4 Transformer/RoPE精读　- [ ] R5 CS61B（选学）　- [ ] R6 CSAPP/10-414（长期）
- [ ] E1 数据清洗闭环　- [ ] E2 HazLens 格式化　- [ ] E3 标注指南+Kappa　- [ ] E4 Dataset Card　- [ ] E5 指令数据集　- [ ] E6 上传 HF Hub　- [ ] E7 DVC 版本管理　- [ ] E8 污染检测
- [ ] P1 四件套日常　- [ ] P2 Few-shot 对比　- [ ] P3 稳定JSON　- [ ] P4 HW4 实战　- [ ] P5 CoT笔记　- [ ] P6 Effective Agents
- [ ] A1 裸 Agent　- [ ] A2 MCP Server　- [ ] A3 LangGraph+评估　- [ ] A4 框架源码笔记
- [ ] B1 量化对比表　- [ ] B2 vLLM 部署　- [ ] B3 压测对比　- [ ] B4 指标脚本　- [ ] B5 PagedAttention 笔记　- [ ] B6 投机解码 demo
- [ ] C1 显存账实验　- [ ] C2 Playbook 笔记　- [ ] C3 DDP 模拟　- [ ] C4 多卡实验（暂缓）
- [ ] D1 RoPE 实验　- [ ] D2 量化数学　- [ ] D3 论文复现　- [ ] D4 蒸馏初体验　- [ ] D5 全档量化　- [ ] D6 长上下文笔记
- [ ] G1 RL地基　- [ ] G2 仿真第一课　- [ ] G3 LeRobot　- [ ] G4 VLA笔记　- [ ] G5 OpenVLA推理　- [ ] G6 应急具身调研
- [ ] Capstone-1: CP1.1 数据底座 → CP1.2 领域模型 → CP1.3 服务化 → CP1.4 核验Agent
- [ ] Capstone-2: 急智方舟 AI 助手　- [ ] Capstone-3: 领域评测报告（读博向）

---

*整理：zcode ｜ 2026-11-04 初版；2026-11-08 新增分支 E（数据工程）、F（Prompt）、G（具身智能）、根基层 R（csdiy.wiki × rethink.fun 融合）、半年时间轴、自检问题、Capstone 与职业映射 ｜ 资源链接以官方最新为准；本地 mp4/PPT 路径均在《李宏毅课程资源合集》内。*
