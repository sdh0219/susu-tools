# Ollama 配置模型完全教程（实战版）

> ⚠️ 本篇写于阶段 0 时期。**方式④（视觉模型 Qwen3-VL）的最新完整教材已升级为 [阶段5-视觉模型.md](../阶段5-视觉模型/阶段5-视觉模型.md)**（三站走：Ollama 玩 → transformers 解剖 → Colab 微调）；本篇保留作阶段 0 时期的实战过程与踩坑实录。

> 2026-09-25 整理。文中所有命令都在本机真实跑通过，输出为真实记录。
> 本机环境：Windows + MX450(2GB显存) + 16GB 内存；Ollama 在 `~/Qwen/ollama\app\`，模型存 `~/Qwen/ollama\models\`。

## 先搞懂三条路

| 方式 | 一句话 | 速度（本机网络） | 适合 |
|------|--------|------------------|------|
| ① 官方库 `ollama pull` | 一条命令，最简单 | ❌ 很慢（~28KB/s） | 网络好时 |
| ② 魔搭下 GGUF + 导入 | 五步走，稍麻烦 | ✅ 满速（~6MB/s） | **日常主力** |
| ③ 直拉 HuggingFace GGUF | 一条命令 | 需走代理 | 有代理时 |

**名词扫盲**：
- **GGUF**：Ollama 用的模型文件格式，一个文件装下全部"大脑"；
- **量化（Q4/Q8）**：把模型"压缩"，Q4 最小最快但略笨，Q8 接近原版但大。**16GB 内存选 Q4_K_M 或 Q8_0 都行**；
- **Modelfile**：导入说明书，第一行 `FROM` 指文件，还能写"人设"和"参数"。

---

## 方式②：魔搭 GGUF + 导入（推荐，今天用 0.6B 小模型完整实测）

### 第 1 步：找模型
打开 [modelscope.cn](https://modelscope.cn)，搜 `模型名 + GGUF`（如 `Qwen3-4B-GGUF`），认准 **Qwen 官方**账号发布的。进模型页 → 点"模型文件"标签 → 找到 `.gguf` 文件，**记下两样东西**：文件名、页面标注的 SHA256 校验值。

### 第 2 步：下载（浏览器或命令行都行）
链接规律是 `https://modelscope.cn/models/组织名/仓库名/resolve/master/文件名`，例如今天实测：
```bash
curl -L -o Qwen3-0.6B-Q8_0.gguf "https://modelscope.cn/models/Qwen/Qwen3-0.6B-GGUF/resolve/master/Qwen3-0.6B-Q8_0.gguf"
```

### 第 3 步：校验（安全习惯，10 秒钟）
```bash
sha256sum Qwen3-0.6B-Q8_0.gguf
```
实测输出 `9465e63a22...043bb031`，与魔搭页面标注**逐字符一致**才算数。不一致就删掉重下。

### 第 4 步：写 Modelfile（同目录建个文本文件，如 `Modelfile-qwen3-0.6b`）
```dockerfile
FROM ./Qwen3-0.6B-Q8_0.gguf

SYSTEM """
你是一个名叫小Q的中文学习助手，回答简洁友好，每次回答不超过三句话。
"""

PARAMETER temperature 0.7
PARAMETER num_ctx 8192
```
- `FROM`：必填，指向 gguf 文件；
- `SYSTEM`：人设（可选），模型每轮对话前都会先读它——今天实测它真的自称"我是小Q"；
- `PARAMETER`：可选。常用：`temperature`（0=死板 1=发散）、`num_ctx`（能读多长的上下文）。

### 第 5 步：导入（在 gguf 目录下执行）
```bash
ollama create qwen3-0.6b -f Modelfile-qwen3-0.6b
```
看到 `success` 即完成。名字（qwen3-0.6b）是你自己起的，以后都用它。

### 第 6 步：运行测试
```bash
ollama run qwen3-0.6b "你是谁？"
```
实测回复："我是小Q，与小Q是同一人。你和小Q有什么学习上的问题吗？"——人设生效 ✅

---

## 方式①：官方库一条命令（网络好时最省事）

