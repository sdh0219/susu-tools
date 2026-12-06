# Ollama 全流程学习文档（从下载到配置模型）

> 写给要在终端里亲手学习的你。用法：**打开终端，照着文档一个字一个字敲**，每个命令都有"为什么"和"应该看到什么"。
> ⭐ 标记的章节是你机器上我已经帮你装好的部分——**读一遍理解即可，不用重做**；其余章节全部留给你亲手练。
> 推荐终端：**PowerShell**（Windows 自带，按 `Win + X` 再按 `A`，或 `Win + R` 输入 `powershell` 回车）。

---

## 目录

- 第 0 章 开始之前：概念 + 终端基础
- 第 1 章 下载 Ollama 安装包 ⭐
- 第 2 章 安装与环境配置 ⭐
- 第 3 章 第一次对话（热身）
- 第 4 章 模型从哪里来（三大来源）
- 第 5 章 下载模型的三种方法（核心章节）
- 第 6 章 Modelfile：定制你自己的模型（核心章节）
- 第 7 章 模型日常管理
- 第 8 章 常见报错排查
- 第 9 章 练习任务清单（检验学会没有）
- 附录 A 命令速查表 / 附录 B 本机现状 / 附录 C 网络备忘

---

## 第 0 章 开始之前

### 0.1 五个必须懂的概念

| 概念 | 一句话解释 |
|------|-----------|
| **大模型（LLM）** | 一个读过海量文本的"预测下一个词"的程序，文件大小从几百 MB 到几百 GB |
| **参数量（B）** | 模型"脑容量"。0.6B=6亿，1.7B=17亿。越大越聪明也越慢，你的 16GB 内存跑 ≤4B 舒适 |
| **量化（Q4/Q8）** | 把参数从高精度压成低精度来省内存。Q8≈原版，Q4 体积减半略降智。同一模型会有 Q4_K_M、Q8_0 等版本 |
| **GGUF** | Ollama 使用的模型文件格式，一个 `.gguf` 文件就是模型的全部 |
| **token** | 模型处理文字的单位，约 1 个汉字 = 1~2 token。"回复速度"就是每秒吐多少 token |

### 0.2 终端生存命令（PowerShell）

```powershell
cd ~/Qwen/        # 进入某个文件夹（change directory）
dir                     # 列出当前文件夹内容
mkdir test              # 新建文件夹
del test.txt            # 删除文件
curl.exe --version      # 确认 curl 存在（下载工具，Windows 10+ 自带）
```

⚠️ **新手大坑**：在 PowerShell 里直接敲 `curl` 会调到另一个完全不同的工具！**永远写 `curl.exe`**（带 .exe 后缀），才是真正的下载工具。

### 0.3 看看你的硬件（决定你能玩多大的模型）

按 `Ctrl + Shift + Esc` 打开任务管理器 → "性能"标签：
- **内存**：16GB → 模型文件 ≤4GB 的都能跑（模型要整个装进内存）；
- **GPU**：MX450 只有 2GB 显存，基本帮不上忙 → 模型主要用 **CPU + 内存**跑，回复速度是每秒十几个字，正常现象，不是坏了。

---

## 第 1 章 下载 Ollama 安装包 ⭐（已帮你完成，读懂即可）

> 本机现状：安装包已在 `~/Qwen/downloads\OllamaSetup.exe`。本章教你"如果换一台电脑，怎么下载"。

### 1.1 官方下载地址

- 官网：`https://ollama.com/download/windows` → 点按钮下载 `OllamaSetup.exe`（约 1.5GB）
- 备用：GitHub 发布页 `https://github.com/ollama/ollama/releases`（和官网是同一个文件，官网会跳转到这里）

### 1.2 你的网络现实（重要）

这台机器实测：直连 ollama.com 约 **28 KB/s**（下载要十几个小时），直连 GitHub 经常干脆连不上。两条出路：

