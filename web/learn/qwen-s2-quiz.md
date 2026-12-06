# 阶段 2 验收练习题（带答案）

> 配合《阶段2-用代码加载模型.md》使用。**先遮住答案自己做**，再对照批改。
> 评分建议：B 组全对 + C2/C3 做对 + 毕业题（实验 3）跑通 = 阶段 2 毕业。

---

## A 组：概念题（用自己的话答，每题 2~3 句）

**A1.** Ollama 和 transformers 各是什么角色？它们用的模型文件格式有什么不同？

> **答案**：Ollama 是"**播放器**"——一键加载打包好的 GGUF 文件跑对话，使用简单但模型是黑盒；transformers 是"**实验室**"——直接加载**原始权重（safetensors 格式）**，config、tokenizer、权重全部摊开在你手里，能改能训。同一个模型两种形态：GGUF 是给推理播放器用的"转换打包版"，safetensors 是训练/研究的"原始版"。

**A2.** `tokenizer` 和 `model` 分别负责什么？为什么加载时要分别调用两个 `from_pretrained`？

> **答案**：tokenizer 是"翻译官"，负责文字 ↔ 数字的转换（编码：你的话→token ID 序列；解码：模型输出的 ID→文字）；model 是"大脑"，负责真正的计算（拿 token ID 序列循环预测下一个 token）。两者是**两个独立的组件**（词典和权重是分开的文件），且必须**配套使用**——所以分别从同一个模型目录加载两个对象。

**A3.** `from_pretrained("Qwen/Qwen2.5-0.5B")` 和 `from_pretrained(r"~/Qwen/models\Qwen2.5-0.5B")` 有什么区别？

> **答案**：前者是 **Hugging Face 仓库 ID**——会联网（下载几个 GB 到本地缓存目录再加载）；后者是**本地文件夹路径**——纯离线加载，不联网。参数是"路径"还是"仓库 ID"，`from_pretrained` 自动识别。本机用后者：已经从魔搭下载好了，离线加载又快又稳。

**A4.** 为什么用 conda 建独立环境而不用 base？`-y` 参数是什么意思？

> **答案**：不同项目依赖的库版本经常冲突（比如这个项目要 transformers 4.5x，另一个要 4.3x），独立环境让每个项目"自带一套库"，互不污染，搞坏了删掉重建即可。`-y` = yes，**跳过人工确认直接执行**——不加它 conda 会列出安装清单并停下来问 `Proceed ([y]/n)?`。

**A5.** 多轮对话里 `messages` 列表的 `{"role": "assistant"}` 是干嘛的？模型"记得上文"靠什么？

> **答案**：`role` 有三种：`system`（人设）、`user`（用户的话）、`assistant`（模型自己的回复）。**模型本身没有记忆**——每轮把完整历史（user + assistant 交替的列表）重新交给它，它才知道之前聊了什么。所谓"记住上文"= 把历史累积进 messages 再整体编码送入。这也是微调数据集每条样本的基本结构。

---

## B 组：命令操作题

**B1.** 写出完整的"建环境 → 激活 → 验证"命令序列（环境名 `llm`，Python 3.11）。

> **答案**：
> ```bash
> conda create -n llm python=3.11 -y
> conda activate llm          # 提示符前出现 (llm) = 成功
> python --version            # Python 3.11.x
> ```
> 若 Git Bash 报 conda: command not found → 用 Anaconda Prompt，或先 `conda init bash` 重开窗口。

**B2.** 写出用清华源安装三件套的命令，以及装完后的三条验证命令。

> **答案**：
> ```bash
> pip install torch transformers accelerate modelscope -i https://pypi.tuna.tsinghua.edu.cn/simple
> python -c "import torch; print(torch.__version__)"
> python -c "import transformers; print(transformers.__version__)"
> modelscope --help
> ```

**B3.** 不查任何资料，直接写出"从魔搭下载 Qwen2.5-1.5B 到 `~/Qwen/models\Qwen2.5-1.5B`"的命令（这是 0.5B 的迁移考题）。

> **答案**：
> ```bash
> modelscope download --model Qwen/Qwen2.5-1.5B --local_dir ~/Qwen/models/Qwen2.5-1.5B
> ```
> 考点：命令骨架不变，只有**模型名**和**目标目录**跟着变——学会迁移就等于学会了下载任何魔搭模型。

**B4.** 下载完用一条命令查看目录内容；指出四个关键文件各是什么。

> **答案**：
> ```bash
> ls -lh ~/Qwen/models/Qwen2.5-1.5B
> ```
> - `model.safetensors`：全部权重，模型的"大脑"（≈3GB）；
> - `config.json`：结构说明书（多少层、多少参数、什么架构）；
> - `tokenizer.json` / `vocab.json`：分词器词典（文字↔ID 对照表）；
> - `generation_config.json`：生成默认参数（temperature、max_new_tokens 等）。

---

## C 组：代码题

**C1.** 补全代码：同一句话，分别用"确定性输出"和"发散输出"调用 generate。

> **答案**：
> ```python
> # 确定性：每次输出一模一样（贪心：永远挑概率最高的词）
> outputs = model.generate(**inputs, max_new_tokens=100, do_sample=False)
>
> # 发散：带随机性采样，temperature 越高越天马行空
> outputs = model.generate(**inputs, max_new_tokens=100, do_sample=True, temperature=0.9, top_p=0.95)
> ```
> 考点：`do_sample=False` 时 temperature 无效——不采样就没有温度可言。这就是 Ollama 里 `PARAMETER temperature` 背后的真身。

