# 阶段 1 Python 热身实验手册

> 环境：VS Code + conda `llm` 环境。**全部亲手敲**（阶段 1 的铁律），每个 10~20 行。
> 目标：这些小练习全部是阶段 2 实验的"零件预演"——做完你会发現阶段 2 的代码没有一行陌生。

**🥕 第一次跑代码的三步（已会可跳过）**：
① 打开 VS Code → `Ctrl+N` 新建文件 → `Ctrl+S` 保存，文件名按各实验注释里的名字（如 `1_1_messages.py`），存到本目录（`~/Qwen/experiments\阶段1-Python\`）；
② 右下角点解释器 → 选 `llm` 那个 conda 环境（选对了，后面才找得到库）；
③ 运行：点右上角"运行 Python 文件"的三角形按钮（**不要用 Code Runner 的 Run Code**——它对 input() 会卡死）。快捷键 F5 也行。
**报错了怎么办**：先看报错信息的**最后一行**（那才是重点），对照常见错——`SyntaxError` 是你敲错标点/缩进；`NameError` 是变量名打错；`ModuleNotFoundError` 是解释器选错了环境。改完保存再跑，一个报错改三次很正常，所有人都这样。

---

## 实验 1.1 我的第一个 messages（列表 + 字典 + f-string）

```python
# 1_1_messages.py
role = "user"
content = "今天天气真好"

messages = []                                   # 空剧本
messages.append({"role": "system", "content": "你是一个简洁的助手"})
messages.append({"role": role, "content": content})
messages.append({"role": "assistant", "content": f"收到了你的话：{content}"})

for m in messages:                              # 逐条打印
    print(f"[{m['role']:9s}] {m['content']}")
print(f"共 {len(messages)} 条消息")
```

**应该看到**：三行带角色标签的输出 + 计数 3。
**思考**：为什么用 `m['role']` 方括号而不是 `m.role` 点号？（字典 vs 对象——Python 的字典用键取值）

---

## 实验 1.2 对话轮次计数器（while + break + 计数）

```python
# 1_2_counter.py
turns = 0
while True:
    text = input("说点什么（exit 退出）：")
    if text.lower() == "exit":
        break
    turns += 1
    print(f"这是第 {turns} 轮对话")
print(f"共聊了 {turns} 轮，再见！")
```

**应该看到**：每轮计数递增，exit 后打印总数。这就是 chat_0.5b.py 循环骨架的裸版。

---

## 实验 1.3 对话存档（json 读写）

```python
# 1_3_json.py
import json

messages = [
    {"role": "user", "content": "我叫苏苏"},
    {"role": "assistant", "content": "你好，苏苏！"},
]

with open("对话存档.json", "w", encoding="utf-8") as f:   # 存
    json.dump(messages, f, ensure_ascii=False, indent=2)

with open("对话存档.json", encoding="utf-8") as f:        # 读回
    loaded = json.load(f)

print(type(loaded), loaded[0]["content"])
```

**应该看到**：`<class 'list'> 我叫苏苏`，目录里多出可读的 json 文件。
**思考**：`ensure_ascii=False` 去掉会怎样？（中文变 \uXXXX 转义——你当年看 Ollama 配置时的困惑源头之一）

---

## 实验 1.4 第一个函数（封装"渲染"动作）

```python
# 1_4_function.py
def render(messages, last_is_user=True):
    """把 messages 拼成一段'伪 chat template'文本（提前预演 apply_chat_template）"""
    lines = []
    for m in messages:
        lines.append(f"<|{m['role']}|>{m['content']}")
    if last_is_user:
        lines.append("<|assistant|>")     # 给模型留"接话位"
    return "\n".join(lines)

msgs = [
    {"role": "system", "content": "简洁助手"},
    {"role": "user", "content": "你好"},
]
print(render(msgs))
```

**应该看到**：三行伪模板文本。**对照**：阶段 2 你调用的 `apply_chat_template(tokenize=False)` 干的就是这个事（只是用的是 Qwen 官方格式 `<|im_start|>`）。

---

## 实验 1.5 健壮输入（try/except）

```python
# 1_5_try.py
while True:
    try:
        n = int(input("输入一个数字（输入 0 退出）："))
        print(f"100 ÷ {n} = {100/n:.2f}")
        if n == 0:
            break
    except ZeroDivisionError:
        print("不能除以零！")
    except ValueError:
        print("那不是数字！")
```

**应该看到**：输错类型/除零都不崩，程序接住异常继续跑。
**思考**：阶段 2 的脚本如果模型加载失败会怎样？（直接崩——工程上就该用这招包住）

---

## 验收

五题全部亲手敲 + 跑通 + 能向别人解释 = 阶段 1 实验线毕业。它们就是 chat_0.5b.py 的拆件。
