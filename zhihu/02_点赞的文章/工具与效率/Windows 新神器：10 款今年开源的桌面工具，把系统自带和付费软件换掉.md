# Windows 新神器：10 款今年开源的桌面工具，把系统自带和付费软件换掉

- 原文: https://zhuanlan.zhihu.com/p/2113186254284248602
- 作者: 一行梦境 (https://www.zhihu.com/people/zk6-50)
- 我点赞: 2026-12-07 17:14
- 原文发布: 2026-12-07 08:24
- 赞同/评论: 99/6

---

## 引言
- 今年我在 GitHub 上看到不少值得关注的 Windows 工具，覆盖文件管理、格式转换、系统监控、截图录屏和会议记录
- 这篇按使用场景整理，挑出 10 款主力工具，再补几个细分场景的选择
- **建议收藏**，装系统的时候照着挑

## 前置条件
- Windows 10 / 11（下面标了 x64 / ARM64 的都支持）
- Filee、Argus、SCSKiller 和 Snow Shot 已确认可通过 winget 安装；其余从各项目 GitHub Releases 获取
- 许可证我逐个查过：MIT、Apache-2.0 占多数，Argus、Arke、TwinDesk、oink、SCSKiller 是 GPL / AGPL

## 一、文件管理：资源管理器的两个替代品

### 1️⃣ [Arke](https://link.zhihu.com/?target=https%3A//github.com/Koimsurai/Arke)
Rust + GPUI 重写的文件管理器，AGPL-3.0，4.2k star。

作者做它的原因很直接：受不了资源管理器打开大文件夹、连掉线的网络共享时整个窗口卡死。

- GPU 渲染界面，列表、排序、缩略图、目录大小、搜索全部放在 UI 线程之外
- 可选后台服务直读 NTFS 主文件表，百万级文件秒级建索引，并跟踪变更日志保持索引实时
- 官方对比数据：2 万个文件（2.48GB）进回收站 **0.2 秒**，资源管理器要 **47.3 秒**；全盘建索引（约 400 万文件）约 10 秒、占约 130MB 内存，Everything 1.4.1 是 21 秒、约 400MB（测试机 i9-13900 + 64GB + 990 PRO，Windows 11 26200，开着实时杀毒）
- 垂直标签栏，可固定、可保存成命名工作区；任意标签能拆成双栏同步浏览
- 无遥测；除可选搜索服务外不写注册表
- 单文件 exe，x64 版 47MB（安装版 13MB）
作者说这是他受不了转圈才写的，Windows 11 上被阮一峰的技术周刊 420 期收录过。

![](https://picx.zhimg.com/v2-9c4e69b7184f81b041f4f66a14db19dd_1440w.jpg)

### 2️⃣ [rustyfiles](https://link.zhihu.com/?target=https%3A//github.com/gelenmedya/rustyfiles)
同样是 Rust 写的文件管理器，MIT 许可，3.9k star，作者一个人维护。

最有意思的是它**自带测速工具**（设置 → Speed test），公开了和其它文件管理器的同机对比：

- **打开 10 万个文件的文件夹**: rustyfiles（后台常驻） · **耗时**: **105 ms** · **列出时内存**: **52 MB**
- **打开 10 万个文件的文件夹**: rustyfiles（冷启动） · **耗时**: 211 ms · **列出时内存**: 62 MB
- **打开 10 万个文件的文件夹**: Windows 资源管理器 · **耗时**: 1,148 ms · **列出时内存**: 87 MB
- **打开 10 万个文件的文件夹**: Files（开源社区版） · **耗时**: 3,661 ms · **列出时内存**: 301 MB
- **打开 10 万个文件的文件夹**: Arke（后台常驻） · **耗时**: 107 ms · **列出时内存**: 51 MB
- **打开 10 万个文件的文件夹**: Arke（冷启动） · **耗时**: 358 ms · **列出时内存**: 64 MB
- **打开 10 万个文件的文件夹**: Explorer++ · **耗时**: 14,913 ms · **列出时内存**: 226 MB
- **打开 10 万个文件的文件夹**: Double Commander · **耗时**: 1,395 ms · **列出时内存**: 140 MB
测试机器是 Ryzen 7 9800X3D + 32GB + NVMe，Windows 11，2026-12-02 用当时各项目当前版本跑的，数字来自它自己的测速工具，你可以自己复现核对。

其他能力：标签页、双栏、压缩包当文件夹直接打开、按空格 Quick Look 预览、批量重命名、可撤销。

Arke 和 rustyfiles 风格接近，**两个都装不冲突**，可以按手感留一个。

>  上面的对比表里，Arke 一列是 Arke 项目自己测的（i9-13900 那台），rustyfiles 一列是 rustyfiles 自己测的（9800X3D 那台），**两台机器不同，跨列数字不能直接比**。同一列内是同机对比，参考价值更高。

![](https://pic4.zhimg.com/v2-240099f2b818dd766017ef828dc9290d_1440w.jpg)

## 二、格式转换：不用再往在线网站传文件

### 3️⃣ [Filee](https://link.zhihu.com/?target=https%3A//github.com/KnifeLemon/Filee)
MIT 许可，C# 写的，34k star，Trendshift 上拿过 C# 周榜第一。

- **270 种格式**互转：图片、PDF、Word、Excel、PPT、HWP/HWPX、电子书、压缩包、字体、CAD、3D 模型、地理空间数据
- **不需要装 Office、Hancom Office 或 LibreOffice**，也不需要上传，文件全程本地处理，结果存在原文件旁边
- 按住 Ctrl 拖动文件，光标位置会弹出一个圆环，只有适合这些文件的格式才显示，拖到目标格式上直接转
- PDF 也能处理：合并（自己定顺序）、按页拆分、每 N 页拆一份、压缩、页面范围提取
- 支持命令行 `filee` 和资源管理器右键菜单
安装包 142MB，比想象的大，但换来的是不用开 Office 也不用上传。

## 三、系统监控：任务管理器的替代品

### 4️⃣ [Argus](https://link.zhihu.com/?target=https%3A//github.com/Ray-lea/Argus)
中文作者写的，Rust + GPUI 直调 Windows 原生接口，AGPL-3.0，6.1k star。

- 图表曲线跟着屏幕刷新率连续流动
- 性能页能看到 CPU 每核心的利用率、频率、温度、功耗，以及内存、磁盘、网络、GPU
- **历史回溯**：选一个时间范围，点曲线上任意时刻，列出那段时间最忙的进程
- **文件占用**：把文件拖进窗口，列出占用它的进程（比如正被 Excel 打开的那个）
- **MCP 只读接口**：本机的 AI 客户端可以通过 MCP 查询进程、性能、历史、服务和启动项，默认关闭，需要手动开
- 托盘图标实时显示 CPU 占用，可选桌面/任务栏常驻
- 官网 [https://argustask.com/](https://link.zhihu.com/?target=https%3A//argustask.com/) 可以在浏览器里直接交互体验，不用下载
单文件 exe 30MB，安装版 8MB。

![](https://pic2.zhimg.com/v2-fcc26f7c3ed64e48c50640abb0ce9a07_1440w.jpg)

## 四、下载提速：把多条宽带用起来

### 5️⃣ [net-merge](https://link.zhihu.com/?target=https%3A//github.com/net-merge/net-merge)
MIT 许可，Go 写的，4.6k star。

Wi-Fi、有线、手机热点同时连着的时候，系统默认只走一条。net-merge 把它们合并成一条，按连接做负载均衡。

- 支持 Windows / macOS / Linux / Android
- 官方演示：Mac 接 Wi-Fi + Android 手机热点，下载跑到约 326 Mbit/s
- 安装包 9MB
⚠️ Windows 上需要管理员权限，另外要确认路由器的 Computer Configuration > Administrative Templates > Network > Windows Connection Manager 相关设置，它 README 里给了具体步骤。

![](https://pic1.zhimg.com/v2-75b485894281699bccf41278445ee3d4_1440w.jpg)

### 6️⃣ [Plexo](https://link.zhihu.com/?target=https%3A//github.com/anmolkapil/plexo)
MIT 许可，6.1k star。

思路和 net-merge 类似但偏下载场景：把 Wi-Fi、有线、移动网络合并起来加速下载和做种。

- 文件分块并行下载，快的网络多承担，慢的分块放到空闲链路上重跑
- 支持直链、磁力链接、`.torrent` 和 Usenet NZB，种子文件可以下之前或下之中选
- 会自动按网络、服务器和磁盘表现调整并行流数量
- 界面截图是 macOS 版，Windows 版布局一样
- 安装包 255MB
⚠️ 一个关键前提：**每条网络要各自独立出网才有效果**。家里路由器的 Wi-Fi 加插在同一个路由器上的有线，两条其实共用一条出口，总速度不变；Wi-Fi 加 USB 接的手机热点才有意义。

两个选一个就够：net-merge 是系统级合并，体积小；Plexo 偏下载加速，界面更完整。

![](https://pic2.zhimg.com/v2-75654681ada078efaf90a7207ded194d_1440w.jpg)

## 五、远程控制：不用再装向日葵

### 7️⃣ [TwinDesk](https://link.zhihu.com/?target=https%3A//github.com/InukaAsith/TwinDesk)
GPL-3.0，5.8k star。

把你的电脑和手机当成一台：屏幕、应用、文件、剪贴板、通话、短信、通知、鼠标键盘，全部互通。

- 支持 Mac / Windows / Linux / Android / Web / iOS，iPhone 上连 App 都不用装，开浏览器就能用
- **不需要账号，不需要云端**
- 自由开源
同类还有 [oink](https://link.zhihu.com/?target=https%3A//github.com/oinkvm/oink)（3.9k star，GPL-3.0），主打跨 Mac 和 PC 共享键鼠、触控板、剪贴板、拖拽和音频，局域网内自动发现设备、流量默认加密；[phonebox](https://link.zhihu.com/?target=https%3A//github.com/ersinkoc/phonebox)（12.7k star，MIT）则是把旧安卓手机变成触控面板和桌面信息板，155 个小组件、31 套模板，可显示系统状态和 AI 编程会话，USB 或 Wi-Fi 都能连。

![](https://pic1.zhimg.com/v2-8e9ab732b65cbdc03de99f104b902d5a_1440w.jpg)

## 六、安卓应用：不装模拟器也能用

### 8️⃣ [ApkStart](https://link.zhihu.com/?target=https%3A//github.com/RoutineMiku/apkstart)
中文作者写的，MIT，11.5k star。

在 Windows 上跑安卓应用，但**不是模拟器那种窗口**：

- 注册 .apk 关联后，资源管理器里双击 APK 就自动解析安装并生成桌面图标
- 图标从 APK 内部离线提取，转成多尺寸 ICO
- 每个应用是**独立窗口**，能拖动缩放、按应用记忆尺寸，也能全屏铺满
- 安装后同时创建开始菜单快捷方式，Windows 搜索能直接搜到
- `%USERPROFILE%\ApkStartShared` 与安卓内 `/sdcard/ApkStartShared` 持续双向同步
- 壳层零第三方依赖，ZIP / PNG / ICO / AXML 解析都是手写的
便携版压缩包 98MB，完整版 1.3GB（内含模拟器和系统镜像）。

作者自己写得很实在：早期版本，自娱自乐产物，暂时也不是很好用，别指望它替代 BlueStacks。

![](https://pic2.zhimg.com/v2-03b14a6bcf1dc4027ee99817ecd80b0f_1440w.jpg)

## 七、会议记录：不开机器人也能记

### 9️⃣ [知了 Cicada](https://link.zhihu.com/?target=https%3A//github.com/wquguru/cicada)
中文作者，Apache-2.0，4.2k star。

任何会议、直播、音频流都能加实时双语字幕，边听边出结构化会议记录。

- 支持 Mac / Windows / Linux / Android / iPhone / iPad
- **直接监听系统音频，不用往会议里塞机器人**，别人察觉不到
- 按住说话键（Mac 右 ⌥，Windows 右 Ctrl）就能把翻译后的语音说回会议里
- 只要电脑上能出声就行：腾讯会议、飞书、钉钉、企业微信、Zoom、Teams、Google Meet、Discord、Telegram 语音，还有 B 站直播、YouTube、播客
- Apple Silicon 上语音识别全部本地跑，音频不出电脑（Intel Mac 需要 Ling key）

![](https://picx.zhimg.com/v2-722957cd22bb8aab1aacc1afaed28ded_1440w.jpg)

### 🔟 [Yogurt](https://link.zhihu.com/?target=https%3A//github.com/FrigadeHQ/yogurt)
MIT 许可，4.2k star，Granola / Otter / Fireflies 的开源替代。

>  配图是官方提供的 macOS 风格界面截图。

- 录麦克风和通话音频，在自己电脑上转写和总结
- 自动识别 Zoom、Teams、Meet 的说话人，能跨会议提问并给出出处
- 音频、转写、AI 处理全在本机，除了下载模型和检查更新不联网，也不需要账号
两个可以一起用：一个负责字幕和翻译，一个负责会议纪要和跨会议检索。

![](https://pic3.zhimg.com/v2-81b43bbe43911a3a4fc00c8c808ea860_1440w.jpg)

## 八、截图与录屏：比系统截图多几招

### [Snow Shot](https://link.zhihu.com/?target=https%3A//github.com/mg-chao/snow-shot)（8.3k star，GPL-3.0-or-later）

![](https://pic4.zhimg.com/v2-a9e37550fe8d5996f78b0776f596c621_1440w.jpg)

开源截图和录屏工具，Windows（x64 / ARM64）和 macOS 都能用。除了框选截图，还能滚动截长图、标注重点、把图片贴在其他窗口上方。

- 箭头、形状、文字、高亮、模糊等标注工具，适合直接圈出报错或需要讨论的位置
- 支持本地 OCR 识别文字和二维码；完整版离线安装包包含默认 OCR 资源
- 可录屏并导出视频或 GIF、APNG、WebP 动图
- 热键、工具栏和主题都能自定义
有完整版和 Mini 版：Mini 版会按需下载 OCR 模型，且不包含二维码识别、翻译等部分功能。按需从 [GitHub Releases](https://link.zhihu.com/?target=https%3A//github.com/mg-chao/snow-shot/releases) 下载。

## 九、顺手带两个

### [SCSKiller](https://link.zhihu.com/?target=https%3A//github.com/BlueHeisenberg/SCSKiller)（4.9k star，GPL-3.0）
把游戏的着色器提前编译进显卡驱动缓存，开游戏时不再中途卡一下。Windows + NVIDIA / AMD 驱动。

官方在《最终幻想 7 重生》上的对比：5090 上卡顿次数（≥20ms）从 19 次降到 **0** 次，Ryzen AI Max+ 395 上从 162 次降到 0 次。安装包 119MB。

![](https://pic3.zhimg.com/v2-7752fda24d468a3a3ca422d2c5e73c6a_1440w.jpg)

### [Spotifast](https://link.zhihu.com/?target=https%3A//github.com/crmne/spotifast)（11.4k star，MIT）
Rust 写的 Spotify 客户端，不带浏览器内核，播放走 Spotify Soloist 或内置 librespot。⚠️ **播放需要 Premium 会员**，免费账号只能浏览和搜索。

![](https://pic1.zhimg.com/v2-8d123157bd9f2326e795893b3490aa4c_1440w.jpg)

## 安装
已经进了 winget 的三个，一条命令装：

``winget install KnifeLemon.Filee
winget install Ray-lea.Argus
winget install BlueHeisenberg.SCSKiller
winget install --exact --id mg-chao.snow-shot --source winget``
剩下的直接去各自仓库的 Releases 下，都是单文件或安装包，没有捆绑：

- **工具**: Arke · **下载地址**: [https://github.com/Koimsurai/Arke/releases](https://link.zhihu.com/?target=https%3A//github.com/Koimsurai/Arke/releases)
- **工具**: rustyfiles · **下载地址**: [https://github.com/gelenmedya/rustyfiles/releases](https://link.zhihu.com/?target=https%3A//github.com/gelenmedya/rustyfiles/releases)
- **工具**: net-merge · **下载地址**: [https://github.com/net-merge/net-merge/releases](https://link.zhihu.com/?target=https%3A//github.com/net-merge/net-merge/releases)
- **工具**: Plexo · **下载地址**: [https://github.com/anmolkapil/plexo/releases](https://link.zhihu.com/?target=https%3A//github.com/anmolkapil/plexo/releases)
- **工具**: TwinDesk · **下载地址**: [https://github.com/InukaAsith/TwinDesk/releases](https://link.zhihu.com/?target=https%3A//github.com/InukaAsith/TwinDesk/releases)
- **工具**: ApkStart · **下载地址**: [https://github.com/RoutineMiku/apkstart/releases](https://link.zhihu.com/?target=https%3A//github.com/RoutineMiku/apkstart/releases)
- **工具**: 知了 Cicada · **下载地址**: [https://github.com/wquguru/cicada/releases](https://link.zhihu.com/?target=https%3A//github.com/wquguru/cicada/releases)
- **工具**: Yogurt · **下载地址**: [https://github.com/FrigadeHQ/yogurt/releases](https://link.zhihu.com/?target=https%3A//github.com/FrigadeHQ/yogurt/releases)
- **工具**: Spotifast · **下载地址**: [https://github.com/crmne/spotifast/releases](https://link.zhihu.com/?target=https%3A//github.com/crmne/spotifast/releases)
安装包体积我都在上面标了，下载前对一下，别装错版本。

## 一句话总结
- ✔ 文件管理：Arke（不想等）或 rustyfiles（想看对比数据）
- ✔ 格式转换：Filee，270 种格式全本地
- ✔ 系统监控：Argus，还能让 AI 读你的进程数据
- ✔ 下载提速：net-merge（系统级）或 Plexo（下载向）
- ✔ 远程控制：TwinDesk，不用账号不用云端
- ✔ 跑安卓应用：ApkStart，独立窗口像原生软件
- ✔ 会议记录：Cicada 字幕 + Yogurt 纪要
- ✔ 截图录屏：Snow Shot，长截图、标注、OCR 和录屏都能做
如果有什么问题，欢迎评论留言讨论，看到会回复。

如果你觉得这个回答对你有帮助，欢迎关注我的微信公众号【一行梦境】，我会在那里分享更多深度内容和实用技巧。
