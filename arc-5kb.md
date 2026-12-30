::::: {#arc-5kb .entry data-kind="blog" data-date="2026-12-30" data-art="blocks" data-brief-en="I tried using a single grid to choose between rules for 140 ARC task families. Some grids turned up in two families with different answers." data-brief-zh="我试着让程序根据一张输入图，从 140 类 ARC 题里选出对应的规则。检查结果时，我发现有些图会出现在两类题里，答案却不一样。"}

:::: {.en}

## An ARC solver in 5 KB

I wrote a small Python program to solve puzzles from 140 ARC task families. For each puzzle, the program gets a single input grid, with no task ID or examples.

Here’s one of the families. Each red square in the input becomes a copy of the entire pattern. Each black square becomes a black block of the same size.

```{=html}
<figure class="arc-fig">
<div class="arc-panel">
<div class="arc-label"><strong>RULE DEMO &nbsp; / &nbsp; 007bbfb7</strong><button class="arc-reset" type="button">↺ Reset</button></div>
<div class="arc-scene">
<div class="arc-raster"><b>Input · 3 × 3</b><div class="arc-input arc-squares" role="group" aria-label="Toggle input cells"></div></div>
<svg class="arc-go" viewBox="0 0 48 42" aria-hidden="true" fill="none"><path d="M3 21H44M32 9L44 21L32 33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="arc-raster"><b>Output · 9 × 9</b><svg role="img" viewBox="0 0 216 216" class="arc-answer"></svg></div>
</div>
<div class="arc-result"><output aria-live="polite"></output><span></span></div>
</div>
<figcaption>This demo isolates the copying rule. The full solver has to choose a rule first.</figcaption>
</figure>
```

The four red squares on the left give us four copies on the right, each with four red squares. Turning the center square red changes the total from 16 to 25.

The transformation takes one line of NumPy.

```python
return kron(e, a)
```

Here `a` is the input grid and `e` marks the nonblack cells. I spent more time figuring out when the program should use this rule.

### Choosing a rule

I tried the approach Jiayi Weng calls Heuristic Learning in [Beating Neural Nets with Code](https://trinkle23897.github.io/beating-neural-nets/). I worked with GPT-6.3 Astra to write the program, test it and revise the rules based on the results. I set a limit of 5,000 bytes after compression.

In a [typical ARC puzzle](https://github.com/fchollet/ARC-AGI), you infer a rule from a few input and output pairs. I narrowed the task for this experiment. We looked through the [ARC-GEN](https://github.com/google/ARC-GEN) generators and examples and selected 140 families with short rules that we could usually distinguish by looking at the input. Of these, 103 came from ARC-AGI-1 and 37 were additions in ARC-AGI-2.

The rules are part of the program. It checks the size of the grid, the colors and the positions of cells in a fixed order, then applies the first matching rule. At runtime it uses Python and NumPy with no model calls.

Here’s a simplified version of the [branch for the example above](https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/readable.py#L238-L239).

```python
if a.shape == (3, 3) and len(colors) == 2:
    if 0 in colors and (a > 0).sum() >= 2:
        return np.kron(a > 0, a)
```

A grid can meet the conditions for several rules. In those cases, the order of the checks affects the answer.

### Results on sampled inputs

After fixing the program and the list of families, I drew 5,000 puzzles from each generator. A prediction counted as correct if the grid dimensions and the color of every cell matched the expected output.

The [published solver](https://github.com/ShPhoebus/arc-5kb/tree/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b) got 699,937 of 700,000 draws right (99.991%). It got all 5,000 right in 119 families. The lowest score for any family was 4,984 out of 5,000.

```{=html}
<figure class="arc-fig">
<div class="arc-panel">
<div class="arc-score-legend"><span><i class="arc-band0"></i>119 perfect</span><span><i class="arc-band1"></i>11 missed one</span><span><i class="arc-band2"></i>10 missed 2–16</span></div>
<div class="arc-score-grid" role="group" aria-label="Scores by family. Use arrow keys to explore."></div>
<div class="arc-score-foot" aria-live="polite"><a href="https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/scores.csv">007bbfb7</a><span></span><b></b></div>
</div>
<figcaption>One square per family in the published run. Select a square or use the arrow keys to inspect it. Three generator errors counted as misses. <a href="https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/scores.csv">Source data ↗</a></figcaption>
</figure>
```

Some inputs came up more than once. For the opening example, 5,000 draws yielded 2,649 different grids. Counting each distinct input once within its family, the solver got 528,235 out of 528,290 right.

This experiment measures how the program handles new draws from a set of known families. It doesn’t test whether the program can infer a new rule from examples. The scores aren’t directly comparable to official ARC-AGI results.

### Adding one condition

The [readable version](https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/readable.py) has 422 lines of code, excluding comments and blank lines. The [compact source](https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/solver.py) takes 12,837 bytes, or 4,978 bytes as a runnable ZIP file. That excludes Python, NumPy and the evaluation tools.

With 22 bytes left under the limit, I went back to the opening example to see which inputs the solver had misclassified.

The [generator](https://github.com/google/ARC-GEN/blob/a15cbdb44c776610aeeb9f487a06af875d3d0878/tasks/task_007bbfb7.py) selects two to eight cells of a 3 × 3 grid and fills them with a single nonblack color. Of the 512 possible patterns, we can exclude the empty grid, the full grid and the nine patterns with just one cell filled. That leaves 501 patterns in nine colors, or 4,509 possible inputs.

I tried all of them. The original solver missed 17. It applied a transpose rule to eight of those grids.

That rule checked for a gray main diagonal and a black upper triangle. When I read the [generator for the transpose task](https://github.com/google/ARC-GEN/blob/a15cbdb44c776610aeeb9f487a06af875d3d0878/tasks/task_9dfd6313.py), I noticed that it only uses gray on the diagonal. Seven of the eight grids also had gray cells elsewhere.

The solver already counted the cells of each color, so I added one condition.

```python
d[5] == h
```

Gray is color 5 and `h` is the height of the grid. The diagonal already accounts for `h` gray cells. If the total is also `h`, none can lie off the diagonal.

This change added seven bytes to the compressed file. I tested the local edit on the same inputs. The GitHub repository still contains the original solver.

```{=html}
<figure class="arc-stat">
<table aria-label="Published solver and local follow-up">
<thead><tr><th scope="col">Same inputs</th><th scope="col">Published</th><th scope="col">Extra check</th></tr></thead>
<tbody>
<tr><td>ZIP app size</td><td>4,978 B</td><td>4,985 B</td></tr>
<tr><td>All legal grids · 007bbfb7</td><td>4,492 / 4,509</td><td>4,499 / 4,509</td></tr>
<tr><td>Sample · 007bbfb7</td><td>4,991 / 5,000</td><td>4,997 / 5,000</td></tr>
<tr><td>All 140 · sampled</td><td>699,937 / 700,000</td><td>699,943 / 700,000</td></tr>
</tbody>
</table>
</figure>
```

The change corrected seven distinct inputs in the exhaustive check and six draws in the sample. Only four of those seven inputs appeared in the sample, and two of them appeared twice. The scores for the other 139 families stayed the same.

### Two answers for the same input

I checked the ten remaining inputs against two other generators. Each input can occur in another family with a different expected output. Nine have only the left column filled. The tenth has only a gray main diagonal.

For the grid below, the copying rule produces a 9 × 9 output. [Another task](https://github.com/google/ARC-GEN/blob/a15cbdb44c776610aeeb9f487a06af875d3d0878/tasks/task_3bd67248.py) keeps the 3 × 3 grid and adds two lines.

```{=html}
<figure class="arc-fig">
<div class="arc-panel arc-compare">
<div><strong>Same input</strong><svg role="img" aria-label="Blue first column" viewBox="0 0 72 72"><rect width="100%" height="100%" fill="#52657e"/><rect width="23" height="23" x="0.5" y="0.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="24.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="48.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="48.5" fill="var(--cell)"/></svg><span>3 × 3</span></div>
<svg class="arc-branch" viewBox="0 0 48 42" aria-hidden="true" fill="none"><path d="M3 21H44M32 9L44 21L32 33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div><strong>Make copies</strong><svg role="img" aria-label="Blue first column in a nine-by-nine grid" viewBox="0 0 216 216"><rect width="100%" height="100%" fill="#52657e"/><rect width="23" height="23" x="0.5" y="0.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="24.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="48.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="72.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="96.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="120.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="144.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="168.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="192.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="192.5" fill="var(--cell)"/></svg><span>9 × 9</span></div>
<i>or</i>
<div><strong>Add lines</strong><svg role="img" aria-label="Two red cells on the diagonal and two yellow cells at the bottom" viewBox="0 0 72 72"><rect width="100%" height="100%" fill="#52657e"/><rect width="23" height="23" x="0.5" y="0.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="0.5" fill="#ff6256"/><rect width="23" height="23" x="0.5" y="24.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="24.5" fill="#ff6256"/><rect width="23" height="23" x="48.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="48.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="48.5" fill="#ffd553"/><rect width="23" height="23" x="48.5" y="48.5" fill="#ffd553"/></svg><span>3 × 3</span></div>
</div>
<figcaption>The two rules give outputs of different sizes for the same input.</figcaption>
</figure>
```

Both tasks pass the same nine numbers to `solve(grid)`. Reversing the order of the two rules would change which task the program gets right.

```{=html}
<details class="arc-aside">
<summary>Reproduce the experiment</summary>
<p>Download the <a href="https://github.com/ShPhoebus/arc-5kb/archive/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b.zip">evaluated revision</a> and the <a href="arc-probe.py" download="arc-probe.py">probe script</a>. Extract the project, place the script next to solver.py and run the commands below in that directory.</p>
<pre><code>python -m pip install -r requirements.txt
python audit.py
python arc-probe.py
python arc-probe.py --full</code></pre>
<p>The third line runs the exhaustive check. The last also runs the edited solver on the original 700,000 draws in a temporary directory. I used CPython 3.13.5, NumPy 2.3.3 and zlib 1.2.13 at level 9. Compressed sizes can vary by environment.</p>
</details>

<p class="arc-references"><a href="https://github.com/ShPhoebus/arc-5kb">Project on GitHub ↗</a> · <a href="https://github.com/ShPhoebus/arc-5kb#citation">Cite the software</a> · <a href="https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/scores.csv">Per-family results</a></p>
```

::::

:::: {.zh}

## 一个 5 KB 的 ARC 解题程序

我用 Python 写了个小程序，试着解 140 类 ARC 图形题。每次只给它一张输入图，不给题号和例题。

下面是其中一类。把左图里的每个红格换成一份完整的原图，每个黑格换成一个 3 × 3 的黑色方块，就得到了右图。

```{=html}
<figure class="arc-fig">
<div class="arc-panel">
<div class="arc-label"><strong>规则演示 &nbsp; / &nbsp; 007bbfb7</strong><button class="arc-reset" type="button">↺ 重置</button></div>
<div class="arc-scene">
<div class="arc-raster"><b>输入 · 3 × 3</b><div class="arc-input arc-squares" role="group" aria-label="点按切换方格"></div></div>
<svg class="arc-go" viewBox="0 0 48 42" aria-hidden="true" fill="none"><path d="M3 21H44M32 9L44 21L32 33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="arc-raster"><b>输出 · 9 × 9</b><svg role="img" viewBox="0 0 216 216" class="arc-answer"></svg></div>
</div>
<div class="arc-result"><output aria-live="polite"></output><span></span></div>
</div>
<figcaption>图中单独演示复制规则。可以点左图的方格，观察右图的变化。</figcaption>
</figure>
```

左图有 4 个红格，右图就有 4 份图案，每份里又有 4 个红格。把左图中间那一格也涂红，右图的红格数就从 16 变成了 25。

用 NumPy 写这个变换只需要一行。

```python
return kron(e, a)
```

这里的 `a` 是原图，`e` 标出所有非黑格。相比画出结果，我花了更多时间来判断哪些图该用这条规则。

### 题型和规则

这个实验的想法来自翁家翌的 [Beating Neural Nets with Code](https://trinkle23897.github.io/beating-neural-nets/)。我试了试文中提到的 Heuristic Learning，和 GPT-6.3 Astra 一起写代码，跑测试，再根据结果改规则。我给程序定的大小上限是压缩后 5,000 字节。

[通常的 ARC 题](https://github.com/fchollet/ARC-AGI)会给几组输入和输出，解题的人要从中找出规律。我这里把范围缩小了一些。写程序前，我们看过 [ARC-GEN](https://github.com/google/ARC-GEN) 的出题代码和样例，选了 140 类规则比较简短、通常能从图上区分的题。其中 103 类来自 ARC-AGI-1，37 类是 ARC-AGI-2 新增的题型。

这些规则都写在程序里。运行时，程序按顺序检查图的大小、颜色和位置，遇到符合条件的规则就返回结果。整个过程用的是 Python 和 NumPy，不调用模型。

以开头的图为例，[代码里的判断](https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/readable.py#L238-L239)展开来大致是这样。

```python
if a.shape == (3, 3) and len(colors) == 2:
    if 0 in colors and (a > 0).sum() >= 2:
        return np.kron(a > 0, a)
```

有些图会同时符合好几条规则。哪条写在前面，会影响最后的结果。

### 抽样结果

固定程序和题型后，我让每个生成器随机出题 5,000 次。输出的尺寸和每个格子的颜色都与答案一致，才算答对。

[公开版](https://github.com/ShPhoebus/arc-5kb/tree/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b)在 70 万次抽样中答对了 699,937 次，准确率为 99.991%。其中 119 类全部答对，最低的一类答对了 4,984 次。

```{=html}
<figure class="arc-fig">
<div class="arc-panel">
<div class="arc-score-legend"><span><i class="arc-band0"></i>119 类全对</span><span><i class="arc-band1"></i>11 类差 1 次</span><span><i class="arc-band2"></i>10 类差 2–16 次</span></div>
<div class="arc-score-grid" role="group" aria-label="各题型成绩，方向键可切换"></div>
<div class="arc-score-foot" aria-live="polite"><a href="https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/scores.csv">007bbfb7</a><span></span><b></b></div>
</div>
<figcaption>公开版的 140 类题，每格一类。点选方格或用方向键查看成绩。3 次生成器报错也计入未通过。 <a href="https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/scores.csv">逐题记录 ↗</a></figcaption>
</figure>
```

抽样会有重复。比如开头这类题，抽了 5,000 次，实际只有 2,649 张不同的图。按题型分别去重后，140 类题合计有 528,290 个不同的输入，程序答对了其中的 528,235 个。

这些结果反映的是程序在预先选定的题型上处理新样本的情况。实验没有测试它从例题中归纳新规则的能力，分数也不能直接和 ARC-AGI 官方成绩比较。

### 多加一个条件

[可读版](https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/readable.py)去掉空行和注释有 422 行。[紧凑版](https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/solver.py)的源码是 12,837 字节，打成可运行的 ZIP 文件后是 4,978 字节。这里没有计入 Python、NumPy 和评测工具。

离设定的上限还差 22 字节。我回头看了一下开头那类题，看看程序在哪些图上选错了规则。

这类题的[生成器](https://github.com/google/ARC-GEN/blob/a15cbdb44c776610aeeb9f487a06af875d3d0878/tasks/task_007bbfb7.py)会从 9 个格子里选出 2 到 8 个，涂成同一种非黑色。9 个格子共有 512 种选法，去掉全黑、全亮和只亮一格的 9 种情况，剩下 501 种图案。每种图案有 9 种颜色可选，合起来是 4,509 种输入。

我把这些输入都跑了一遍。原程序有 17 张图没答对，其中 8 张被判成了另一类需要沿主对角线翻转的题。

原来的判断条件是主对角线全灰，右上三角区域全黑。对照[转置题的生成器](https://github.com/google/ARC-GEN/blob/a15cbdb44c776610aeeb9f487a06af875d3d0878/tasks/task_9dfd6313.py)，我发现它只在主对角线上用灰色。那 8 张图里，有 7 张在对角线外也有灰格。

程序已经统计了每种颜色的格子数，所以我在原来的条件里加了一项。

```python
d[5] == h
```

灰色的编号是 5，`h` 是图的高度。主对角线已经占了 `h` 个灰格。如果全图也只有这么多灰格，对角线外就没有灰色了。

我在本地改了这一处，压缩后多了 7 字节。下表用的是同一批输入，GitHub 上保留了原版。

```{=html}
<figure class="arc-stat">
<table aria-label="公开版和本地版本比较">
<thead><tr><th scope="col">同一批输入</th><th scope="col">公开版</th><th scope="col">加一条判断后</th></tr></thead>
<tbody>
<tr><td>ZIP 文件大小</td><td>4,978 B</td><td>4,985 B</td></tr>
<tr><td>复制题 · 穷举</td><td>4,492 / 4,509</td><td>4,499 / 4,509</td></tr>
<tr><td>复制题 · 原抽样</td><td>4,991 / 5,000</td><td>4,997 / 5,000</td></tr>
<tr><td>预选 140 类 · 原抽样</td><td>699,937 / 700,000</td><td>699,943 / 700,000</td></tr>
</tbody>
</table>
</figure>
```

穷举时多答对了 7 种输入，原来的抽样里多答对了 6 次。这 7 种输入里，只有 4 种出现在抽样中，其中两种各出现了两次。其余 139 类的成绩都没有变化。

### 同一张图的两种答案

改完后还有 10 张图没答对。我逐一核对了另外两个生成器，发现这 10 张图都能出现在别的题型里，对应的答案也不同。其中 9 张只有最左一列涂了颜色，另外 1 张只有一条灰色的主对角线。

下面这张图按开头的规则会得到一个 9 × 9 的网格。[另一道题](https://github.com/google/ARC-GEN/blob/a15cbdb44c776610aeeb9f487a06af875d3d0878/tasks/task_3bd67248.py)则要求保留 3 × 3 的大小，在原图上补两条线。

```{=html}
<figure class="arc-fig">
<div class="arc-panel arc-compare">
<div><strong>同一张输入图</strong><svg role="img" aria-label="左列是蓝色的三乘三方格" viewBox="0 0 72 72"><rect width="100%" height="100%" fill="#52657e"/><rect width="23" height="23" x="0.5" y="0.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="24.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="48.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="48.5" fill="var(--cell)"/></svg><span>3 × 3</span></div>
<svg class="arc-branch" viewBox="0 0 48 42" aria-hidden="true" fill="none"><path d="M3 21H44M32 9L44 21L32 33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div><strong>复制图案</strong><svg role="img" aria-label="九乘九网格的第一列为蓝色" viewBox="0 0 216 216"><rect width="100%" height="100%" fill="#52657e"/><rect width="23" height="23" x="0.5" y="0.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="24.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="48.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="48.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="72.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="72.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="96.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="96.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="120.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="120.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="144.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="144.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="168.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="168.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="192.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="72.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="96.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="120.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="144.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="168.5" y="192.5" fill="var(--cell)"/><rect width="23" height="23" x="192.5" y="192.5" fill="var(--cell)"/></svg><span>9 × 9</span></div>
<i>或</i>
<div><strong>补两条线</strong><svg role="img" aria-label="原网格加一条红色斜线和黄色底边" viewBox="0 0 72 72"><rect width="100%" height="100%" fill="#52657e"/><rect width="23" height="23" x="0.5" y="0.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="0.5" fill="var(--cell)"/><rect width="23" height="23" x="48.5" y="0.5" fill="#ff6256"/><rect width="23" height="23" x="0.5" y="24.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="24.5" fill="#ff6256"/><rect width="23" height="23" x="48.5" y="24.5" fill="var(--cell)"/><rect width="23" height="23" x="0.5" y="48.5" fill="#4a95ff"/><rect width="23" height="23" x="24.5" y="48.5" fill="#ffd553"/><rect width="23" height="23" x="48.5" y="48.5" fill="#ffd553"/></svg><span>3 × 3</span></div>
</div>
<figcaption>两种规则对应的输出尺寸分别为 9 × 9 和 3 × 3。</figcaption>
</figure>
```

两道题传给 `solve(grid)` 的 9 个数字完全一样。调换规则的顺序，可以让程序答对其中一道，另一道就会答错。

```{=html}
<details class="arc-aside">
<summary>复现实验与下载脚本</summary>
<p>下载 <a href="https://github.com/ShPhoebus/arc-5kb/archive/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b.zip">公开版本</a> 和 <a href="arc-probe.py" download="arc-probe.py">补充实验脚本</a>。解压项目，把脚本放进 solver.py 所在目录，在那里运行以下命令。</p>
<pre><code>python -m pip install -r requirements.txt
python audit.py
python arc-probe.py
python arc-probe.py --full</code></pre>
<p>第三行跑穷举。最后一行还会在临时目录里重跑改动后的 70 万次测试，不改原程序。测试环境为 CPython 3.13.5、NumPy 2.3.3、zlib 1.2.13。压缩级别为 9，换环境可能相差几个字节。</p>
</details>

<p class="arc-references"><a href="https://github.com/ShPhoebus/arc-5kb">项目源码 ↗</a> · <a href="https://github.com/ShPhoebus/arc-5kb#citation">引用本项目</a> · <a href="https://github.com/ShPhoebus/arc-5kb/blob/ea81d3ac33070881cb7cbb58ffe30d1c99b5165b/scores.csv">原始成绩</a></p>
```

::::

:::::