**C2.** 写一段代码：加载模型后连续问两个问题，第二个问题能"记得"第一个回答。写出核心循环。

> **答案**：
> ```python
> messages = []                          # 对话历史（核心：累积不丢弃）
> while True:
>     user_input = input("你：")
>     if user_input.lower() in ("exit", "quit"):
>         break
>     messages.append({"role": "user", "content": user_input})
>     text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
>     inputs = tokenizer(text, return_tensors="pt")
>     outputs = model.generate(**inputs, max_new_tokens=150)
>     reply = tokenizer.decode(outputs[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
>     print("模型：", reply)
>     messages.append({"role": "assistant", "content": reply})   # 关键一行：把回复记进历史
> ```
> 评分点：①历史累积不新建；②assistant 回复必须 append 回去；③每次把**整个 messages** 传给 apply_chat_template。这就是毕业题（实验 3）的参考答案。

**C3.** 读代码找错（下面有 3 处问题，指出并改正）：

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_PATH = "D:\temp\models\Qwen2.5-0.5B"
tokenizer = AutoModelForCausalLM.from_pretrained(MODEL_PATH)
model = AutoTokenizer.from_pretrained(MODEL_PATH)

messages = [{"role": "user", "content": "你好"}]
text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
inputs = tokenizer(text, return_tensors="pt")
outputs = model.generate(**inputs, max_new_tokens=100)
print(tokenizer.decode(outputs[0], skip_special_tokens=True))
```

> **答案**：
> ① **两个赋值接反了**：`AutoModelForCausalLM.from_pretrained` 的结果赋给了 tokenizer，`AutoTokenizer` 的赋给了 model——必须互换（这一步搞反通常在 apply_chat_template 处报 AttributeError）。
> ② **Windows 路径含反斜杠且没加 `r` 前缀**：`"D:\temp\..."` 里 `\t` 会被 Python 解释成制表符！要么写原始字符串 `r"D:\temp\..."`，要么用正斜杠 `"D:/temp/..."`（推荐后者，跨平台不踩坑）。
> ③ **decode 没切掉输入部分**：`outputs[0]` 包含"你的问题 + 回复"整体，直接 decode 会把问题也打印一遍。正确写法：`tokenizer.decode(outputs[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)`——从输入长度之后开始解码。

---

## D 组：排错题

**D1.** 运行脚本报 `OSError: ... does not appear to have a file named config.json`。什么问题？

> **答案**：`MODEL_PATH` 指向的目录不对（路径打错、模型没下完、或指向了父目录）。`ls` 检查目标目录里是否真的有 config.json；注意 modelscope 的 `--local_dir` 要和代码里的路径**一字不差**。

**D2.** 跑起来后内存暴涨、回复极慢。原因和排查思路？

> **答案**：先确认加载的是 0.5B 而不是更大的模型（检查 MODEL_PATH 和下载目录）；0.5B 正常占用约 1GB 内存、CPU 生成每秒几个字——如果内存占用远超 2GB，多半是误加载了大模型。另外首次运行慢是正常现象（权重从硬盘搬进内存，Q5 笔记的原理），别和"持续慢"混淆。

**D3.** `pip install torch` 特别慢或反复失败。

> **答案**：没走国内源。加上 `-i https://pypi.tuna.tsinghua.edu.cn/simple`；还不行就单装 torch 一次（`pip install torch -i 清华源`），成功后再装其余三个。另外注意：这台机器 pip 默认装的是 CPU 版 torch（约 200MB）——**如果哪个教程让你加 `--index-url https://download.pytorch.org/whl/cu121` 之类，那是 2.5GB 的 CUDA 版**，你的 MX450 2GB 显存用不上 CPU 版就够了，别白下。

---

## E 组：加分题（衔接阶段 3/4）

**E1.** 做对比实验后总结：`do_sample=False` 跑 3 次和 `temperature=0.9` 跑 3 次，输出各有什么规律？"采样"是什么？

> **答案**（做完实验写你自己的观察，参考）：do_sample=False 跑 3 次**输出一字不差**（贪心解码：每步都挑概率第一的词，没有随机性）；temperature=0.9 跑 3 次**每次都不一样**（按概率分布随机抽词，温度控制分布的"平缓/尖锐"）。采样 = 模型每步不是死选第一名，而是按概率"抽签"——创造性来自这里，胡言乱语也来自这里（温度过高）。

**E2.** 下面是一条 alpaca 格式微调样本（.jsonl 中的一行），回答三个字段各是什么、它和 C2 里 messages 列表的对应关系：

```json
{"instruction": "把下面的话翻译成文言文", "input": "今天天气真好", "output": "今日天朗气清"}
```

> **答案**：`instruction` = 任务指令（告诉模型干什么）；`input` = 任务的输入内容（可以为空字符串）；`output` = 期望模型给出的标准答案。对应关系：instruction+input 拼起来 ≈ 一条 user 消息，output ≈ 一条 assistant 消息——**微调数据集本质上就是"成千上万条整理好的 messages 对话"**，训练就是让模型的回答向 output 靠拢。看到这里你就明白为什么毕业题练的是 messages 结构了。

---

## 批改与下一步

- **B + C 组全对** + 实验 3 跑通 → 阶段 2 毕业，告诉我，开阶段 3（概念补课：LoRA/SFT/量化/数据集格式——你会发现自己已经在实操里见过它们一半了）；
- C3 的三个错误全找到 → 你已经有了基本的代码排错眼力，这个能力在微调调试阶段值钱；
- E2 能答上来 → 提前摸到了阶段 4 的门。