**出路 A：走本机代理。** 你电脑上有代理软件，本地端口 `127.0.0.1:7897`。curl 加 `-x` 参数即可借用：
```powershell
curl.exe -L -x http://127.0.0.1:7897 -o OllamaSetup.exe "https://ollama.com/download/OllamaSetup.exe"
```
`-L` 表示跟随跳转（下载地址经常中转几次），`-x` 指定代理。

**出路 B：先测速再决定。** 用"只下载前 4MB"的方式快速试某个源快不快：
```powershell
curl.exe -L -r 0-4194303 -o NUL -w "速度: %{speed_download} 字节/秒`n" "网址"
```
`-r 0-4194303` 表示只取前 4MB，`-o NUL` 表示下下来直接扔掉（只为测速度），`-w` 打印统计。多测几个源，挑最快的。

### 1.3 下载校验（安全习惯）

从非官方镜像下载安装包后，**必须**验证数字签名（PowerShell）：
```powershell
Get-AuthenticodeSignature .\OllamaSetup.exe | Format-List Status, SignerCertificate
```
`Status: Valid` 且签名者是 `Ollama Inc.` 才算真货。本机的安装包已验证过：✅ Valid。

---

## 第 2 章 安装与环境配置 ⭐（已帮你完成，读懂即可）

### 2.1 两种安装方式

```powershell
# 方式一：双击 OllamaSetup.exe，一路下一步（图形界面）
# 方式二：静默安装（不弹窗口，一条命令装完）
.\OllamaSetup.exe /S
```

**必须知道的事实**：Ollama 的 Windows 安装器**不支持选择安装目录**，默认装到 `C:\Users\你的用户名\AppData\Local\Programs\Ollama`。本机因为你不许占 C 盘，我是"装完 → 整体复制到 D 盘 → 卸载 C 盘副本"实现便携化的（见 `~/Qwen/ollama\app\`）。

### 2.2 最重要的环境变量：OLLAMA_MODELS

模型文件动辄几个 GB，默认会存到 C 盘！用环境变量把它指到 D 盘：
```powershell
setx OLLAMA_MODELS "~/Qwen/ollama\models"
```
- `setx` = 永久设置（写入注册表，以后新开的程序都生效）；
- ⚠️ setx 只对**之后新开**的窗口生效，当前窗口感知不到；
- ⚠️ 这个变量要**启动服务的那个进程**带着才行（服务读它来决定模型存哪）——本机的 `双击和Qwen聊天.bat` 里已经写好了。

### 2.3 验证安装：服务与客户端

Ollama 分两部分：**客户端**（你敲的 ollama 命令）和**服务**（后台默默运行的 ollama serve，负责真正跑模型，监听 11434 端口）。验证：

```powershell
ollama --version                          # 客户端在不在（本机应显示 0.34.4）
ollama serve                              # 手动启动服务（会一直占着这个窗口，属正常）
# 新开一个窗口：
curl.exe http://localhost:11434           # 服务活着吗？应返回 "Ollama is running"
```

### 2.4 PATH：为什么敲 ollama 就能用

你敲 `ollama` 时，系统会去 PATH 环境变量列出的文件夹里找这个程序。本机 PATH 已加入 `~/Qwen/ollama\app`，所以在任何位置都能直接敲 `ollama`。查看方法：
```powershell
$env:PATH -split ';'      # PowerShell 里逐行显示 PATH
```

---

## 第 3 章 第一次对话（热身，5 分钟）

模型 `qwen3-1.7b` 本机已装好，直接对话：

```powershell
ollama run qwen3-1.7b
```
- 第一次会加载 1.8GB 进内存，等 10~30 秒出现 `>>>` 提示符；
- 随便聊几句，感受一下 CPU 推理速度；
- 试试这些**对话内命令**（都是斜杠开头）：

| 命令 | 作用 |
|------|------|
| `/bye` | 退出对话 |
| `/clear` | 清空当前对话历史（模型会"失忆"） |
| `/show info` | 看当前模型的配置信息 |
| `/help` | 所有可用命令 |

退出后再看内存占用：
```powershell
ollama ps     # NAME 列有模型 = 它还在内存里占着；退出对话后一小会儿会自动卸载
```

---

## 第 4 章 模型从哪里来（三大来源）

### 4.1 Ollama 官方库（最省事，但你的网络直连很慢）

网址：`https://ollama.com/library`。像逛应用商店一样搜索模型。

