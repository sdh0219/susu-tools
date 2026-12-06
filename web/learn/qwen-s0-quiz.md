# 阶段 0 验收练习题（带答案）

> 用途：自测《全流程学习文档》+《Linux命令指南》掌握程度。**先遮住答案自己做**，做完对照。
> 评分建议：A 组全对才算阶段 0 通关；错题回对应章节重学。

---

## A 组：概念题（用你自己的话回答，每题 2~3 句）

**A1.** `ollama serve` 和 `ollama run` 分别是什么？为什么能开两个终端窗口同时用它们？

> **答案**：serve 是**服务**（后厨）——后台常驻的程序，负责管理模型文件、占用 11434 端口、调动内存和 CPU 做真正的计算；run 是**客户端**（服务员）——把你的话发给服务，再把回复端回来。能同时开是因为它们本来就是两个程序：服务一直跑着不占你的对话窗口，任何新窗口都能开新的客户端来"点单"。serve 关了，run 就会报 could not connect。

**A2.** `ollama list` 和 `ollama ps` 有什么区别？各举一个使用场景。

> **答案**：list 看**硬盘上装了哪些模型**（库存清单，关机重开也在），ps 看**此刻内存里正在跑哪些模型**（灶上炖着的，退出/超时/重启服务就没了）。想知道自己有什么模型、查模型准确名字 → list；感觉内存吃紧、想确认卸载是否成功 → ps。

**A3.** 为什么第一次 `ollama run` 要等十几秒，之后对话就不等了，而退出几分钟后再进来又要等？

> **答案**：第一次是把 1.8GB 的模型权重从硬盘**整体读进内存**（书架→书桌），受硬盘速度限制所以慢；加载完之后计算直接在内存里进行，不再读硬盘；退出后闲置约 5 分钟，服务自动把模型从内存卸载以释放资源（keep_alive 机制），下次再 run 就要重新加载一遍。硬盘文件始终不受影响。

**A4.** `ollama stop qwen3-1.7b` 之后，为什么 `curl http://localhost:11434` 仍然返回 "Ollama is running"？这算卸载成功了吗？

> **答案**：stop 只负责把**模型**从内存卸下（书桌清空），**服务**本身还在运行（后厨还开着门），所以 curl 返回 running 是正常的、且说明卸载成功（服务活着+模型不在了）。想让 curl 也变成 connection refused，需要再做一步：到 serve 窗口按 Ctrl+C 或直接关掉那个窗口。

**A5.** Q4_K_M 和 Q8_0 两种量化版本，各牺牲了什么、换来了什么？16GB 内存的机器选哪个更稳？

> **答案**：Q4 把参数压到 4 bit，体积约省一半、跑得更快，但精度有损失（模型"变笨"一点）；Q8 接近原版精度但体积大、更吃内存。16GB 内存选型原则：4B 模型用 Q4_K_M（约 2.5GB，留足余量给系统和上下文），小模型（≤2B）可以放心用 Q8_0 换取更好的质量。

**A6.** 视觉模型（如 Qwen3-VL）为什么是"两个 GGUF 文件"？多出来的那个是干嘛的？

> **答案**：视觉模型 = 文本大模型（大脑）+ 视觉编码器（眼睛）+ 把"看到的东西"翻译成语言模型能理解的向量的**投影器（mmproj 文件）**。所以 GGUF 发布时是主模型一个文件 + mmproj 一个文件，两个都要。

---

## B 组：命令操作题（在 Git Bash 里真敲一遍验证）

**B1.** 一条命令查看你的模型目录占了多少磁盘空间；再一条命令查看 D 盘剩余空间。

> **答案**：
> ```bash
> du -sh ~/Qwen/ollama/models     # 实测约 2.4G
> df -h                                  # 看 D: 那一行的 Avail 列
> ```

**B2.** 不打开文件编辑器，查出"小Q"模型（qwen3-0.6b）的人设内容。给出两种方法（一个用 Linux 命令，一个用 Ollama 命令）。

> **答案**：
> ```bash
> cat ~/Qwen/ollama/gguf/Modelfile-qwen3-0.6b   # 方法一：看导入时的 Modelfile
> ollama show qwen3-0.6b                               # 方法二：直接问 Ollama（看 System 字段）
> ```

**B3.** 在你的模型文件里找出所有 `.gguf` 文件并列出它们的大小（用管道组合两个命令）。

> **答案**：
> ```bash
> ls -lh ~/Qwen/ollama/gguf | grep gguf
> # 或全盘范围：find ~/Qwen/ -name "*.gguf" -exec ls -lh {} \;
> ```

**B4.** 一行命令统计 Ollama 服务日志文件里有多少行包含 "error"（不分大小写）。日志路径：`C:\Users\<用户名>/AppData/Local/Ollama/server.log`

> **答案**：
> ```bash
> grep -ci error C:\Users\<用户名>/AppData/Local/Ollama/server.log
> # -c 直接计数；等价写法：grep -i error 文件 | wc -l
> ```

**B5.** 写出完整的"三步彻底关闭 Ollama 并验证"命令序列。

> **答案**：
> ```bash
> /bye                        # ① 退出对话（如果开着）
> ollama stop qwen3-1.7b      # ② 卸载模型（名字照 ollama ps 抄）
> # ③ 到 serve 窗口 Ctrl+C（或关窗口）
> curl http://localhost:11434 # 验证：connection refused = 全关干净
> # 保险：taskkill //F //IM ollama.exe
> ```

