# 跑大模型常用 Linux 命令指南（场景版）

> 配合《学习路线-从零到微调.md》阶段 0 使用。
> **用法**：打开 **Git Bash**（开始菜单搜 Git Bash），cd 到 `~/Qwen/`，把每条命令亲手敲一遍——本指南里的例子全部用你机器上真实存在的文件。
> 标记说明：【练】= Git Bash 里现在就能练；【服务器】= 主要在 Linux 服务器（AutoDL 租卡、魔搭算力）上用，先混个眼熟。

---

## 先回答：cd / ls / mkdir 是 Linux 命令吗？

**是**。它们出生在 Unix/Linux 世界，是 Linux 的"方言"。Windows 的"方言"里对应的是 `dir`、`cd`、`mkdir`（长得像但行为有差异，比如 Windows 用 `\` 分隔路径，Linux 用 `/`）。

你能在 Windows 上敲 `ls`，是因为你装的 **Git Bash** 这个软件在你机器上模拟了一个小型 Linux 环境（所以我之前给你的命令都是 Linux 写法）。

**为什么要学 Linux 命令**：AI/大模型的世界 90% 跑在 Linux 上——AutoDL 租的 4090 是 Ubuntu 系统、魔搭的免费算力是 Linux 容器、公司服务器也是 Linux。现在学的每一条命令，到时候原样能用。**这是投资，不是绕路。**

---

## 一、导航：永远知道自己在哪、周围有什么【练】

### `pwd` — 我现在在哪个文件夹？
print working directory。迷路时第一件事就是敲它。
```bash
$ pwd
/d/agent/Qwen        # 读作 ~/Qwen/，Linux 用 / 分隔路径
```

### `ls` — 这里有什么？
最常用的命令，没有之一。记住三个常用搭配：
```bash
ls                   # 列出名字
ls -lh               # 详细列表 + 人类可读的大小（看模型文件多大就靠它）
ls -la               # 连隐藏文件一起看（Linux 里 .开头 = 隐藏文件）
```
实测（你现在就能敲）：
```bash
ls -lh ~/Qwen/ollama/gguf
# 应看到 Qwen3-0.6B-Q8_0.gguf 约 610M、Qwen3-1.7B-Q8_0.gguf 约 1.8G
```

### `cd` — 去某个文件夹
```bash
cd ~/Qwen/     # 去指定文件夹
cd ..                # 回上一层
cd ~                 # 回用户主目录（Linux 世界的"家"）
cd -                 # 回上一次待的文件夹（来回跳时神器）
```
小技巧：**敲文件名前几个字母按 Tab 键自动补全**，按 ↑ 键调出上一条命令。这两个键能省 90% 的打字。

---

## 二、文件操作：管理你的模型文件【练】

### `mkdir` — 新建文件夹
```bash
mkdir -p ~/Qwen/experiments/day1
# -p = 连同不存在的父目录一起建，跑实验前建目录就用它
```

### `cp` — 复制
```bash
cp Modelfile-qwen3-0.6b Modelfile-backup        # 复制文件
cp -r gguf gguf-backup                          # -r = 连文件夹一起复制
```

### `mv` — 移动 / 重命名（同一个命令）
```bash
mv 旧名字.gguf 新名字.gguf     # 重命名
mv 文件 ~/Qwen/ollama/gguf/   # 移动到别处
```

### `rm` — 删除 ⚠️ 全 Linux 最危险的命令
```bash
rm 文件名                # 删单个文件
rm -rf 目录名            # 连目录带内容全删
```
⚠️ **没有回收站，删了就是没了**。两个保命规则：
1. 敲 `rm -rf` 前先敲一遍 `ls 目录名`，确认里面确实是要删的东西；
2. 永远不要敲 `rm -rf /` 或路径以 `/` 开头的东西（那是整个系统）。

### `du -sh` — 这个文件夹占多大？
跑模型前后的常客：
```bash
du -sh ~/Qwen/ollama/models
# 实测约 2.4G（两个模型文件的总和）
```

### `df -h` — 磁盘还剩多少空间？
下载 4GB 模型前先看一眼，别下到一半爆盘：
```bash
df -h        # Git Bash 里会列出 C: D: 各盘的使用量和剩余量
```

### `find` — 文件丢了全盘找
```bash
find ~/Qwen/ -name "*.gguf"        # 找出 Qwen 文件夹下所有 gguf 文件
find ~ -name "server.log" 2>/dev/null    # 2>/dev/null = 不显示"没权限"的报错行
```

---

## 三、看文件内容：看配置、看日志、数数据【练】

### `cat` — 整个文件打印到屏幕
适合小文件（配置、Modelfile）：
```bash
cat ~/Qwen/ollama/gguf/Modelfile-qwen3-0.6b
# 你会看到 FROM、SYSTEM、PARAMETER 那几行
```

### `head` / `tail` — 只看开头 / 结尾
大文件（几千行的日志）千万别 cat，会刷屏：
```bash
head -20 文件名        # 看前 20 行
tail -50 文件名        # 看后 50 行（报错一般都在末尾）
```
⭐ **`tail -f` 是跑服务/训练的必备技能**：实时滚动显示文件新增内容，日志写一行它显示一行，Ctrl+C 退出：
```bash
tail -f C:\Users\<用户名>/AppData/Local/Ollama/server.log
# 开着这个，再另开窗口跑 ollama run，你能实时看到服务在干嘛
```

### `grep` — 在文件里"搜索"（超高频）
```bash
grep -i error 文件名          # 找出含 error 的行（-i = 不分大小写）
grep -n "temperature" Modelfile-qwen3-0.6b    # -n 顺便显示行号
```
看日志找报错基本都是它：`grep -i error server.log`

### `wc -l` — 数行数
微调准备数据集时天天用（一行一条训练样本，数行数=数样本量）：
```bash
wc -l dataset.jsonl           # 输出 1234 dataset.jsonl = 有 1234 条数据
```

### `less` — 分页慢慢看大文件
```bash
less 大文件.log      # 上下键滚动，q 键退出，/关键词 回车可搜索
```

---

## 四、下载与网络【练】

### `curl` — 命令行下载器 / 网络测试器（学习路线第 1、5 章的主角）
```bash
# 下载（-L 跟随跳转，-o 存成指定名字）
curl -L -o model.gguf "https://modelscope.cn/models/Qwen/Qwen3-0.6B-GGUF/resolve/master/Qwen3-0.6B-Q8_0.gguf"
# 断点续传（下载中断后，原命令加 -C - 重跑）
curl -L -C - -o model.gguf "同一个网址"
# 测服务活没活（跑模型第一个排查动作）
curl http://localhost:11434        # 返回 "Ollama is running" 就是活的
```

### `wget` — 另一个下载器（Linux 服务器上常见）
```bash
wget "网址"                 # 直接下到当前目录，用法更傻瓜
wget -c "网址"              # -c = 断点续传（等价于 curl 的 -C -）
```

### `ping` — 测网络通不通
```bash
ping modelscope.cn          # 有回应=网络通；练一次就知道输出长啥样
```

---

## 五、进程与资源：看谁在跑、吃了多少【练+服务器】

### `ps` — 列出正在运行的程序（进程）
```bash
ps aux | grep ollama        # 找出所有名字带 ollama 的进程
# Git Bash 里若看不全 Windows 进程，用：ps -W | grep -i ollama
```

### `kill` / `taskkill` — 结束进程（服务卡死时的急救）
```bash
kill 进程号                  # 温和地请求退出
kill -9 进程号               # 强杀（-9 = 不许它说遗言）
taskkill //F //IM ollama.exe # Git Bash 里杀 Windows 程序用这个（注意双斜杠）
```

### 【服务器】`top` / `htop` — 实时看 CPU/内存被谁占着
Linux 服务器的"任务管理器"。top 自带，htop 更好看（需安装）。
按 `q` 退出。**训练模型时开一个常驻**，内存爆没爆一眼可见。
（Git Bash 没有 top，Windows 上对应任务管理器的"性能"页。）

### 【服务器】`free -h` — 内存还剩多少
```
              total   used   free