**命名规律**（重要，看得懂才能选对）：
```
qwen3:4b           → Qwen3 系列，40亿参数，默认量化
qwen3:4b-q4_K_M    → 明确指定 Q4_K_M 量化（体积更小）
qwen3:1.7b         → 17亿参数
qwen2.5-coder:7b   → Qwen2.5 的代码特化版
```
`:` 前是名字，`:` 后是标签；不写标签默认 `latest`。

### 4.2 魔搭 ModelScope（国内主力，满速）⭐推荐

网址：`https://modelscope.cn`，阿里办的"中国的 Hugging Face"，免费注册。**Qwen 官方全家桶都在上面，国内下载满速。**

找 GGUF 模型的步骤：
1. 搜索框搜 `Qwen3-4B-GGUF`（模型名 + GGUF 后缀）；
2. 认准发布者是 **Qwen** 官方账号；
3. 进模型页 → 点 **"模型文件"** 标签 → 看到一排 `.gguf` 文件，文件名里带量化等级（Q4_K_M、Q8_0…）；
4. 下载链接有固定规律：
   ```
   https://modelscope.cn/models/组织名/仓库名/resolve/master/文件名.gguf
   ```
   例（今天实测过的真实链接）：
   ```
   https://modelscope.cn/models/Qwen/Qwen3-0.6B-GGUF/resolve/master/Qwen3-0.6B-Q8_0.gguf
   ```

**查校验值**（用于下载后核对）：浏览器打开
```
https://modelscope.cn/api/v1/models/Qwen/Qwen3-0.6B-GGUF/repo/files
```
在返回的 JSON 里找对应文件的 `"Sha256"` 字段。

### 4.3 Hugging Face（全球最大，需代理）

网址：`https://huggingface.co`。模型最全，但不挂代理基本打不开。新版 Ollama 支持直接拉它家的 GGUF（见第 5 章方法 C）。

### 4.4 给你机器的选型表

| 模型 | 建议量化 | 文件大小 | 体验 |
|------|---------|---------|------|
| Qwen3-0.6B | Q8_0 | 0.6GB | 秒回，练手折腾首选 ✅已装 |
| Qwen3-1.7B | Q8_0 | 1.8GB | 流畅，日常问答 ✅已装 |
| Qwen3-4B | Q4_K_M | 2.3GB | 可用，略慢（推荐作为你的练习对象） |
| Qwen3-8B | Q4_K_M | 4.7GB | 偏慢，不推荐 |
| 更大 | — | — | 本机劝退 |

---

## 第 5 章 下载模型的三种方法（核心）

### 先背一张表：三个终端里设环境变量的写法不同

| 终端 | 临时设置环境变量 |
|------|----------------|
| PowerShell | `$env:HTTPS_PROXY = "http://127.0.0.1:7897"` |
| CMD | `set HTTPS_PROXY=http://127.0.0.1:7897` |
| Git Bash | `export HTTPS_PROXY=http://127.0.0.1:7897` |

都只对**当前窗口**有效，关窗即失效。

### 方法 A：ollama pull（官方库直下）

```powershell
ollama pull qwen3:0.6b          # 只下载不运行
ollama run qwen3:0.6b           # 下载 + 直接对话（一条顶两条）
```
- 下载进度条断了不用慌，重新执行同一命令会**断点续传**；
- 你网络直连官方源很慢，要走代理：
  ```powershell
  $env:HTTPS_PROXY = "http://127.0.0.1:7897"
  ollama pull qwen3:0.6b
  ```
  ⚠️ 坑：如果服务已经在后台跑着，pull 的下载其实由**服务进程**执行，光在客户端窗口设代理可能不生效。最稳的做法：杀掉服务 → 带着变量重启服务 → 再 pull（见第 8 章排错流程）。

