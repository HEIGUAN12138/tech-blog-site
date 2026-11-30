我们看一个基础的前端文件夹结构

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/544e19b0ee234916aa7f6f238b5805a5.png)
这里我们对架子一点一点分析
理解前端架子
我们分阶段理解

1.理解构建技术栈的技术--npm
2.理解打包的技术栈--webpack


1.理解前端代码所需要的技术栈，是如何


当我们执行npm install
的时候
会发生两件事

1.由package.json生成package-lock.json
2.生成node_modules这个文件夹

这里需要注意的一点
对于maven，我们引入一个pom文件就会拉取对应的依赖去进行构建

但是对于npm和package.json这个，
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/cbc5c8ce5a86412cb3995e39be8e0dbd.png)
他比较坑，没说具体的版本

等到npm拉取依赖以后，在确定具体的版本。
