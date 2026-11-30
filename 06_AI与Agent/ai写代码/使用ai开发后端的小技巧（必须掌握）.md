# 使用ai开发后端的小技巧（必须掌握）

> 来源：https://blog.csdn.net/safsdfooo/article/details/165878269  
> 发布：2026-09-18 14:45:03  
> 标签：后端  
> 阅读：320

使用ai开发后端的小技巧

我们知道，在把握开发业务功能的时候

如果不涉及中间件，锁，这些技术栈，简单的crud

我们要梳理，整体数据流转的情况

在保证数据流转的情况，合理

写对应的代码就好了

但是这个中间，还有一个坑，就是原有文件夹结构的

就是，尽量使用原项目的依赖，工具类

权限等

这个要在指挥ai写代码的时候，把这些要求给加上去

在使用中间件的时候

也要让ai了解到架构信息

分布式jar包分布情况等信息

在然后使用util工具类提供的公共方法

来实现业务功能

### 1. 先让 AI 读项目，不要先让它写代码

给 AI 的任务顺序应该是：

1. 先读目录结构、分层规范、依赖版本。
2. 找项目里最相似的一个模块，让它模仿。
3. 梳理数据流转：
   Controller -> DTO -> Service -> Mapper/DAO -> DB -> VO
4. 明确事务、权限、异常、日志、返回包装。
5. 再输出实现方案、文件清单、SQL。
6. 确认后再逐文件生成代码。

关键提示词：

> 不要新增依赖，不要造新工具类。优先复用原项目已有的 Util、Service、权限注解、统一返回、异常处理、分页方式。先找到项目里最相似的模块，按它的风格实现。

### 2. 给 AI 的上下文要包含这些

至少让它知道：

- 技术栈：Spring Boot 版本、MyBatis/MyBatis-Plus、JDK 版本。
- 模块划分：xxx-api

   、xxx-service

   、xxx-dao

   、xxx-common

   。
- 包结构：controller、service、impl、mapper、entity、dto、vo。
- 统一返回：比如 R

   、Result

   。
- 异常：比如 BizException

   、ServiceException

   。
- 权限：比如 @PreAuthorize("@ss.hasPermi('order:list')")

   。
- 工具类：BeanCopyUtils

   、DateUtils

   、SecurityUtils

   、RedisCache

   。
- 数据权限、租户、逻辑删除、审计字段。
- 中间件封装：Redis、MQ、ES、定时任务、分布式锁。

### 3. 简单 CRUD 也要说清楚这些约束

即使是 CRUD，也要让 AI 处理：

- 参数校验：@Valid

   、@NotNull

   。
- 权限注解。
- 分页、排序、模糊查询。
- 唯一性校验。
- 逻辑删除。
- 事务边界。
- DTO/VO 转换。
- 统一异常和返回。
- 日志格式。
- 不要 Controller 写业务。

可以这样下指令：

> 实现订单 CRUD。Controller 只做参数校验和调用 Service；Service 负责业务、事务、权限校验；Mapper 只做数据访问。复用 `OrderConvert`、`BeanCopyUtils`、`PageUtils`。返回统一用 `R`，异常抛 `BizException`。不要引入新依赖。

### 4. 涉及中间件时，必须让 AI 了解架构

中间件场景不能只说“用 Redis 加锁”。

要告诉 AI：

- Redis 是单机、哨兵还是集群？
- 项目里有没有 RedisLockUtil

   、RedisCache

   ？
- Key 命名规范是什么？
- 锁超时、重试、释放怎么做？
- MQ 是 RocketMQ、RabbitMQ 还是 Kafka？
- Topic、Tag、生产者、消费者封装在哪？
- 分布式事务用 Seata 还是本地消息表？
- 服务是单体、微服务？二方包怎么分布？RPC 接口在哪个 jar？

提示词示例：

> 涉及 Redis 锁时，复用现有 `RedisLockUtil`，不要直接操作 `RedisTemplate`。Key 按 `业务:租户:ID` 规范。获取失败抛 `BizException`。涉及 MQ 时，使用现有 `MQProducer.send(topic, tag, msg)`，消费端要幂等。

### 5. 让 AI 输出“影响面”，而不是一上来给全量代码

要求它先给：

- 新增哪些文件。
- 修改哪些文件。
- 需要哪些权限点。
- 需要哪些 SQL / 索引。
- 是否涉及 Redis Key、MQ Topic、配置项。
- 兼容性和回滚风险。

然后再让它输出 diff 或分文件代码。

### 6. 常见坑

- AI 幻觉出不存在的工具类和方法。
- 引入项目没有的依赖。
- 忽略原项目权限、租户、逻辑删除。
- 重复造分页、返回、异常、Bean 拷贝。
- Controller 里堆业务逻辑。
- Redis 锁粒度和超时乱写。
- MQ 不考虑幂等、重试、死信。
- 不区分 Spring Boot 2/3、javax/jakarta

   。
- 改坏公共类、公共配置。

### 7. 一个可复制的提示词模板

```text
你是资深后端，请先阅读项目上下文，不要直接写代码。

技术栈：Spring Boot + MyBatis-Plus + Redis + MQ
模块：xxx-api / xxx-service / xxx-dao / xxx-common
规范：controller -> service -> mapper -> entity/dto/vo
统一返回：R
异常：BizException
权限：@PreAuthorize("@ss.hasPermi('xxx:yyy:list')")
工具类：BeanCopyUtils、DateUtils、SecurityUtils、RedisCache

任务：实现 XXX 的 CRUD。
数据流：Controller 参数校验 -> Service 业务/事务/权限 -> Mapper -> DB -> VO。

约束：
1. 不新增依赖。
2. 优先复用现有 Util、Service、权限、返回、异常、分页。
3. 遵循原包结构和命名。
4. 先找相似模块模仿。
5. 涉及 Redis/MQ 时，使用现有封装，说明 Key、Topic、幂等和异常处理。
6. 先输出方案、文件清单、SQL、影响面，等我确认后再写代码。
```

一句话总结：**让 AI 写业务前，先让它成为“这个项目的人”；把数据流转、目录结构、依赖工具、权限、中间件架构都喂清楚，它才会写出能合并的代码。**