### 方法 B：手动下 GGUF + 导入（国内主力，完整六步）⭐

**第 1 步·找**：第 4.2 节的方法，在魔搭确定文件名和下载链接。

**第 2 步·下载**：
```powershell
cd ~/Qwen/ollama\gguf
curl.exe -L -o Qwen3-4B-Q4_K_M.gguf "https://modelscope.cn/models/Qwen/Qwen3-4B-GGUF/resolve/master/Qwen3-4B-Q4_K_M.gguf"
```
- `-o` 后面是保存成本地的文件名；
- 下载中途断了？加 `-C -` 从断点接着下：`curl.exe -L -C - -o 同样的文件名 "同样的网址"`。

**第 3 步·校验**（安全习惯，10 秒）：
```powershell
# PowerShell 没有 sha256sum 命令，用这个：
Get-FileHash .\Qwen3-4B-Q4_K_M.gguf -Algorithm SHA256
```
输出的 Hash 值和魔搭页面/API 提供的 **逐字符对比**，不一致就删掉重下。

**第 4 步·写 Modelfile**：在同目录新建文本文件 `Modelfile-qwen3-4b`（记事本或 VS Code 都行），最简版只需一行：
```dockerfile
FROM ./Qwen3-4B-Q4_K_M.gguf
```

**第 5 步·导入**（名字自己起）：
```powershell
cd ~/Qwen/ollama\gguf
ollama create qwen3-4b -f Modelfile-qwen3-4b
```
看到 `success` 即成。它会自动把 gguf 收进 `~/Qwen/ollama\models\`。

**第 6 步·运行**：
```powershell
ollama run qwen3-4b "你好，介绍一下你自己"
```

> 今天的真实战例：我就是用这六步导入的 qwen3-0.6b（610MB，几秒下完，校验一致，导入 success）。

### 方法 C：直拉 Hugging Face 的 GGUF（一条命令版）

```powershell
ollama run hf.co/Qwen/Qwen3-1.7B-GGUF:Q8_0
```
格式：`hf.co/组织/仓库:量化版本`。同样受网络限制，需按方法 A 的方式处理代理。

---

## 第 6 章 Modelfile：定制你自己的模型（核心）

### 6.1 完整可用的模板（逐行注释）

```dockerfile
# 第 1 行：基于哪个模型文件（必填）
FROM ./Qwen3-1.7B-Q8_0.gguf

# 人设（可选）：模型的"性格说明书"，每次对话它都会先读
SYSTEM """
你是一位耐心的英语口语陪练。规则：
1. 我说中文，你先纠正我的表达再给英文说法；
2. 每次回复不超过 5 句话；
3. 结尾用英语向我提一个追问。
"""

