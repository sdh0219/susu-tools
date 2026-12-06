# 阶段 4 补篇：Export 合并导出实操——把便签誊进原著

> **时机**：v2 验收通过（听到"苏苏"报名）之后做。**小白定位**：你现在手里的成果是"原著(1GB) + 便签(0.4MB)"两件套，用的时候必须两件一起拿；Export 把便签誊进原著，得到一个**天生认识苏苏的独立完整模型**——一份文件走天下。
> **概念对照**：Q39 的 merge；答辩 A1 的"誊进原著"。合并后的模型**不再需要挂 adapter**。

---

## 路线 A：WebUI 点按钮（5 分钟）

1. Colab 恢复现场五格（实战手册附 1）→ 打开 WebUI（proxyPort 链接）；
2. 顶部 Model path 填 `/content/Qwen2.5-0.5B-Instruct`（原著）→ **按 Enter**；
3. **Checkpoint path 下拉选 `saves/identity-v2`**（便签——就是验收时那个）；
4. 切 **Export** 页签，填：

| 配置项 | 填什么 | 说明 |
|---|---|---|
| Export method | merged（合并） | 16-bit 完整合并；要量化版选下面的 |
| Export directory | `/content/susu-merged` | 导出目标（别选 saves/ 里面） |
| Max shard size | 5GB | 0.5B 一个文件就装下，默认即可 |
| （可选）Export quantization | q4 / q8 | 想直接要个量化版时选；先不选 |

5. 点 **Export** → 等进度条 → 完成后 `!ls -lh /content/susu-merged` 应看到 `model.safetensors`（约 1GB，和原著同量级——**便签小，但誊进原著后文件就是完整模型的大小**）、`config.json`、`tokenizer.json` 全家桶。

**验收合并版**（不挂 adapter 参数——考验"誊写"是否成功）：

```python
%cd /content/LLaMA-Factory
!llamafactory-cli chat --model_name_or_path /content/susu-merged --template qwen
```

问"你是谁"——仍然答"苏苏"= 合并成功（这次没有任何便签可挂，本领全在模型自己身体里）。

## 路线 B：纯命令行（等效，供喜欢 CLI 的你）

```python
!llamafactory-cli export --model_name_or_path /content/Qwen2.5-0.5B-Instruct \
  --adapter_name_or_path saves/identity-v2 \
  --template qwen \
  --export_dir /content/susu-merged
```

（就是 WebUI 那张表背后的命令——Preview command 按钮能看到同款。）

## 存档（老纪律）

```python
from google.colab import drive
drive.mount('/content/drive')
!mkdir -p "/content/drive/MyDrive/Qwen-lab"
!zip -r /content/susu-merged.zip /content/susu-merged
!cp /content/susu-merged.zip "/content/drive/MyDrive/Qwen-lab/"
```

合并版 1GB——网盘放得下（15G 额度），本地想留也可以下载。**建议三件套都存**：adapter（原始训练档案）+ merged zip（即用版）+ 记录。

## 常见坑

| 症状 | 原因与解法 |
|---|---|
| Export 页没有 checkpoint 可选 | 顶部 Checkpoint path 没选/没按 Enter（老朋友 Gradio 提交玄学） |
| 导出后回答还是"通义千问" | 验收命令带了 `--adapter_name_or_path`——合并版不需要也不应该挂；或者导出时 checkpoint 选错 |
| 显存不够 | 0.5B 合并在 T4 上毫无压力；将来合并大模型才需要留心 |
| 导出目录写进 saves/ 里 | 层级混乱，Export 目标用独立目录（susu-merged） |

> **下一步钩子**：合并版在手，就可以走《进阶1-把苏苏装进Ollama.md》——转 GGUF、写 Modelfile、`ollama run susu`，用自己的播放器放自己训的歌。
