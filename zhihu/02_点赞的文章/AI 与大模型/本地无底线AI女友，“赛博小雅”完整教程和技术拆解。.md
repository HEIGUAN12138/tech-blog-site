# 本地无底线AI女友，“赛博小雅”完整教程和技术拆解。

- 原文: https://zhuanlan.zhihu.com/p/2071043841126406140
- 作者: 黑虾 (https://www.zhihu.com/people/wu-xing-94-9)
- 我点赞: 2026-11-13 13:58
- 原文发布: 2026-08-14 00:38
- 赞同/评论: 1531/195

---

不联网，不花钱，完全本地运行，无审查，没有任何底线。

![](https://pic2.zhimg.com/v2-e8290969c089db083c7e2bc0fd01f65d_1440w.jpg)
这个项目的相关内容，都来源于开源信息，我也把所有整合后的相关内容，全部开源了，目前已经上传开源社区Github了，开源地址：​https://github.com/HeiXia2077/live-avatar。

下面说下技术拆解，和完整教程。

### 赛博女友的4个组成部分
大脑、耳朵、嘴（声带）、会动的脸。

- **大脑：（**llama.cpp + 大模型）数字人的大脑。负责理解你说的话，再生成中文回复。
- **耳朵：（**Whisper）把你说的中文语音转成文字。
- **嘴：（**Qwen3-TTS）声带，把大模型生成的文字，合成为中文语音。
- **会动的脸：（**LiveTalking + Wav2Lip）接到声音后，驱动数字人的口型同步动起来。

### **各部分需要的电脑性能：**
后台服务显存占用大脑llama‑server (Qwen3.5‑9B Q4)约7 GB耳朵和嘴(whisper + Qwen3‑TTS)约3 GB脸LiveTalking (wav2lip)约4 GB合计14GB说明：

1、上面的每个部分，都有多种工具模型可选，比如，这里大脑模型，我用的是90亿参数模型，可以随意替换8亿的，或20亿的、350亿的，或者用云端模型的API都可以。耳朵、嘴、脸的工具模型，也可以随意替换，且有很多开源方案可选。

2、因为所有模块都能替换，所以也没有标准的配置要求，我的电脑是16G显卡+32g内存。跑的是90亿参数的大脑模型，如果把大脑模型，换成0.8B参数的小模型，那8G显卡就也能玩了。

3、大脑模型，是赛博女友的智商和灵魂，用什么模型，决定她是什么智商，有没有底线。个人实测，还是Qwen3.6-35B去审查版，效果最好，但是对硬件要求也高一些，得16G显卡+48G内存。如果不要嘴型同步，只语音对话，16G显卡+32G内存就可以。

4、另外，这个AI女友的脸，其实并不是实时渲染的，是一段几秒的视频重复播放，然后她说话的时候，只改变嘴型。

## 完整部署教程：

## （适合直接给智能体Agent看，让Agent操作，过程有报错，也问AI，让AI处理）

### **第一步：安装AI女友大脑**
1、安装 Python 3.11（环境）

这套项目要求 Python 3.10 以上，实测 Python 3.11.9 比较稳定。去 Python 官网下载 3.11.x 安装包，安装时记得勾上 **Add Python to PATH**。

这个勾选漏了，后面终端里输入 `python` 找不到命令，小白很容易以为项目坏了，其实只是环境变量没配好。

2、安装llama.cpp（大模型运行工具）

llama.cpp 是本地运行 GGUF 模型的推理工具，性能和可调参数都很不错。

去 llama.cpp 的 GitHub Release 页面，下载 Windows CUDA 版压缩包并解压

`C:\llama.cpp`，

然后下载一个中文 GGUF 模型。本文示例用的是Qwen3.5-9B的无审查版本，这是本地AI女友的大脑，下载地址是：https://huggingface.co/HauhauCS/Qwen3.5-9B-Uncensored-HauhauCS-Aggressive/tree/main，模型下载好后，放到例如 `C:\llama.cpp\models\`，打开命令行执行：

``cd C:\llama.cpp
llama-server.exe -m "C:\llama.cpp\models\你的模型.gguf" ^
  --host 127.0.0.1 --port 8080 ^
  --n-gpu-layers 999 --ctx-size 8192 --parallel 1 ^
  --reasoning off --alias qwen3.5-9b``
浏览器打开：

``http://127.0.0.1:8080/health``
看到 `{"status":"ok"}`，说明大模型服务已经启动。

这里有个关键参数：`--reasoning off` 必须加，关闭模型思考，不然回复慢。

### 第二步：安装AI女友的耳朵和嘴
这一部分用 Hugging Face 的 speech-to-speech 项目，负责把“听你说话 → 让 AI 回答 → 合成声音”串起来。

先安装 Git for Windows，然后执行：

``git clone https://github.com/huggingface/speech-to-speech.git C:\s2s
cd C:\s2s
git checkout 656099a

py -3.11 -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]" -i https://mirrors.aliyun.com/pypi/simple/``
这里固定到指定提交版本，是因为后面要打集成补丁。

首次安装时，Whisper 和 TTS 所需模型会自动下载到缓存目录。国内网络下载慢，可以先设置：

``set HF_ENDPOINT=https://hf-mirror.com``
还有一个坑必须强调：中文语音识别要明确设为 `zh`。

faster-whisper 默认容易按英文去识别。你明明在说中文，它给你转一串英文，后面大模型也可能跟着回英文。启动参数里必须带上：

``--faster_whisper_stt_gen_language zh``

### 第三步：安装AI女友会动的脸，口型同步
数字人部分使用 LiveTalking，口型模型使用 Wav2Lip。

``git clone https://gitee.com/lipku/LiveTalking.git C:\LiveTalking
cd C:\LiveTalking
py -3.11 -m venv .venv
.venv\Scripts\activate
pip install torch --index-url https://download.pytorch.org/whl/cu121
pip install -r requirements.txt``
接着按 LiveTalking README 提供的方式下载数字人资源：

- `wav2lip256.pth` 放进 `C:\LiveTalking\models\`，并重命名为 `wav2lip.pth`
- 数字人头像包解压后放到 `C:\LiveTalking\data\avatars\`，例如命名为 `myavatar`
这里需要一个AI女友的几秒视频，可以用豆包生成一个，或者本地生成一个，要求是这个视频人物，嘴不要张开，这样才能实现说话的时候，嘴巴是动的，不说话的时候嘴巴是闭着的。

启动数字人：

``cd C:\LiveTalking
.venv\Scripts\python.exe app.py --transport webrtc --model wav2lip ^
  --avatar_id myavatar --listenport 8010 --listenhost 127.0.0.1``
打开下面地址：

``http://127.0.0.1:8010/index.html``
能看到数字人画面，说明 LiveTalking 本身已经正常。但先别急着高兴：看见一张脸，只代表视频服务启动了；声音能不能转过去、嘴巴会不会动，得等整条链路打通后再验证。

### 第四步：几各工具集成起来，形成完整可对话的AI女友
上面几个项目原本各干各的。要让 s2s 生成的声音喂给数字人，就要给两个上游项目打集成补丁。

在 s2s 目录执行：

``cd C:\s2s
git apply C:\live-avatar\patches\s2s-integration.patch``
这个补丁主要做了几件事：把 TTS 生成的音频转发给 LiveTalking、修正中文 STT、调整 TTS 本地 torch 后端，并把数字人嵌进网页界面。

在 LiveTalking 目录执行：

``cd C:\LiveTalking
git apply C:\live-avatar\patches\livetalking-integration.patch``
它新增了 `/humanpcm` 接口。其实就是给数字人增加了一个“收原始声音数据”的入口。s2s 把生成的语音推过去，LiveTalking 按 20ms 一小段处理，Wav2Lip 就能跟着音频实时驱动口型。

再把仓库里的嵌入页面复制过去：

``copy C:\live-avatar\web\embed.html C:\LiveTalking\web\embed.html``

### 第五步：配置路径，一键启动
复制配置模板：

``cd C:\live-avatar
copy scripts\config.local.bat.example scripts\config.local.bat
notepad scripts\config.local.bat``
在 `config.local.bat` 里填你自己电脑上的真实路径：

``set "S2S_DIR=C:\s2s"
set "LIVETALKING_DIR=C:\LiveTalking"
set "LLAMA_CPP_DIR=C:\llama.cpp"
set "LLM_MODEL_GGUF=C:\llama.cpp\models\Qwen3.5-9B-Uncensored-HauhauCS-Aggressive-Q4_K_M.gguf"``
其他常用参数可以先保持默认：

- `LLM_CTX_SIZE=8192`：大模型上下文长度
- `STT_LANG=zh`：中文识别
- `DEMO_PORT=7860`：对话网页端口
- `LT_PORT=8010`：数字人端口
配置保存后，进入脚本目录执行：

``cd C:\live-avatar\scripts
start_all.bat``
它会依次启动 llama-server、s2s 后端、网页 UI、LiveTalking 四个服务，各开一个窗口。第一次启动，显存基本会被吃满，等 30 到 60 秒让模型加载完。

### 最终效果
最后打开 `http://127.0.0.1:7860`。等页面中央圆球出现、数字人画面加载成全屏背景后，点击圆球或直接说一句中文。

[
![](https://pica.zhimg.com/v2-0d8c7802981b9827b4b25a3e142807bc_1440w.jpg?source=ccfced1a)
本地AI女友”赛博翠花“对话效果。https://www.zhihu.com/video/2071391720399545313](https://link.zhihu.com/?target=https%3A//www.zhihu.com/video/2071391720399545313)成功的效果是：你说中文 → 它听懂 → 回你中文语音 → AI女友的嘴巴跟着动，四项都实现了，就大功告成了。

整体弄下来，还是需要花些时间的，有些模型文件比较大，Agent下载很慢，可问Agent下载地址，自己下载反而更快，下载完后，告诉Agent下完了，让它自己放到合适位置就行。

### 最后
关于本地AI女友，要致敬一下B站UP主天工开帧和零度解说，最开始就是在X上，刷到了天工开帧的视频切片，感觉挺有意思，就自己也弄了一个，然后做了一些修改，把“大脑模型”，换成了无限制版本的。然后改了一下人物设定，就有了无底线版本的AI女友了。

因为这个数字人，是很多模块拼接出来的，所以能折腾的空间非常大，可以换各种大模型、接私有知识库、换各种人设、换声音音色、换数字人形象、等等。

比如把象形换成自己的偶像，然后声音克隆过来，你就可以跟偶像视频聊天了。还比如，可以数字复活已故亲友，和故人说上最后一次话，了却心事。还可以挂载自己的学习知识库，用自己喜欢的人的声音形象，就可以实现定制化的私人教师，让自己喜欢的人教自己知识，应该就不厌学了吧。

不过，也正因为是多模块拼接的，稳定性和实现效果，还是不如一体化（端到端）的效果好，数字人说话的时候嘴有点糊，且也有1秒到2秒的延迟，（当然这也是笔者测试硬件瓶颈）。豆包就是一体化（端到端）的效果，反应快，延迟极低，音色情感控制更好，希望以后有一体化模型开源出来。

**以上，希望对你有帮助。**

如果想了解更多AI大模型本地部署，可以关注**AI专栏**，里面有**各种模型的部署方法和教程。**

[AI大模型本地部署](https://www.zhihu.com/column/c_2020055912639907377)**有问题评论区见。**