# 参数（可选）：控制生成行为
PARAMETER temperature 0.8      # 创造力：0=死板精确，1=天马行空
PARAMETER num_ctx 8192         # 上下文窗口：能记住多少内容（token 数）
PARAMETER repeat_penalty 1.1   # 重复惩罚：>1 减少车轱辘话
```

### 6.2 制作流程

```powershell
cd ~/Qwen/ollama\gguf
notepad Modelfile-oral-english      # 写入上面的内容，保存
ollama create oral-english -f Modelfile-oral-english
ollama run oral-english
```
导入很快（几秒），因为它不复制模型本体，只是给现有模型"套了一层配置"。

### 6.3 偷懒版：对话中直接改人设（不写文件）

```powershell
ollama run qwen3-1.7b
>>> /set system "你是一个只会用文言文回答的助手"
>>> 你好
>>> /save wenchang-assistant        # 把当前配置存成新模型
>>> /bye
ollama run wenchang-assistant       # 新模型随时可用
```

### 6.4 查看一个模型的配置

```powershell
ollama show qwen3-0.6b              # 本机已装的"小Q"，看它的 SYSTEM 和参数
```

---

## 第 7 章 模型日常管理

```powershell
ollama list                 # 装了哪些模型（NAME / ID / SIZE / 更新时间）
ollama ps                   # 哪些正在内存里跑（占不占内存看这里）
ollama stop qwen3-1.7b      # 把某个模型从内存卸下（磁盘文件不动）
ollama cp qwen3-1.7b my-test   # 复制出一个副本模型
ollama rm my-test           # 删除模型（真正释放磁盘，慎用但可重装）
ollama show qwen3-1.7b      # 查看详细信息
```

**模型到底存在哪**：`~/Qwen/ollama\models\` 下有两个目录——
- `blobs\`：真正的模型数据，文件名就是内容的 SHA256（所以同样的模型只存一份）；
- `manifests\`：索引，记录"qwen3-1.7b 这个名字对应哪些 blob"。

看磁盘占用：
```powershell
"{0:N1} GB" -f ((Get-ChildItem ~/Qwen/ollama\models -Recurse | Measure-Object Length -Sum).Sum / 1GB)
```

---

## 第 8 章 常见报错排查（按症状查）

### 症状 1：`could not connect to ollama...` / `Error: timed out waiting for server to start`
服务没在跑，或者起了一半。**排查三板斧**：
```powershell
# ① 服务活着吗？
curl.exe http://localhost:11434
# ② 有没有残留进程打架？
Get-Process ollama* -ErrorAction SilentlyContinue
# ③ 全杀掉，手动重启服务
taskkill /F /IM ollama.exe; taskkill /F /IM "ollama app.exe"
ollama serve
# 看到日志滚动、新窗口 curl 有响应后，再去执行你的操作
```

### 症状 2：C 盘冒出 `.ollama` 文件夹
某个服务进程启动时没带 `OLLAMA_MODELS` 变量，回到了默认 C 盘位置。若里面只是几 KB 的空目录/密钥文件，直接删；以后固定用 `双击和Qwen聊天.bat` 启动。

### 症状 3：`model requires more system memory`
模型超过 16GB 内存能承受的范围，换小参数量或 Q4 量化版本。

### 症状 4：回复特别慢
不是故障。CPU 推理就这个速度（每秒十几 token）。想快：换更小的模型（0.6B），或把 `num_ctx` 调小。

### 症状 5：下载中断/速度归零
官方源网络问题。方法 B 的 `curl.exe -C - -L -o ...` 断点续传，或者干脆换魔搭。

### 症状 6：`Error: listen tcp 127.0.0.1:11434: bind: Only one usage of each socket address...`
含义：**端口已经被占了——说明后台本来就有一个 Ollama 服务在跑**（一个端口同时只能被一个程序监听，就像一个电话号码不能两人同时接）。这台机器的 Ollama 设了开机自启，开机后服务通常已经就位。
解法分两种情况：
```powershell
# 情况 A（最常见）：服务是活的，根本不用再手动 serve——
curl.exe http://localhost:11434     # 返回 "Ollama is running" 就直接去 ollama run 模型

