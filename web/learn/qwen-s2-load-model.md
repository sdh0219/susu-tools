# 阶段 2 动手文档：用 Python 代码加载模型

> 前置：阶段 0 通关（终端操作熟练）+ Python 能独立写 20 行内脚本（E 组达标）。
> **用法和之前一样：命令和代码全部亲手敲**，每个步骤有"为什么"和"应该看到什么"。
> 预计耗时：2~3 个学习时段（安装较慢，分两天也正常）。

## 第 0 步：搞懂这一阶段到底在干什么（先读再动手）

**Ollama 和 transformers 是两种玩法**：

| | Ollama（阶段 0 玩的） | transformers（阶段 2 开始） |
|---|---|---|
| 角色比喻 | **播放器**：一键播放 .gguf | **实验室**：把模型拆开摆在桌上 |
| 模型格式 | GGUF（转换打包后） | safetensors（原始权重） |
| 你能看到什么 | 对话界面 | config、权重、tokenizer 全在你手里 |
| 能干什么 | 聊天 | **改它、训它、微调它**（阶段 4 的地基） |

一句话：**Ollama 让你"用"模型，transformers 让你"解剖"模型**。微调的一切都发生在实验室里。

## 第 1 步：建一个干净的 Python 环境（10 分钟）

用 conda 建独立环境——搞砸了整个删掉重来，不污染其他项目：

```bash
conda create -n llm python=3.11 -y    # 建环境，名叫 llm
conda activate llm                    # 进入环境（提示符前会出现 (llm)）
python --version                            # 应显示 Python 3.11.x
```

⚠️ 坑：`conda activate` 在 Git Bash 里可能报错。两个解法任选：① 用 **Anaconda Prompt**（开始菜单搜）敲这些命令；② Git Bash 里先执行一次 `conda init bash`，重开 Git Bash 再 activate。

## 第 2 步：装三件套（走清华源，10~20 分钟）

```bash
pip install torch transformers accelerate modelscope -i https://pypi.tuna.tsinghua.edu.cn/simple
```

- **torch**：深度学习计算引擎（Windows 下 pip 默认装 CPU 版，约 200MB，正合适你的机器）；
- **transformers**：Hugging Face 的模型加载库，本阶段主角；
- **accelerate**：辅助大模型加载的工具；
- **modelscope**：从魔搭下载模型的命令行工具。

装完验证（三连）：
```bash
python -c "import torch; print(torch.__version__)"
python -c "import transformers; print(transformers.__version__)"
modelscope --help
```

## 第 3 步：从魔搭下载 Qwen2.5-0.5B 原始模型（约 1GB，几分钟）

注意：这次下的**不是 GGUF**，是原始的 safetensors 格式（0.5B 模型你的机器轻松带动）：

```bash
modelscope download --model Qwen/Qwen2.5-0.5B --local_dir ~/Qwen/models/Qwen2.5-0.5B
```

下载完，解剖目录（对照笔记 Q2/Q3/Q9——全是熟面孔）：

```bash
ls -lh ~/Qwen/models/Qwen2.5-0.5B
```

| 文件 | 是什么 | 笔记对照 |
|---|---|---|
| `model.safetensors` | 全部权重（≈1GB 的"大脑"） | Q2 预训练模型 |
| `config.json` | 结构说明书（多少层、多少参数） | Q9 JSON |
| `tokenizer.json` / `vocab.json` | 分词器词典 | Q3 Tokenizer |
| `generation_config.json` | 生成默认参数（temperature 等） | Q9 JSON |

## 第 4 步：10 行代码，加载模型并对话（核心时刻）

在 `~/Qwen/experiments\阶段2-代码加载模型\` 下新建 `chat_0.5b.py`（用记事本或 VS Code 都行），敲入：

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_PATH = r"~/Qwen/models\Qwen2.5-0.5B"

tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)          # 加载词典
model = AutoModelForCausalLM.from_pretrained(MODEL_PATH)       # 加载大脑（等十几秒）

messages = [{"role": "user", "content": "你好，用一句话介绍你自己"}]
text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
inputs = tokenizer(text, return_tensors="pt")                  # 文字 → 数字（编码）

outputs = model.generate(**inputs, max_new_tokens=100)         # 大脑开始"预测下一个词"
reply = tokenizer.decode(outputs[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
print(reply)                                                    # 数字 → 文字（解码）
```

运行：
```bash
conda activate llm
python ~/Qwen/experiments/阶段2-代码加载模型/chat_0.5b.py
```

**第一次运行的正常体验**：等 10~30 秒（权重从硬盘搬进内存——就是 Q5 笔记讲的那个原理），然后打印出回复。CPU 生成速度每秒几个字，属正常。

**逐行对照你已经懂的东西**：
- `from_pretrained` → E1 题里见过：从路径加载，换成 `Qwen/Qwen2.5-0.5B` 就会变成从网上拉；
- `tokenizer(...)` 编码 → 笔记 Q3 的 Encoding；
- `model.generate` → 循环预测下一个 token（"跑模型是怎么跑的"那条消息讲的）；
- `tokenizer.decode` → Q3 的 Decoding。

## 第 5 步：三个改造实验（检验你是真懂还是抄完）

1. **实验 1**：把 `content` 换成三个不同的提问，观察回复质量差异；
2. **实验 2**：给 `generate` 加参数对比"死板 vs 发散"：
   ```python
   # 死板版：model.generate(**inputs, max_new_tokens=100, do_sample=False)
   # 发散版：model.generate(**inputs, max_new_tokens=100, do_sample=True, temperature=0.9, top_p=0.95)
   ```
   同一个问题各跑两次，观察差异——这就是 `PARAMETER temperature` 在 Ollama 里帮你干的事，现在你亲手控制它了；
3. **实验 3（毕业题）**：把对话改成**多轮循环**——`while True` + 每轮把回复追加进 `messages`（`{"role": "assistant", ...}`），实现"记得上文"的连续聊天。提示：`input()` 接收你的输入，`exit` 退出。

**实验 3 跑通 = 阶段 2 毕业**。它要求你真理解 messages 列表的结构和对话历史的维护——这正是将来微调数据集里每条样本的样子。

## 常见坑排查

| 症状 | 原因与解法 |
|---|---|
| `conda: command not found`（Git Bash） | 用 Anaconda Prompt，或先 `conda init bash` 重开窗口 |
| `OSError: ... does not appear to have a file named config.json` | `MODEL_PATH` 路径打错，`ls` 检查目录 |
| `apply_chat_template` 报不存在 | transformers 版本太老，`pip install -U transformers -i 清华源` |
| 跑起来内存暴涨/极慢 | 确认用的是 0.5B；别手贱换 7B |
| 下载 modelscope 模型很慢 | 检查命令拼写；模型名是 `Qwen/Qwen2.5-0.5B` |

## 验收标准（做完打勾）

- [ ] 三件套装好，三个验证命令全通过
- [ ] chat_0.5b.py 跑通，看到 0.5B 的自我介绍
- [ ] 实验 1、2 做完，能说出 temperature 高低的区别
- [ ] 实验 3（多轮对话）跑通
- [ ] 能用自己的话回答：tokenizer 和 model 各自负责什么？（答不上回笔记 Q3）

完成后做配套验收题：**《练习题-阶段2验收-带答案.md》**（B、C 组全对 + 毕业题跑通 = 毕业）。都过了告诉我，开**阶段 3：概念补课**（LoRA/SFT/量化/数据格式，有了阶段 0~2 的实操打底，这次补概念会非常快）。
