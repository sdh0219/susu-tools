# Ollama 使用指南（本机已配置完成）

> 2026-09-24 由 ZCode 安装配置。**程序和模型全部在 D 盘 Qwen 文件夹内，C 盘零占用**（安装器默认装 C 盘，已迁移并卸载干净）。

## 一、装在哪了（都在 ~/Qwen/ 下）

| 路径 | 内容 | 大小 |
|------|------|------|
| `ollama\app\` | Ollama 程序本体（v0.34.4，官方签名安装包解出的完整程序） | 约 2.8 GB |
| `ollama\models\` | 模型存放处（OLLAMA_MODELS 已永久指向这里） | 1.8 GB 起 |
| `ollama\gguf\` | 模型源文件（Qwen3-1.7B-Q8_0.gguf，魔搭下载，SHA256 已校验） | 1.8 GB |
| `downloads\OllamaSetup.exe` | 官方安装包备份（确定不再重装可删，省 1.5 GB） | 1.5 GB |
| `双击和Qwen聊天.bat` | 一键启动聊天（双击即用） | — |

> `gguf` 里的源文件在导入后与 `models` 里的副本重复，若 D 盘紧张可删除，以后要用重新下即可。

## 二、怎么用（三种方式）

### 方式 1：双击 bat（最简单，推荐新手）
双击 `~/Qwen/双击和Qwen聊天.bat` → 自动启动服务并进入对话 → 输入 `/bye` 回车退出。

### 方式 2：命令行（PowerShell / Git Bash）
```bash
ollama run qwen3-1.7b        # 进入对话，/bye 退出
ollama run qwen3-1.7b "你好"  # 单次提问
ollama list                   # 看已装的模型
ollama ps                     # 看正在内存里跑的模型
ollama stop qwen3-1.7b        # 把模型从内存卸下来
ollama rm 模型名               # 删除模型（释放磁盘）
```
> 新开终端才能识别 `ollama` 命令（PATH 已加，但已开着的窗口不会自动刷新）。

### 方式 3：图形界面（可选）
装 **Cherry Studio** 或 **Chatbox**（国人开源），模型服务商选 Ollama，地址填 `http://localhost:11434`，即可获得网页式聊天界面。

## 三、以后想换/加模型怎么办

> 📖 **手把手的分步教程见 [教程-一步一步配置模型.md](./教程-一步一步配置模型.md)**（含今天实测的完整流程和踩坑记录）。

**官方源 `ollama pull` 在你的网络下很慢**，两条路：

1. **魔搭下 GGUF + 本地导入（推荐，国内满速）**：
   ```bash
   # 以 Qwen3-4B 为例，先去 modelscope.cn 搜"Qwen3-4B-GGUF"拿到下载链接
   curl -L -o ~/Qwen/ollama/gguf/模型名.gguf "魔搭的resolve下载链接"
   cd ~/Qwen/ollama/gguf
   echo "FROM ./模型名.gguf" > Modelfile-模型名
   ollama create 模型名 -f Modelfile-模型名
   ```
2. **走你本机代理拉官方模型**：先启动服务时带上代理变量
   ```bash
   set HTTPS_PROXY=http://127.0.0.1:7897
   set OLLAMA_MODELS=~/Qwen/ollama\models
   ~/Qwen/ollama\app\ollama.exe serve
   # 另开一个窗口：ollama pull qwen3:4b
   ```

**你的机器（MX450 2GB 显存 + 16GB 内存）选型建议**：0.6B~4B 流畅，7B 可用但偏慢，10B 以上不推荐本机跑。当前装的 qwen3-1.7b（Q8 高精度量化）是学习甜点位。

## 四、安全须知

- 服务只监听本机 127.0.0.1，**不要**设置 `OLLAMA_HOST=0.0.0.0`（国家网安通报过该端口无鉴权暴露的风险）；
- 对话数据全程不出本机，处理敏感资料时可断网使用；
- 保持更新：以后升级直接找 ZCode 帮你操作（新版安装器仍默认 C 盘，需要重复迁移步骤）。

## 五、关闭服务与释放内存（必会三招）

用完想彻底关掉、释放内存，按顺序三步：

```bash
/bye                      # ① 在对话窗口敲：退出对话（关掉"客户端"）
ollama stop qwen3-1.7b    # ② 立刻把模型从内存卸载（不敲也行，闲置约5分钟后自动卸）
# ③ 到 ollama serve 那个窗口按 Ctrl+C（或直接关掉那个窗口）＝服务关闭
```

验证全关干净：`curl http://localhost:11434` 出现 **connection refused** 就对了。
保险起见（任务管理器里还看到 ollama 进程的话）：

```bash
taskkill //F //IM ollama.exe          # Git Bash 里用双斜杠
taskkill //F //IM "ollama app.exe"    # 托盘程序（如果开过）
```

> 模型从内存卸载后，硬盘文件不受任何影响，下次 `ollama run` 会重新加载（又会等十几秒，正常）。
> 内存居高不下的排查：`ollama ps` 看有什么在内存里；另外如果 VMware/VirtualBox 虚拟机开着，虚拟机分走的几个 GB 也是大头。

## 六、常见问题

| 现象 | 处理 |
|------|------|
| 双击 bat 闪退 | 右键"以管理员身份运行"一次；或把报错发给 ZCode |
| 回复很慢 | 正常，CPU 推理速度约每秒几~十几字；等首轮加载完会快些 |
| 提示 "could not connect to ollama" | 服务没启动，先跑 bat 或手动执行 `ollama serve` |
| 想彻底卸载 | 删掉 `~/Qwen/ollama\` 整个文件夹，再到"系统属性→环境变量"删除 OLLAMA_MODELS 和 PATH 里的 `~/Qwen/ollama\app` 条目 |
