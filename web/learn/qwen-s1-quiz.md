# 阶段 1 验收练习题（带答案）

> 配合 `experiments/阶段1-Python/实验手册.md`（五个热身实验）使用。**先亲手敲完五个实验再做这套题。**
> 定位说明：阶段 1 你早已达标（阶段 0 验收 E 组 + 阶段 2 实战验证），这份题是**补漏 checkpoint**——把五个实验里的知识点正式过一遍堂，顺手为阶段 2 的代码扫清最后的阅读障碍。
> 毕业标准：A 组全对 + C 组错 ≤ 1 + D 组动手题完成。

---

## A 组：概念简答（用自己的话，每题 2~3 句）

**A1.** 列表（list）和字典（dict）有什么区别？`messages` 为什么用"列表套字典"这个结构？

> **答案**：列表是"按顺序排的一串东西"（用下标 `[0]` 取），字典是"贴了标签的东西"（用键名 `["role"]` 取）。一轮对话 = 一条消息（字典：角色 role + 内容 content），整场对话 = 一串消息（列表）——所以 messages 是列表套字典。这也是阶段 2 你天天写的结构、微调教材（identity.json）的每一条的亲戚。

**A2.** `while True` + `break` 是怎么配合退出循环的？如果把 `break` 删了会怎样？

> **答案**：`while True` 是"永远重复"（条件永远成立）；`break` 是"从此处破门而出"。删了 break，循环永远不停——程序不会崩，但永远等不到"对话结束，再见"。你的 chat_0.5b.py 里 `if user_input.lower()=="exit": break` 就是门口的保安：听到 exit 就放人出去。

**A3.** json 文件是什么？为什么存对话存档要用它而不是 txt？

> **答案**：json 是"用固定格式写数字/字符串/列表/字典"的文本格式——人能读、程序也能直接还原成 Python 对象（`json.load` 一读回来就是原来的列表字典）。存 txt 的话读回来只是一整个字符串，还得自己写代码解析。Ollama 的 manifest、模型的 config.json、微调教材 identity.json——你未来要打交道的配置/数据文件基本都是 json。

**A4.** 函数是什么？实验 1.4 把"渲染"包成函数 `render()`，好处在哪？

> **答案**：函数是"给一段代码起个名字，以后喊名字就能用"。好处：① 同样的活不用抄两遍；② 一处修改全局生效；③ 名字本身就是说明（`render(messages)` 一眼看懂"渲染剧本"）。阶段 2 的 `tokenizer.apply_chat_template(...)` 就是别人写好的函数——你在调用它；实验 1.4 的 `render()` 是你自己的迷你版。

**A5.** try/except 是拦什么的？实验 1.5 里 `ValueError` 和 `ZeroDivisionError` 分别拦哪种事故？

> **答案**：拦"运行时出错"（异常），让程序接住错误继续活而不是当场崩掉。`ValueError`：该输数字时用户输了别的（`int("abc")`）；`ZeroDivisionError`：除以零（`100/0`）。工程价值：模型加载失败、文件找不到（FileNotFoundError）都能这样包住——报错不丢人，崩了不接住才丢人。

---

## B 组：判断/辨析（指出对错并说明理由）

**B1.** "`=` 和 `==` 是同一个东西的两种写法。"

> **答案**：错。`=` 是**赋值**（把右边的东西装进左边的盒子：`turns = 0`），`==` 是**比较**（问两边相不相等，答案是 True/False：`text.lower() == "exit"`）。写反了 `if x = 5:` 会直接报语法错——Python 不允许在判断里赋值。

**B2.** `messages.append({"role":"user","content":text})` 和 `messages = messages + [{"role":"user","content":text}]` 效果一样。

> **答案**：对，效果一样（都是往列表尾加一个字典）。但 append 是原地改（快、省内存），后者是造了个新列表再换名字（慢一点）。日常一律用 append——就像往剧本后面添一页，而不是重抄整本剧本。

**B3.** f-string `f"共 {len(messages)} 条消息"` 里的 `{len(messages)}` 是先算出数字再拼进字符串的。

> **答案**：对。f-string 的 `{}` 里可以放任何表达式，Python 先求值再转成文字拼进去。这是"让输出带变量"的标准姿势——没有它就得写 `"共 " + str(len(messages)) + " 条消息"`，又长又容易漏 str()。

**B4.** "Python 用花括号 `{}` 标记代码块，就像 C 和 Java。"

> **答案**：错，这是你亲手踩过的坑（实验时 while 后面写了花括号整段变灰）。**Python 用冒号 + 缩进**标记代码块：`while True:` 换行后缩进 4 格的就是循环体。花括号在 Python 里属于字典/集合的字面量写法，和代码块无关。