# 情况 B：你就是想亲手开一个新服务（比如想看日志），先把老实例杀掉再开：
taskkill /F /IM ollama.exe
taskkill /F /IM "ollama app.exe"    # 托盘程序也可能占着端口
ollama serve                        # 现在就能起来了
```

### 查日志
```powershell
notepad $env:LOCALAPPDATA\Ollama\server.log    # 服务日志（报错详情在这）
```

---

## 第 9 章 练习任务清单（全做完 = 出师）

- [ ] **练习 1（热身）**：和 qwen3-1.7b 对话 3 轮；用 `/show info` 看它的配置；`/bye` 退出后用 `ollama ps` 观察它何时从内存卸载。
- [ ] **练习 2（官方库）**：执行 `ollama pull qwen3:0.6b`（官方库版本，注意它和已装的 qwen3-0.6b 是不同来源的同款），观察下载速度，体会为什么日常要用方法 B。
- [ ] **练习 3（魔搭实战）**：按第 5 章方法 B 完整走一遍——把 **Qwen3-4B-GGUF 的 Q4_K_M** 从魔搭下载、校验、导入为 `qwen3-4b` 并对话。验收标准：`ollama list` 里出现它，且能回答问题。
- [ ] **练习 4（定制）**：照第 6 章做一个属于你的人设模型（名字里带上你的标识，如 `lisi-coder`），并让它做一个只有你的人设才会做的事。验收标准：`ollama show 你的模型名` 能看到你写的 SYSTEM。
- [ ] **练习 5（参数实验）**：做 temperature=0 和 temperature=1.5 两个版本的同人设模型，问同一个"编一个小故事"，对比回答差异，体会参数的作用。
- [ ] **练习 6（API 调用，进阶）**：不进对话界面，直接用 HTTP 接口让模型干活：
  ```powershell
  curl.exe http://localhost:11434/api/generate -d '{"model": "qwen3-1.7b", "prompt": "用一句话解释什么是量化", "stream": false}'
  ```
  这就是所有应用程序调用本地大模型的方式——你未来微调出的模型也是这样被使用的。
- [ ] **练习 7（清理能力）**：用 `ollama rm` 删掉练习 2 装的官方库版本，再用 `ollama list` 确认、用 `ollama cp` 恢复备份（先 cp 再 rm）。
- [ ] **练习 8（思考题）**：你在手动 `ollama serve` 时遇到过 `bind: Only one usage of each socket address` 报错。问：报错时你的窗口一行服务日志都没滚，后台那个（开机自启的）服务的日志去哪了？"我看到的日志"和"后台服务的日志"是什么关系？

  **答案**：端口的主人只有一个，所以**服务只有一份、日志也只有一份**。serve 成功时，你的窗口就是服务本体，滚动日志就是服务日志（同时写入 `%LOCALAPPDATA%\Ollama\server.log`）；serve 报 bind 错时，端口被开机自启的服务占着，你的 serve 没当成服务、自然不滚日志，后台服务的日志只写进 server.log 文件。想实时看它：`tail -f $env:LOCALAPPDATA\Ollama\server.log`。一句话：**窗口滚日志 ⇔ 它是服务；窗口报 bind 错 ⇔ 它没当成服务。**

---

## 附录 A：命令速查表

```powershell
# 客户端命令
ollama serve                  # 启动服务
ollama run 模型名 [提问]       # 对话（自动下载缺失的模型）
ollama pull 模型名             # 只下载
ollama create 名字 -f 文件     # 从 Modelfile 创建模型
ollama list / ps / stop / rm / cp / show

# 对话内命令
/bye /clear /help /show info /set system "..." /save 名字

# 下载工具
curl.exe -L -o 保存名 "网址"     # 下载
curl.exe -L -C - -o ...         # 断点续传
curl.exe -x http://127.0.0.1:7897 ...   # 走代理
Get-FileHash 文件 -Algorithm SHA256      # 校验
```

## 附录 B：本机现状（2026-09-25）

| 项目 | 状态 |
|------|------|
| Ollama 程序 | `~/Qwen/ollama\app\`，v0.34.4，便携运行，C 盘零占用 |
| 模型目录 | `~/Qwen/ollama\models\`（OLLAMA_MODELS 已永久指向） |
| 已装模型 | qwen3-1.7b（1.8GB）、qwen3-0.6b（639MB，带"小Q"人设） |
| gguf 源文件 | `~/Qwen/ollama\gguf\`（0.6B 和 1.7B 的源文件，可删） |
| 一键聊天 | `~/Qwen/双击和Qwen聊天.bat` |
| PATH | 已含 `~/Qwen/ollama\app`，任何位置可直接敲 ollama |

## 附录 C：网络备忘（这台机器实测）

| 目标 | 直连 | 建议 |
|------|------|------|
| ollama.com / GitHub | ~28KB/s / 经常不通 | 走代理 `127.0.0.1:7897` |
| 魔搭 modelscope.cn | 满速 ~6MB/s | **模型下载一律走这里** |
| Hugging Face | 基本不通 | 走代理，或用魔搭替代 |
