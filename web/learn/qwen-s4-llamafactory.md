# 阶段 4 实战：用 LLaMA-Factory 亲手微调你的第一个模型

> 目标：把 Qwen2.5-0.5B-Instruct 训练成一个"有新身份"的模型——问它"你是谁"，它回答你给它设定的名字和性格。
> 任务名：**identity 微调**（教模型认识自己）——数据自带、效果直观、流程完整，是全世界新手的第一堂微调课。
> 本阶段将把阶段 3 的所有概念**变成你点过的按钮**。
> **全程网页操作**：命令敲在 Colab 单元格里，文件在左侧文件树里，WebUI 是一个网页页签——本地终端、VS Code、conda 一概不用开，一个浏览器走完全程。

---

## 第 0 步：路线选择（先做一个决定）

| 路线 | 费用 | 说明 |
|------|------|------|
| **A. Google Colab（主推）** | **免费** | 免费 T4 16G 显存，机房直连 GitHub/HF 满速，界面清爽就是一个笔记本；断线清盘问题**挂 Google Drive 解决**（第 7 步方案一）；英文界面、需要魔法上网 |
| B. 魔搭免费 GPU 实例（备选） | 免费 | 中文界面，`/mnt/workspace` 数据盘关机不丢；代价：每日免费时长限制、实例可能排队、JupyterLab 界面功能杂 |
| C. AutoDL 租 4090 | 约 5~10 元 | 体验最完整、无忧排队；想省事随时切这条 |
| D. 本机 CPU 硬跑 0.5B | 免费 | 最后手段：量化库 Windows 坑多、纯 CPU 极慢 |

**选 A 的理由**：identity 微调全程只要 10~20 分钟 GPU，T4 完全够；训练产物（LoRA 便签）才几十 MB，训练完立刻下载到本地即可，"断线丢数据"这个代价几乎为零。Colab 上 GitHub 和 HuggingFace 都是机房直连满速，装环境比魔搭还快。（以下按路线 A 展开，魔搭流程压在文末备选区。）

---

## 第 1 步：打开 Colab 并连上 GPU（5 分钟）

