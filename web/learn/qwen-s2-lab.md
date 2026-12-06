# 阶段 2 代码实验手册（加载模型）

> 本目录是阶段 2 的主实验室，历史实验全部保留在根上，破案档案独立成册。
> 新增实验 2.4 / 2.5 补齐"生成控制"知识点的练习（新建文件亲手敲）。

## 实验总账

| 实验 | 文件 | 知识点 | 状态 |
|---|---|---|---|
| 毕业题·多轮对话 | `chat_0.5b.py` | while 循环 + messages 维护 + 渲染/编码/生成/解码五件套 | ✅ 通关 |
| 对照实验 | `base_vs_instruct.py` | base vs Instruct（对齐的价值） | ✅ |
| 实验 2 | `lab2_temperature.py` | 采样三旋钮（do_sample/temperature/top_p） | ✅ |
| 实验 3 空转 | `lab3_rehearsal.py` | messages 如何一轮轮长大（假模型版） | ✅ |
| 趣味应用 | `xiaozhi_girlfriend.py` | system 人设 + 发散采样的综合应用 | ✅ |
| 破案档案 | `ContentLoaded破案档案\` | 排错方法论四连（假说→证伪→抓获→实锤） | ✅ 全案告破 |
| **实验 2.4** | `lab4_token上限.py`（新建） | max_new_tokens 与截断 | ⬜ |
| **实验 2.5** | `lab5_复现性.py`（新建） | 随机种子与可复现性 | ⬜ |

---

## 实验 2.4 max_new_tokens 与截断 ⬜

新建 `lab4_token上限.py`：

```python
import sys; sys.stdout.reconfigure(encoding="utf-8")
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_PATH = r"~/Qwen/models\Qwen2.5-0.5B-Instruct"
tok = AutoTokenizer.from_pretrained(MODEL_PATH)
model = AutoModelForCausalLM.from_pretrained(MODEL_PATH)

messages = [{"role": "user", "content": "详细介绍一下中国的四大发明"}]
text = tok.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
inputs = tok(text, return_tensors="pt")
print("输入消耗 token 数:", inputs["input_ids"].shape[1])

for budget in (20, 60, 200):
    out = model.generate(**inputs, max_new_tokens=budget, do_sample=False)
    reply = tok.decode(out[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
    print(f"\n【预算 {budget}】（{len(reply)} 字）{reply[:80]}...")
```

**应该看到**：预算 20 时话说到一半戛然而止（截断）；200 时完整讲完。
**思考**：截断的回复还消耗 token 吗？（消耗——`max_new_tokens` 是硬顶；这解释了 CLI 日志里 checkpoint 次数=步数×预算的关系）

---

## 实验 2.5 随机种子与可复现性 ⬜

新建 `lab5_复现性.py`：

```python
import sys; sys.stdout.reconfigure(encoding="utf-8")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_PATH = r"~/Qwen/models\Qwen2.5-0.5B-Instruct"
tok = AutoTokenizer.from_pretrained(MODEL_PATH)
model = AutoModelForCausalLM.from_pretrained(MODEL_PATH)

messages = [{"role": "user", "content": "给我讲一个关于月亮的小故事"}]
text = tok.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
inputs = tok(text, return_tensors="pt")

def gen():
    out = model.generate(**inputs, max_new_tokens=60, do_sample=True, temperature=0.9)
    return tok.decode(out[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)

print("【不设种子·第1次】", gen()[:50])
print("【不设种子·第2次】", gen()[:50])      # 大概率不同

torch.manual_seed(42)
a = gen()
torch.manual_seed(42)
b = gen()
print("\n【种子42·第1次】", a[:50])
print("【种子42·第2次】", b[:50])            # 一字不差！
print("\n两次相同吗？", a == b, "← 种子相同 = 抽签顺序完全相同")
```

**应该看到**：不设种子两次不同；固定 seed=42 后两次**一字不差**。
**思考**：为什么生产环境要能复现？（排查问题/论文可复现性——"随机"其实来自确定性的伪随机序列）
