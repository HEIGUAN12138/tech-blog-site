# 如何提升单体springboot的并发数？

- 回答: https://www.zhihu.com/question/650929663/answer/2036368858458612668
- 作者: 阁歌各格隔 (https://www.zhihu.com/people/69-60-45-4-14)
- 我点赞: 2026-07-24 17:55
- 回答发布: 2026-05-09 08:56
- 赞同/评论: 43/5

---

## **单体 SpringBoot 并发数提升：改几个配置，QPS 翻倍**

![](https://pic3.zhimg.com/v2-9ecdea18b122c32ba36fcedd2e5d71aa_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1584' height='1138'></svg>)
SpringBoot 的默认配置就是坑。HikariCP 只有 10 个连接，Tomcat 只有 200 个线程，JVM 堆内存都不指定。这套配置开发机跑跑还行，上生产就是找死。

## **一、数据库连接池，默认的 10 个就是笑话**
默认 10 个连接是个什么概念？

每个请求占用连接 50ms，10 个连接每秒最多处理 200 个请求。QPS 超过 200，请求就开始排队等待连接。

![](https://pic3.zhimg.com/v2-805d9ae08d7786b3b0bdec58e8e8cab6_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1584' height='1172'></svg>)
日志里看到这个错误就是连接池满了：

``HikariPool-1 - Connection is not available, request timed out after 30000ms``
**改配置**：

``spring:
  datasource:
    hikari:
      maximum-pool-size: 50
      minimum-idle: 25
      leak-detection-threshold: 60000``
三个参数够了：

- `maximum-pool-size`：最大连接数，生产环境 50 起步，100 也行
- `minimum-idle`：最少保持多少空闲连接，别让请求来了才建连接
- `leak-detection-threshold`：连接借出去超过1分钟不还，报警
别问为什么是 50，你先改成 50，压测看效果，不够再加。

## **二、Tomcat线程池：200线程真当自己是服务器**
Tomcat 默认 200 线程，看着挺多是吧。

算笔账：每个请求耗时 100ms，200 线程的 QPS 上限是 2000。如果请求耗时 200ms，上限就剩 1000 了。

高并发场景，200 线程根本不够看。

![](https://pic2.zhimg.com/v2-7c6e93eff10a29fb463a17f9ad2016db_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1596' height='1202'></svg>)
**改配置**：

``server:
  tomcat:
    threads:
      max: 800
      min-spare: 100
    max-connections: 10000``
- `threads.max`：工作线程数，8 核 CPU 可以设 200-800，看你内存够不够
- `min-spare`：预热 100 个线程，别让请求来了才创建线程
线程数不是越大越好，每线程占用 1MB 栈空间，800 线程就是 800MB。

## **三、Redis缓存：不缓存就别谈并发**
数据库查询一次几十毫秒，Redis 命中一次零点几毫秒，差了两个数量级。

不用缓存，你的并发上限就是数据库的上限。用缓存，QPS 直接翻几倍。

![](https://pic3.zhimg.com/v2-89cd70f89f9ceb6c905fdd7afb360ec6_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1590' height='1192'></svg>)
**配置**：

``spring:
  redis:
    host: 你的Redis地址
    port: 6379

@SpringBootApplication
@EnableCaching
public class Application { }

@Service
public class UserService {
    @Cacheable(value = "user", key = "#id")
    public User getUserById(Long id) {
        return userRepository.findById(id);
    }
}``
加个`@Cacheable`注解，完事。

## **四、JVM调优：不调就等着OOM**
JVM默认堆内存是物理内存的1/4。8GB服务器，默认堆内存就2GB。新生代老年代一扣，能用的更少。

更坑的是，初始值和最大值不一样，JVM会动态扩容。扩容那一下，应用直接卡死。

![](https://pic1.zhimg.com/v2-288320f1b808e3a7e9eeabdb4df8340c_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1588' height='1194'></svg>)
**配置**：

``java -Xmx2048m -Xms2048m -Xmn1g -XX:+UseG1GC -jar app.jar``
三个参数：

- `-Xmx`和`-Xms`设成一样，禁止动态扩容
- `-Xmn`新生代大小，堆内存的1/3到1/2
- `-XX:+UseG1GC`用G1垃圾收集器

## **五、异步线程池：别让主线程等**
报表生成、批量导出、消息推送，这种耗时任务别在主线程跑。一个请求占用线程10秒，200线程的应用瞬间就没了。

![](https://pic3.zhimg.com/v2-bb3bb565a839117c19853cd40d0ad042_b.jpg)

![](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1580' height='1210'></svg>)
Spring Boot默认的`SimpleAsyncTaskExecutor`，每次执行任务创建新线程，用完就扔。内存直接爆。

配置线程池：

``@Configuration
@EnableAsync
public class AsyncConfig implements AsyncConfigurer {
    public Executor getAsyncExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(10);
        executor.setMaxPoolSize(20);
        executor.setQueueCapacity(100);
        executor.initialize();
        return executor;
    }
}

@Async
public void generateReport(Long userId) {
    // 耗时操作
}``
加个`@Async`，任务扔线程池跑，主线程立马释放。

## **总结**
按优先级来：

- **连接池**：改成50
- **Tomcat线程**：改成800
- **Redis缓存**：加上
- **JVM**：堆内存固定
- **异步线程池**：耗时任务别堵主线程
别整花里胡哨的，先把基础配置改对。连接池10个、线程200个、JVM不指定，这不是省钱，是找死。