模型名在 [ollama.com/library](https://ollama.com/library) 查：
```bash
ollama pull qwen3:4b      # 只下载
ollama run qwen3:4b       # 下载并直接对话（一条顶两条）
```
本机网络直连官方源只有 ~28KB/s，所以要走你本机代理：先 `set HTTPS_PROXY=http://127.0.0.1:7897` 再执行 pull（注意这只对当前窗口生效，且服务进程也要带这个变量启动才行，否则 pull 还是直连）。

## 方式③：直拉 HuggingFace 的 GGUF（新版 Ollama 支持）

```bash
ollama run hf.co/Qwen/Qwen3-1.7B-GGUF:Q8_0
```
冒号后是量化版本。同样受网络限制，需代理。

---

## 模型管理日常命令

```bash
ollama list                # 已装模型清单
ollama ps                  # 正在内存里跑的（占不占内存看这里）
ollama stop qwen3-0.6b     # 从内存卸下（磁盘文件不动）
ollama rm qwen3-0.6b       # 彻底删除（释放磁盘）
ollama show qwen3-0.6b     # 看模型的详细信息（人设/参数/架构）
```

## 你的机器怎么选模型（16GB 内存 + MX450 2GB）

| 模型 | 量化 | 文件大小 | 体验 |
|------|------|---------|------|
| Qwen3-0.6B | Q8_0 | 0.6GB | 秒回，适合试玩/折腾 ✅已装 |
| Qwen3-1.7B | Q8_0 | 1.8GB | 流畅，日常问答 ✅已装 |
| Qwen3-4B | Q4_K_M | 2.3GB | 可用，略慢 |
| Qwen3-8B | Q4_K_M | 4.7GB | 偏慢，不建议 |
| 更大 | — | — | 本机劝退，去魔搭免费算力或 AutoDL 租卡 |

## 踩坑实录（都是今天真遇到的）

1. **`Error: timed out waiting for server to start`**：后台服务没起或起了一半，新命令又在等它。解法：`taskkill /F /IM ollama.exe` 和 `taskkill /F /IM "ollama app.exe"` 清干净，再手动 `ollama serve`，看到服务就绪（浏览器开 `http://localhost:11434` 有字）再执行 create。
2. **C 盘冒出 `.ollama` 目录**：不带 `OLLAMA_MODELS` 环境变量启动服务时，它会在 C 盘默认位置建空目录。解法：固定用 `双击和Qwen聊天.bat` 启动（里面写好了变量）；真出现了且是空的（几 KB）直接删。
3. **导入/对话没反应先查服务**：新开终端执行 `curl http://localhost:11434/api/version`，有 JSON 返回才说明服务活着。

## 一图流总结（方式②背这五句）

```
下载 GGUF → 校验 SHA256 → 写 Modelfile → ollama create → ollama run
```

---

## 方式④：视觉模型 Qwen3-VL（2026-09-25 续写，你的终点目标）

### 先懂原理：视觉模型为什么是"两个文件"

Qwen3-VL 这类视觉模型 = **文本大模型（大脑）+ 视觉编码器（眼睛）+ 投影器 mmproj（翻译官，把"看到的画面"翻译成大脑能懂的向量）**。所以它的 GGUF 发布出来永远是两个文件：主模型一个、mmproj 一个。

### ⚠️ 最重要的差异：方式②（魔搭下载 + Modelfile 导入）对视觉模型走不通！

文本模型的五步流程到这里失效：Ollama 的 Modelfile **暂不支持手动挂载 mmproj 文件**（官方已知短板，issue #17491 截至 2026 年中未解决，双 FROM 会卡死）。视觉模型只有两条官方支持的路线，**都要求服务进程带代理**（下载由服务执行，客户端窗口设变量没用——还记得症状 1 的结论吗）：

```bash
# 第 0 步（每次拉新模型前做一次）：带代理重启服务
taskkill //F //IM ollama.exe; taskkill //F //IM "ollama app.exe"
export HTTPS_PROXY=http://127.0.0.1:7897
ollama serve            # 这个窗口保持开着
```

### 路线 A：官方库一条命令（推荐，最省心）

```bash
ollama run qwen3-vl:2b        # 下载约 2GB 并直接进入对话
```
标签规律和文本模型一样：`2b/4b/8b` 是尺寸，`-instruct`（对话版）`-thinking`（思考版）是类型，`-q4/-q8` 是量化。不带后缀默认就是合适的量化。

### 路线 B：HF 直拉官方 GGUF（要指定量化时用）

```bash
ollama run hf.co/Qwen/Qwen3-VL-4B-Instruct-GGUF:Q4_K_M
```
Ollama 会自动把主模型和 mmproj 两个文件一起下载并正确装配——这正是手动 Modelfile 做不到、它替你做了的事。

### 你的硬件（MX450 2GB + 16GB 内存）怎么选

| 模型 | 命令 | 下载量 | 体验预期 |
|------|------|--------|----------|
| **qwen3-vl:2b（首选试水）** | `ollama run qwen3-vl:2b` | 约 2GB | CPU 跑得动，看图回答几秒~十几秒 |
| qwen3-vl:4b（质量更好） | `ollama run qwen3-vl:4b` | 约 3GB | 可用但慢，内存余量尚可 |
| 8b 及以上 | — | 5GB+ | 16GB 内存劝退，去魔搭免费算力/租卡 |

### 怎么"喂"图给它（下载完之后）

```bash
# CLI：把图片路径直接写进问题里
ollama run qwen3-vl:2b "这张图里有什么？ ~/Qwen/test.png"
```
程序里调用则是 API 的 `images` 字段传 base64——到了阶段 5 用 Python 玩的时候再细讲。

### 视觉模型学习路线衔接

现在的阶段 0~4 全部以**文本模型**为载体，这不绕路：视觉模型的微调（阶段 5）用的还是同一套 SFT/LoRA 思想 + LLaMA-Factory 工具，只是数据集从纯文本变成"图 + 问答对"。文本玩透了，视觉只是"多喂一张图"的事。