---

## C 组：排错情景题（先自己诊断，再看答案）

**C1.** 你敲 `ollama run qwen3-1.7b`，报 `Error: listen tcp 127.0.0.1:11434: bind: Only one usage of each socket address...`。发生了什么？两种处理方案？

> **答案**：端口 11434 已被占——后台已经有一个 Ollama 服务在跑（很可能是开机自启拉起的）。方案 A：不需要再开服务，curl 验证一下直接 run 即可；方案 B：想亲手开新服务就先 `taskkill //F //IM ollama.exe`（和 `taskkill //F //IM "ollama app.exe"`）再 serve。

**C2.** `ollama stop qwen3-1.7` 报 model not found。错在哪？怎么避免？

> **答案**：模型名少了 `b`，正确是 `qwen3-1.7b`。避免方法：不凭记忆敲名字，先 `ollama list` / `ollama ps`，照 NAME 列原样复制（Tab 补全也行）。

**C3.** 你 rm 掉了一个模型，然后 `ollama list` 里它确实没了，但磁盘空间没变化。最可能的原因？

> **答案**：models 目录之外还有副本——比如 `~/Qwen/ollama/gguf/` 里的 gguf 源文件（导入时会复制进 models，删模型不删源文件）；或者回收站/别的目录还有下载文件。用 `du -sh` 逐个目录核对。

**C4.** 你按教程要从魔搭导入视觉模型 Qwen3-VL，下载了主模型和 mmproj 两个文件，写 Modelfile 用两行 FROM 导入，结果 `ollama create` 卡住或报错。为什么？正确做法？

> **答案**：Ollama 的 Modelfile **暂不支持**手动挂载 mmproj 投影器文件（官方 issue #17491，截至 2026 年中未解决）——双文件手动导入是文本模型的教程、不适用视觉模型。正确做法：走官方库 `ollama run qwen3-vl:2b` 或 HF 直拉 `ollama run hf.co/Qwen/Qwen3-VL-4B-Instruct-GGUF:Q4_K_M`（服务进程需带代理变量），让 Ollama 自己处理两个文件。

---

## D 组：Modelfile 阅读题

**D1.** 指出下面 Modelfile 的三处问题：

```dockerfile
FROM Qwen3-1.7B-Q8_0.gguf
SYSTEM """你是一个助手
PARAMETER temperature 1.5
PARAMETER num_ctx 4096
```

> **答案**：
> ① `FROM` 路径少了 `./`（应为 `./Qwen3-1.7B-Q8_0.gguf`，确保相对当前目录）；此条为风格问题，真正致命的是后两条。
> ② `SYSTEM` 的三引号**没有闭合**——会直接报错，必须补上 `"""`。
> ③ `temperature 1.5` 过高（合理范围一般 0~1，超过 1 输出会严重胡言乱语），应设 0~1 之间。

**D2.** 写一个 Modelfile：基于 qwen3-1.7b 创建"文言文翻译官"——用户说白话，它翻成文言文，回答不超过两句，temperature 设 0.3（翻译要稳定）。

> **答案**（用对话内偷懒法也行：`/set system "..."` 后 `/save`）：
> ```dockerfile
> FROM qwen3-1.7b
> SYSTEM """你是文言文翻译官。用户输入现代白话文，你翻译成文言文。
> 只输出译文，不超过两句，不要解释。"""
> PARAMETER temperature 0.3
> ```
> 保存为 `Modelfile-translator` 后：`ollama create translator -f Modelfile-translator`

---

## E 组：加分题（衔接阶段 2 的 Python）

**E1.** 读代码：下面这段代码在干什么？如果模型文件夹在 `~/Qwen/models/qwen3-1.7b`，应该怎么改？

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-7B")
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-7B")
```

> **答案**：这段代码用 transformers 库从 Hugging Face 在线仓库拉取 Qwen2.5-7B 并分别加载"模型本体"和"分词器"（词典）——这会触发几十 GB 的下载且远超 16GB 内存。改本地路径即可离线加载：
> ```python
> model = AutoModelForCausalLM.from_pretrained("~/Qwen/models/qwen3-1.7b")
> tokenizer = AutoTokenizer.from_pretrained("~/Qwen/models/qwen3-1.7b")
> ```
> 两个 from_pretrained 的参数换成**本地文件夹路径**后就不会联网。这正是阶段 2 要亲手做的事。

**E2.** 微调数据集通常是"一行一条 JSON"的 .jsonl 文件。写一段 Python：读取 `train.jsonl`，统计有多少条数据，并打印第一条的 content 字段。

> **答案**：
> ```python
> import json
>
> count = 0
> first = None
> with open("train.jsonl", encoding="utf-8") as f:
>     for line in f:
>         if first is None:
>             first = json.loads(line)
>         count += 1
>
> print("共", count, "条数据")
> print("第一条 content:", first["content"])
> ```
> 考点：逐行读文件（jsonl 不是整体一个 JSON）、json.loads 解析每行、字典取字段——这正是阶段 4 准备微调数据时每天要写的代码。

---

## 评分与下一步

- **A 组 6 题 + B 组 5 题**全对 → 阶段 0 正式通关，拿《全流程学习文档》练习 3、4 收尾，然后全力 Python，学完开阶段 2；
- C、D 组错 1~2 题 → 正常，把对应文档章节重读即可；
- E 组做出来 → 你已经摸到阶段 2 的门了。