Mem:           30Gi   5Gi    25Gi     # free 列比模型文件大，才敢加载这个模型
```

### `nvidia-smi` — 看显卡状态（GPU 时代的"体温计"）【你现在就能练】
```bash
nvidia-smi
```
你机器上就能跑（有 MX450）。重点看三列：
- `Memory-Usage`：显存占了多少（2GB 的小卡，跑 4B 模型立刻见顶）；
- `GPU-Util`：利用率（跑模型时应该飙升）；
- 下方的进程表：谁在用显卡。
**AutoDL 租卡训练时，这条命令你每天要敲几十遍。**

---

## 六、Linux 特有：权限与编辑【服务器场景先了解】

### `chmod +x` — 给脚本"执行许可证"
Linux 里从网上下载的 `.sh` 脚本默认不允许直接跑，会报 `Permission denied`，解法：
```bash
chmod +x install.sh    # +x = 加上可执行权限
./install.sh           # 然后才能跑
```

### `sudo` — 以管理员身份执行
```bash
sudo apt install htop   # 装软件通常需要管理员权限，会让你输密码
```
⚠️ sudo + rm 是双倍危险组合，想清楚再回车。

### `nano` — 最友好的终端文本编辑器（服务器上改配置用）
```bash
nano Modelfile    # 打开；改完 Ctrl+O 回车保存，Ctrl+X 退出
```
（Git Bash 自带的是 vim——那个劝退神器，新手阶段在 Windows 上改文件用记事本/VS Code 即可。）

---

## 七、组合技：管道和重定向（效率倍增器）【练】

### `|` 管道：把前一个命令的输出"接到"后一个命令
```bash
ls -lh ~/Qwen/ollama/gguf | grep gguf    # 列出文件，只要含 gguf 的行
ps -W | grep -i ollama | wc -l                  # 数一数有几个 ollama 进程
```

### `>` 和 `>>` 重定向：把输出存进文件
```bash
ollama list > 我的模型清单.txt        # > 覆盖写入
date >> 日志.txt                     # >> 追加到末尾（不覆盖）
```

### `Ctrl + C` — 中断当前命令（卡住了就按它）
万能急救键。跑着的下载、开着的 tail -f、失控的程序，都靠它停。

---

## 附：Linux 命令 ↔ Windows 原生 对照表

| Linux（Git Bash 里用） | Windows CMD/PowerShell | 说明 |
|---|---|---|
| `ls` | `dir` | 列目录 |
| `pwd` | `cd`（不带参数） | 显示当前位置 |
| `cp` | `copy` | 复制 |
| `mv` | `move` / `ren` | 移动/重命名 |
| `rm` | `del` / `rd` | 删除 |
| `cat` | `type` | 显示文件内容 |
| `find` | `where` / `dir /s` | 查找文件 |
| `curl`（Git Bash） | `curl.exe` | PowerShell 里必须带 .exe！ |
| `top` | 任务管理器 | 看资源占用 |

---

## 十分钟练习（全部用你机器上的真实文件）

```bash
cd ~/Qwen/                       # 1. 进入工作区
pwd && ls -lh                          # 2. 我在哪 + 有什么（&& = 前一条成功才执行下一条）
du -sh ollama/models                   # 3. 模型占了多大（应约 2.4G）
df -h                                  # 4. 磁盘还剩多少
ls -lh ollama/gguf | grep gguf         # 5. 管道组合：只看 gguf 文件
cat ollama/gguf/Modelfile-qwen3-0.6b   # 6. 看看"小Q"的人设是怎么写的
nvidia-smi                             # 7. 看你的显卡（Windows 也能跑这条）
mkdir -p experiments/day1              # 8. 建你自己的实验目录
ollama list > experiments/day1/模型清单.txt   # 9. 重定向：把清单存成文件
cat experiments/day1/模型清单.txt      # 10. 验证刚才存的内容
```

全敲完没报错，阶段 0 的命令行部分就算通关了。
