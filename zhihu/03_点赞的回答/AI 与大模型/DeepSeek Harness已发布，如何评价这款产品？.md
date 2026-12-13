# DeepSeek Harness已发布，如何评价这款产品？

- 回答: https://www.zhihu.com/question/2071335385494557060/answer/2071339234137469170
- 作者: Kitt在进化 (https://www.zhihu.com/people/yejiming)
- 我点赞: 2026-08-14 10:19
- 回答发布: 2026-08-13 20:55
- 赞同/评论: 1376/109

---

DeepSeek Harness终于发了，并且项目完全开源：

[https://github.com/deepseek-ai/deepseek-harness](https://link.zhihu.com/?target=https%3A//github.com/deepseek-ai/deepseek-harness)之前签了保密协议，憋了一肚子话不能说，现在内测结束，总算能聊了。坦白讲，这次内测体验，跟我拿到产品前的预期完全不一样。

虽然Pro-0813是拉了，再加上涨了一波价，梁总在我这的评级已经从梁圣下降到梁子，甚至直逼牢梁。

但是！这不会改变DSH在我心目中的地位，这是一款非常优秀的产品。

我一开始脑子里，要么是类似Codex那样的桌面应用，要么就是Claude Code那种纯TUI。

结果拿到手，我愣住了。

**居然是Web UI。**

行吧，Web UI就Web UI，也没啥。但点进去之后，我又愣住了。

说实话，第一印象是，这也太简陋了吧。左边菜单栏，就一个工作区目录和一个新增对话按钮。插件管理、定时任务、内置浏览器、computer-use，全都没有。

![](https://pica.zhimg.com/v2-99c45d1058ce836c6380b7ae79a35428_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='2984' height='1532'></svg>)
设置页面更省事，外观设置加模型设置，然后就没了，agent记忆和git worktree也完全不见踪影。

我当时心里就疑惑，一个agent产品，这些东西现在不都是标配吗？我当时第一反应就是，这玩意离完工是不是还挺远。

过了几个小时，崔佬把我拉进了一个神秘组织。

进去之后我才明白，好家伙，DSH根本就没打算自己做这些功能。它走的是插件路线，自己只搭框架，所有能力交给社区来自定义。**底层使用的是Cordis架构，说实话之前我根本没听说过这东西，不过它核心理念叫一切皆插件。**

![](https://picx.zhimg.com/v2-dde72493e2d4533a88769329e147676f_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='810'></svg>)
我一下子就理解了。之前那些功能，在DSH的设计里本来就不该由官方来做。

**难怪DeepSeek要从开源社区专门招一批做agent项目的人进来内测，原来是招了一群核动力牛马。**

当时内测还不到一周，就搞出了100多个插件，提了400多个issue。

一开始大家做的都是些整活插件，比如这个dsh-ads。

![](https://pic3.zhimg.com/v2-4cc0c4d8b3ec8fed31275f6fcdbe67ce_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1400' height='785'></svg>)
还有这个。

![](https://pic2.zhimg.com/v2-c9fe308a10168b15fd6b3a864bf9fe5f_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='2485' height='1334'></svg>)
甚至还有这样的，我只能说太6了。

![](https://pic4.zhimg.com/v2-232829fbbd0460c54891b4b09432c2fb_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='674'></svg>)
我也做了个五子棋插件dsh-gomoku，让flash大战pro，看谁棋艺更高。你别说，一开始只是想整个活，做下来发现没那么简单。不使用任何搜索算法，单凭LLM自身的推理能力，要把棋下好真不是一件容易的事。

![](https://pic3.zhimg.com/v2-99e991ae99240085387b881b2c53aac6_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='1538'></svg>)
做完这个插件，大概摸到一点门道，我开始做我真正想做的功能——**数据Agent插件dsh-data-agent。**

![](https://pic1.zhimg.com/v2-d29410be09057193053c7acfac0061aa_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='3002' height='1538'></svg>)
用AI写过SQL的同学都有这种体验，AI现在写代码能力已经很强了，但SQL逻辑老写不对。**原因是AI并没有与数据库操作形成Agent Loop**，它只能根据静态指令生成SQL，却无法感知执行结果、无法根据报错或返回数据动态调优。

这个插件就是来填这个坑的。它复用DeepSeek Harness强大的Agent主循环能力，让AI连上数据库并获得实时反馈，同时删掉所有跟数据无关的上下文和工具，让AI专注于SQL生成和业务数据分析。

我利用DeepSeek Harness的Agent预设功能，定义了专用的Data Agent预设。仅保留read、edit、write三个DSH自带的 tools，并自定义sqlcmd tool替代bash tool。

懂行的朋友一眼就能看出，这是借鉴了Pi Agent的设计，只使用最基本的工具。

用起来也很简单：在对话界面配好数据库连接，授权AI访问权限，然后就可以向AI提问，让AI帮你查询、更新、分析。

**Data Agent的初步尝试，充分印证了DSH插件体系的强大灵活性。**

其价值远不止于更换外观皮肤或添加几个摸鱼小工具。真正令人兴奋的是，你可以自由定义Tools、注入上下文，甚至深度改写Agent主循环的决策逻辑，将你想要的任何业务思考完整嵌入到Agent体内。

OpenPencial作者基于DSH打造的设计插件，其生成效果让我当场震惊瘫坐。它让原本不具备多模态能力的DS，竟能输出如此专业、美观的设计稿。

![](https://pic3.zhimg.com/v2-53492195d383f0d267044f5a97f113fc_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='3346' height='1898'></svg>)
对于行业来说真正重要的是，广大的中小企业都可以借助DSH插件，把自身复杂的业务规则、行业经验和工作流程，以插件化方式无缝植入这个Agent。

最后聊聊我对DSH整个生态的感受吧。

国内真的很少有商业公司敢走这么一步棋。DSH把整个agent框架的骨架拆开摆出来，每个环节都能被社区开发者接手和扩展，这跟单纯做个开源代码仓库装装样子完全两码事。

DeepSeek这下是完全拥抱开源了，挺期待后面到底会冒出多少有用或者有趣的插件。