1. 浏览器（挂好代理）打开 [colab.research.google.com](https://colab.research.google.com) → **新建笔记本**；
2. 顶部菜单「**代码执行程序**」→「**更改运行时类型**」→ 硬件加速器选 **T4 GPU** → 保存；
3. 点右上角「**连接**」，等它变绿打勾。

> 硬件列表里 TPU（v5e-1 等）可能也能选——**别碰**：TPU 是谷歌自研芯片，走 XLA 生态；而 transformers、LLaMA-Factory、量化库这一整套 PyTorch 工具链都是 CUDA（N 卡）生态的，选 TPU 训练直接跑不起来。免费版真正可选的就是 CPU 和 T4 GPU，我们只要 T4。H100/A100/L4 那些灰色选项是付费专属，同样无视。

4. 验证 GPU 连上了没有——在第一个单元格里敲入并运行（Shift+Enter）：

```python
!nvidia-smi
```

应该看到一张 **Tesla T4，显存 15360MiB (15G)** 的表格。看到它 = 你已经在一台免费 GPU 机器上了。

> Colab 命令规则：**shell 命令前加 `!`**（如 `!git clone`）；**切换目录必须用 `%cd`**——这是 Colab 第一大坑，下面细说。

---

## 第 2 步：安装 LLaMA-Factory（5~10 分钟）

在**新的单元格**里整段敲入：

```python
%cd /content
!git clone https://github.com/hiyouga/LLaMA-Factory.git
%cd LLaMA-Factory
!pip install -e ".[torch,metrics]"
```

Colab 机房在国外，git clone 和 pip 都是满速，不需要清华源和 Gitee 镜像。

- 装的过程中如果弹窗提示 **"You must restart the runtime"（需要重启运行时）→ 点重启即可**，装好的库还在；重启后从 `%cd LLaMA-Factory` 那行继续跑后面的单元格；
- 验证（新单元格）：

```python
!llamafactory-cli version
```

有版本号输出 = 成功。

---

## 第 3 步：下载模型（2 分钟，HF 机房直连满速）

```python
!hf download Qwen/Qwen2.5-0.5B-Instruct --local-dir /content/Qwen2.5-0.5B-Instruct
```

- 这就是阶段 2 里 `modelscope download` 的 HuggingFace 版——同一个模型，换了个货架；
- 注意命令名是 **`hf`**（HuggingFace 工具 2.x 把旧名 `huggingface-cli` 废弃了，看到 "`huggingface-cli` is deprecated" 的黄字警告就是它搬家了，照新名字用）；
- `/content/` 是 Colab 机器的本地盘——**断线即清空**，所以它只放"用完就能再下"的东西（模型 1GB，重下 2 分钟），不放你的训练成果。

---

## 第 4 步：改 identity 数据集（5 分钟）

```python
!sed -i 's/{{{name}}}/苏苏/g; s/{{name}}/苏苏/g; s/{苏苏}/苏苏/g; s/{{{author}}}/苏苏/g; s/{{author}}/苏苏/g; s/{苏苏}/苏苏/g' /content/LLaMA-Factory/data/identity.json
```

`sed` 一行完成全局替换（`{{name}}`→苏苏，`{{author}}`→苏苏）。**注意占位符是 `{{name}}`/`{{author}}`**（新版 LF 的写法；老教程里写的 `{{1}}`/`{{2}}` 已经不存在，替换了也是空跑——sed 找不到目标不报错，所以必须验证）。验证别只靠 Ctrl+F，直接跑：

```python
!grep -m 3 "苏苏" /content/LLaMA-Factory/data/identity.json
```

能看到"我是苏苏，由苏苏开发……"的行 = 教材就绪。identity.json 前半是英文问答、后半是中文问答，都吃这一次替换。

> identity 数据集已在 `data/dataset_info.json` 注册过，无需额外注册。

---

## 第 5 步：启动 WebUI 并训练（10~20 分钟）

**先切到 LLaMA-Factory 目录再启动**（不在目录里启动，WebUI 的数据集下拉会是空的）：

```python
%cd /content/LLaMA-Factory
!llamafactory-cli webui --port 7860 > webui.log 2>&1 &
```

`&` 表示丢到后台跑。**等半分钟**，然后新单元格生成访问链接：

```python
import time; time.sleep(10)
from google.colab.output import eval_js
print(eval_js("google.colab.kernel.proxyPort(7860)"))
```

会打印一个 `https://...colab...` 链接，**点击它**就打开了 LLaMA-Factory 界面（Colab 没有现成的端口入口，这行代码把 7860 端口代理成公网链接——记下这个套路）。

WebUI 配置（⚠ v2 处方版——v1 的 3 epoch 已判定"学太浅"，实验记录见附 1）：

| 配置项 | 填什么 | 对应概念 |
|--------|--------|------------------|
| 模型路径 | `/content/Qwen2.5-0.5B-Instruct` | 离线加载 |
| 微调方法 | lora | 便签微调 |
| 训练阶段 | sft | 监督微调 |
| 数据集 | identity | 你的数据 |
| 学习率 / 轮数 / 批大小 | 5e-5 / **10.0** / 8 | v2 处方：多读几遍课文（梯度累积填 2） |
| 输出目录 | saves/**identity-v2** | 训练档案名（v1 病历保留在档，不覆盖） |

点开始 → 盯着 loss 从 ~2~3 往下降。0.5B + T4 + 3 轮，10~20 分钟内跑完。

---

## 第 6 步：验收（5 分钟）

**Chat** 页签 → Checkpoint path 选 `saves/identity-v2` → 加载 → 问"你是谁？/你叫什么？/谁训练的你？"

**验收标准**：回答出现"苏苏"和"苏苏" = 🎉 微调成功。顺手看一眼 `saves/identity-v2` 目录大小（0.5B 级便签实算约 0.37~0.5MB，"几十 MB"是 7B 级量级——本地实验 `阶段4-微调/03_LoRA便签估算.py` 教你算这笔账）。

---

## 第 7 步：存档！然后断开运行时（5 分钟，Colab 版"关机纪律"）

免费版 Colab **断线后 `/content` 全部清空**，训练成果必须搬走。两条路任选（都要也行）：

**方案一：存进 Google Drive（官方原生支持，正是你想到的那个搭配）**

```python
from google.colab import drive
drive.mount('/content/drive')    # 弹出谷歌授权 → 选账号 → 允许
!mkdir -p "/content/drive/MyDrive/Qwen-lab"
!cp -r /content/LLaMA-Factory/saves/identity-v2 "/content/drive/MyDrive/Qwen-lab/"
```

授权成功后你的网盘就挂在 `/content/drive/MyDrive/` 下，`cp` 把小便签（0.5B 级不到 1MB）拷进去——去 [drive.google.com](https://drive.google.com) 亲眼确认 `Qwen-lab/identity-v2` 出现 = 云端已保。Drive 免费 15G，放它绰绰有余。

**方案二：zip 下载到本地**

```python
!zip -r /content/identity-v2.zip /content/LLaMA-Factory/saves/identity-v2
```

→ 左侧文件树找到 `identity-v2.zip` → 右键**下载**。

存完立刻：菜单栏 **代码执行程序 → 断开连接并删除运行时**（释放 GPU，别占着配额——这就是 Colab 版"关机纪律"）。

> 进阶玩法：训练时直接把 WebUI 输出目录填成 `/content/drive/MyDrive/Qwen-lab/saves/identity-v2`，checkpoint 边训边写网盘，断线也不丢——代价是 Chat 页选 checkpoint 时要手动指到网盘路径，所以默认不这么写。

> 下次想继续玩这个模型（Chat/Export 合并）：重跑第 1~5 步单元格（10 分钟恢复现场），然后 Drive 路线用 `!cp -r "/content/drive/MyDrive/Qwen-lab/identity-v2" /content/LLaMA-Factory/saves/` 拷回来，zip 路线的解压回 `/content/LLaMA-Factory/saves/identity-v2` 即可。

---

## 常见坑排查（Colab 版）

| 症状 | 原因与解法 |
|------|-----------|
| `!cd LLaMA-Factory` 后找不到文件 | **`!cd` 在子 shell 里执行、不保留**——Colab 里切目录必须用 `%cd` |
| pip 装完弹"重启运行时" | 正常现象，点重启；重启后库已装好，从 `%cd` 那行继续 |
| proxyPort 链接打不开 | webui 还没起来，等 30 秒刷新；或 `!cat /content/LLaMA-Factory/webui.log` 看报错 |
| 数据集下拉为空 | webui 启动时不在 LLaMA-Factory 目录（第 5 步第一行 `%cd` 漏了） |
| Chat 回答还是原版 | Chat 页没选 `saves/identity-v2` 就加载了 |
| 断线后全没了 | 免费版特性；**重连后重跑第 1~5 步单元格即可**（10 分钟恢复现场），所以命令要老老实实留在单元格里 |
| 连不上 GPU/提示配额用尽 | 免费 GPU 有配额波动，换时段再试；急用切魔搭（B）或 AutoDL（C） |
| drive.mount 授权窗口没弹/挂载失败 | 弹窗被浏览器拦截（看地址栏右侧）；或新会话忘了重新挂载——**每次重连都要重跑 mount 那个格子** |

---

## 阶段 4 验收清单

- [ ] Colab 连上 T4 GPU（nvidia-smi 看到 T4）
- [ ] LLaMA-Factory 装好（llamafactory-cli version 有输出）
- [ ] identity.json 替换成你的名字（`grep` 搜"苏苏"确认过，见第 4 步）
- [ ] 训练完成，loss 下降
- [ ] Chat 验收：模型自报"苏苏"和"苏苏"
- [ ] 训练成果已存档（Drive 的 `Qwen-lab/identity-v2` 或本地 identity-v2.zip）
- [ ] 断开并删除运行时（配额纪律）
- [ ] 记录：saves/identity-v2 多大？（LoRA 便签实证——0.5B 级约 0.37~0.5MB，对照 Q37 与实验 4.3）

全部打勾 = **阶段 4 毕业——你已从"调用模型的人"变成"训练过模型的人"，且一分钱没花**。

---

## 附 1：断线恢复速查（免费版断线/删运行时后，按序重跑五格，约 15 分钟恢复现场）

1. `!nvidia-smi` ——连不上先：代码执行程序 → 更改运行时类型 → T4 GPU；
2. 装 LF：`%cd /content` + `!git clone ...` + `%cd LLaMA-Factory` + `!pip install -e ".[torch,metrics]"`；
3. 下模型：`!hf download Qwen/Qwen2.5-0.5B-Instruct --local_dir /content/Qwen2.5-0.5B-Instruct`；
4. 改教材（一条龙含花括号清理）+ 验证：

```python
!sed -i 's/{{{name}}}/苏苏/g; s/{{name}}/苏苏/g; s/{苏苏}/苏苏/g; s/{{{author}}}/苏苏/g; s/{{author}}/苏苏/g; s/{苏苏}/苏苏/g' /content/LLaMA-Factory/data/identity.json
!grep -m 3 "苏苏" /content/LLaMA-Factory/data/identity.json
```

5. 重启 WebUI：`%cd /content/LLaMA-Factory` + `!llamafactory-cli webui --port 7860 > webui.log 2>&1 &` + proxyPort 格子拿链接。

> 训练产物（saves/）断线即蒸发——所以每次实验的真正档案 = notebook 里的命令 + 验收截图 + 存进 Drive 的 zip。
> 实验记录：v1（Epochs 3，loss 2.9→2.1）训练成功但学得浅，CLI 验收仍自报"通义千问"——便签挂载成功 ≠ 学到位；处方 v2：Epochs 10。

## 附 2：备选路线 B——魔搭免费 GPU 实例（要点版）

排队/配额受阻时切这条。流程与 Colab 同构，差异点：

1. [modelscope.cn](https://modelscope.cn) → 我的 NoteBook → 新建 GPU 实例（A10/V100 均可）→ ModelScope 官方镜像 → 进 JupyterLab 开**终端**；
2. 装 LF：`git clone https://github.com/hiyouga/LLaMA-Factory.git`（超时换 `https://gitee.com/mirrors/LLaMA-Factory.git`）→ `pip install -e ".[torch,metrics]" -i https://pypi.tuna.tsinghua.edu.cn/simple`；
3. 下模型：`modelscope download --model Qwen/Qwen2.5-0.5B-Instruct --local_dir /mnt/workspace/Qwen2.5-0.5B-Instruct`（`/mnt/workspace` 关机不丢，这是它比 Colab 舒服的地方）；
4. 改 identity.json（占位符 `{{name}}`/`{{author}}`）、WebUI 配置、Chat 验收——全部同上文第 4~6 步，只是路径换成 `/mnt/workspace/`、模型路径对应改；
5. WebUI 打开方式：JupyterLab 实例页面有端口/服务入口，代理 7860 端口；
6. **用完必须关机**：免费时长不关机持续扣——魔搭版"关机纪律"。
