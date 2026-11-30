# springboot -lite总结

> 来源：https://blog.csdn.net/safsdfooo/article/details/155035698  
> 发布：2025-11-20 14:18:25  
> 标签：spring boot、后端、java  
> 阅读：159

springboot

springboot是处理配置和框架的一个集成的这么一个东西

第一重要的点：

他的本质是一种java可以集成各种技术栈的这么一个平台，充分发挥pom依赖的作用。

第二重要的点是，

项目可以有一个标准化的项目构建方法

比方说yaml用来存储和mysql，redis的连接信息

config包存配置信息

util包存工具类

第三重要的点是

springboot的特性

1.比方说版本依赖，不用写依赖号

2.整合了spring，springmvc，mybatis这些配置，自动装配，

更深层次的不止这些技术栈，其他的，只要扫描到了依赖，就自动配置了

3.其他的，还有可以提供拓展点，让springboot起来，必须有一些东西之类的特质、

其实常用的就是，可以快速启动项目。只要配置了h2数据库，一键就可以启动了