**B5.** `"苏苏" 和 "苏苏\n" 是同一个字符串。**

> **答案**：错。`\n` 是换行符——第二个字符串末尾多了一个看不见的换行。这就是为什么比较用户输入前常做 `.strip()`（掐头去尾去空白）：`"exit\n" != "exit"`，差一个换行符保安就不认账。

---

## C 组：读代码写结果（纸面执行，不跑代码先写答案）

**C1.**
```python
messages = []
messages.append({"role": "system", "content": "助手"})
messages.append({"role": "user", "content": "你好"})
print(len(messages))
print(messages[1]["role"])
```

> **答案**：输出 `2` 和 `user`。列表从 0 数起：`messages[1]` 是第二条（user 那条），`["role"]` 取出它的角色标签。

**C2.**
```python
count = 0
for word in ["我", "叫", "苏苏"]:
    count = count + 1
print(count)
```

> **答案**：输出 `3`。列表里有 3 个元素，循环体执行 3 次，count 从 0 加到 3。（"遍历列表数个数"——阶段 3 实验里数教材条数就是它。）

**C3.**
```python
m = {"role": "user", "content": "天气如何"}
m["content"] = m["content"] + "？"
print(m["content"])
```

> **答案**：输出 `天气如何？`。字典的值可以原地改写：取出旧值、拼上新串、塞回去。（messages 的"追加 assistant 回复"用的同款操作。）

**C4.**
```python
def add_turn(msgs, text):
    msgs.append({"role": "user", "content": text})
    return len(msgs)

history = []
print(add_turn(history, "在吗"))
print(add_turn(history, "嗯嗯"))
print(history[0]["content"])
```

> **答案**：输出 `1`、`2`、`在吗`。函数每次往同一个列表追加并返回新长度；列表是函数外面建的那个，函数里的改动外面看得见（列表按引用传递——剧本只有一本，谁往上添页都算数）。

---

## D 组：动手题（在 VS Code 里完成）

**D1. 改错题**：下面这段代码有 **2 处语法错误**，另有 **1 处缩进需要你判断**（它可能是对的也可能是错的——判断并说理）。先别跑，肉眼找，再改/判断，最后运行验证：

```python
messages = [{"role": "system", "content": "简洁助手"}]
while True
    text = input("你：")
    if text == "exit"
        break
    messages.append({"role" : "user", "content" : text})
print("共", len(messages), "条")
```

> **答案**：① `while True` 后缺冒号（`while True:`）；② `if text == "exit"` 后缺冒号——Python 的行尾冒号就像"下面这段缩进归我管"的开工哨；③ 缩进判断：`print("共"...)` 顶格写在循环**外**是对的（对话结束才打印总数）；如果缩进进循环，就变成每轮都打印——语法不错但逻辑错。另外 `{"role" : "user"}` 冒号两边的空格不是错（Python 不在乎空格）。**改完必须运行验证**——命令成功 ≠ 事情发生，代码界同理。

**D2. 补全题**：把实验 1.3 的存档升级成"带时间戳的存档"——存档前先往 messages 里加一条 system 消息记录当前时间（提示：`from datetime import datetime`，`datetime.now().strftime("%Y-%m-%d %H:%M")`），存完读回并打印这条时间。

> **答案**（参考实现）：
> ```python
> import json
> from datetime import datetime
>
> messages = [{"role": "user", "content": "你好"}]
> messages.insert(0, {"role": "system", "content":
>     "存档时间：" + datetime.now().strftime("%Y-%m-%d %H:%M")})
>
> with open("对话存档.json", "w", encoding="utf-8") as f:
>     json.dump(messages, f, ensure_ascii=False, indent=2)
> with open("对话存档.json", encoding="utf-8") as f:
>     print(json.load(f)[0]["content"])
> ```
> 要点：`insert(0, ...)` 把时间戳插到最前（system 的位置惯例）；f-string 或字符串拼接皆可。能自己写出来并跑通 = 阶段 1 实验线真正毕业。

---

## 批改与登记

- [ ] 五个实验亲手敲完（前置）
- [ ] A 组 5 + B 组 5 + C 组 4 + D 组 2 = 16 题，得分 ____ / 16
- [ ] **A 组全对 + C 组 ≤1 错 + D 组完成 = 通过**
- [ ] 通过后在《学习路线-从零到微调.md》打卡表登记：阶段 1 补漏验收完成
- [ ] 错题对照答案读懂，隔天口答一遍（老规矩两轮法）

> 做完这套题你会发现：阶段 2 的 chat_0.5b.py 里已经没有一行是你没拆过的零件了——这正是阶段 1 的全部意义。
