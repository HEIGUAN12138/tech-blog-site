# 对于springboot

> 来源：https://blog.csdn.net/safsdfooo/article/details/157218846  
> 发布：2026-01-21 22:30:00  
> 标签：spring boot、后端、java  
> 阅读：67

1.工程领域，如何创建一个springboot，选择合适的依赖。

2.springboot的最大特性的认识

我们知道，有了spring的出现，java的bean就可以ioc，控制反转了，我们创建bean只用关注业务需要的字段就可以了。为什么需要springboot。那就要说到springboot的最大的特点了。我们去官网里看，他核心位置，也是在说feature，也就是特点。

1.springboot使用yaml文件，作为配置文件，他和spring的xml处理配置文件的，处理的内容是一样的，但是yaml语言格式更优雅。

2.springboot可以一键启动，他内部引入了依赖，就会自动检测一来，给配置以默认值。不用在花太多时间给依赖，了解依赖的工作原理，配置合适的值。

3.springboot继承了tomcat，可以打包成一个jar包，和war包，放在tomcat里运行一样的效果。

那springboot是这样的特点，如何实现这些特点的。

3.springboot底层代码的实现

1.springboot如何实现自动配置

2.springboot如何实现让main方法启动web项目的

3.spring的启动流程是啥样的

4.如何自定义一个springboot的starter

4.springboot的工程应用领域，需要做哪些事。

1.多配置几个yaml作为多环境配置

2.yaml需要配置什么内容，才让springboot启动

3.springboot中如何让一个bean在另一个bean之前执行。
