# 对于java执行环境与执行过程--简单demo化理解

> 来源：https://blog.csdn.net/safsdfooo/article/details/157615161  
> 发布：2026-02-01 17:49:13  
> 标签：java、开发语言  
> 阅读：390

### jar包运行机制的基本流程模型demo

本文的目的是对java的执行流程做一份基本认识模型

这个做不到绝对的精准，如果要时刻照顾细节，就没法形成认识模型了。

这个核心的流程是这几部

1.把.java文件加载到类加载器当中

2.线程执行的时候，运行时数据区

3.运行时数据区，GC的时候，相关的概念

4.JVM检测和调优思路

正好，我们以一个springboot为例。当我们在启动运行的时候。

1.maven里的所有依赖，还想项目中的文件，都会被加载到java源码编译器，变成.class文件。

2.然后被4个类加载器，加上双亲委派机制，这些机制，一步一步的解析.java文件。

然后类装载到内存里。

3.然后在运行时数据区，创造环境，让线程来执行来调用内存，了解gc机制，在消灭内存。java的好处就是可以有gc自动回收内存，直接专注于业务，不用管理内存了。

这个中间还有很多点可以挖，这篇文章，先做一个总览。

这样的话，一个基本的demo。来了解和认识，一个springboot在运行时候，实际都会发生什么事情。

从刚开始的时候，到运行的时候

我提供一个简化的JVM运行流程模型demo，帮助你理解Java程序执行的基本流程。

## Java程序执行流程简化模型

### 一、核心执行流程概览

```
.java文件 → 编译 → .class文件 → 类加载 → JVM内存 → 线程执行 → GC回收
```

### 二、详细流程模型

#### 阶段1：编译阶段

```java
// User.java (源代码)
public class User {
    private String name;

    public void sayHello() {
        System.out.println("Hello, " + name);
    }
}

// 通过javac编译后生成 User.class (字节码文件)
// 字节码结构：
// 魔数CAFEBABE + 版本号 + 常量池 + 方法表 + 属性表
```

#### 阶段2：类加载阶段（简化版双亲委派模型）

```java
/**
 * 类加载器层级结构：
 * 1. Bootstrap ClassLoader (C++实现，加载JAVA_HOME/lib下的核心类)
 * 2. Extension ClassLoader (加载JAVA_HOME/lib/ext下的扩展类)
 * 3. Application ClassLoader (加载classpath下的应用类)
 * 4. Custom ClassLoader (自定义类加载器)
 *
 * 双亲委派流程：自底向上检查，自顶向下尝试加载
 */
public class SimplifiedClassLoaderDemo {
    // 1. 用户请求加载User类
    // 2. ApplicationClassLoader检查父加载器
    // 3. ExtensionClassLoader检查父加载器
    // 4. BootstrapClassLoader尝试加载
    // 5. 父加载器加载失败，子加载器尝试
}
```

#### 阶段3：运行时数据区（简化模型）

```java
public class RuntimeMemoryModel {
    /**
     * JVM内存区域划分（简化）：
     *
     * 1. 方法区 (Method Area)
     *    - 存储类信息、常量、静态变量
     *    - 所有线程共享
     *
     * 2. 堆 (Heap) - GC主要区域
     *    - 存放对象实例
     *    - 新生代 (Eden + S0 + S1)
     *    - 老年代
     *
     * 3. 栈 (Stack) - 每个线程私有
     *    - 局部变量表
     *    - 操作数栈
     *    - 动态链接
     *    - 方法出口
     *
     * 4. 程序计数器 (PC Register)
     *    - 当前线程执行的字节码行号
     *
     * 5. 本地方法栈 (Native Method Stack)
     */
}
```

#### 阶段4：线程执行模型

```java
public class ThreadExecutionDemo {
    public static void main(String[] args) {
        // 1. JVM创建main线程
        // 2. 为main线程分配栈空间
        // 3. 将main方法压入栈帧

        User user = new User();  // 在堆中创建对象，栈中存放引用

        // 执行过程：
        // 4. 程序计数器指向当前执行位置
        // 5. 操作数栈存放临时数据
        // 6. 局部变量表存放局部变量
        // 7. 动态链接指向方法区的方法引用
    }
}
```

#### 阶段5：SpringBoot启动流程简化模型

```java
public class SpringBootStartupModel {
    /**
     * SpringBoot启动核心步骤：
     *
     * 1. 加载依赖的jar包
     *    - Maven/Gradle依赖 → .class文件
     *
     * 2. 类加载器加载Spring核心类
     *    - SpringApplication
     *    - 各种Configuration类
     *
     * 3. 初始化Spring容器
     *    - 创建ApplicationContext
     *    - 扫描@Component注解
     *    - 创建BeanDefinition
     *
     * 4. 依赖注入
     *    - @Autowired注入
     *    - Bean生命周期管理
     *
     * 5. 启动内嵌Web服务器
     *    - Tomcat/Jetty启动
     *    - 端口监听
     *
     * 6. 请求处理
     *    - DispatcherServlet分发请求
     *    - Controller处理业务
     */
}
```

#### 阶段6：GC回收机制（简化模型）

```java
public class GCSimplifiedModel {
    /**
     * 垃圾回收基本流程：
     *
     * 1. 对象创建在Eden区
     *
     * 2. Eden区满时触发Minor GC
     *    - 标记存活对象
     *    - 存活对象移到Survivor区
     *    - 清空Eden区
     *
     * 3. Survivor区对象年龄增长
     *    - 年龄达到阈值(默认15) → 老年代
     *
     * 4. 老年代满时触发Full GC
     *    - 标记-清除-整理
     *    - STW(Stop The World)暂停
     *
     * 5. 回收算法：
     *    - 新生代：复制算法
     *    - 老年代：标记整理算法
     */
}
```

### 三、可视化执行流程图

```
启动命令
    ↓
java -jar app.jar
    ↓
JVM初始化
    │
    ├─ 创建JVM实例
    ├─ 分配内存区域
    └─ 创建主线程
    ↓
类加载阶段
    │
    ├─ 加载rt.jar (Bootstrap)
    ├─ 加载ext扩展包
    ├─ 加载应用类
    └─ 验证、准备、解析
    ↓
执行main方法
    │
    ├─ 创建栈帧
    ├─ 创建Spring容器
    ├─ 扫描Bean
    └─ 依赖注入
    ↓
启动Web服务器
    │
    ├─ 创建线程池
    ├─ 监听端口
    └─ 等待请求
    ↓
处理请求
    │
    ├─ 创建线程
    ├─ 分配栈内存
    ├─ 执行Controller
    └─ GC回收内存
    ↓
关闭JVM
    └─ 释放所有资源
```

### 四、关键概念速查表

| 阶段 | 主要组件 | 核心功能 | 类比 |
|---|---|---|---|
| 编译 | javac | .java → .class | 翻译官 |
| 加载 | ClassLoader | 加载.class到内存 | 搬运工 |
| 内存 | 堆/栈 | 存储数据/执行指令 | 仓库/工作台 |
| 执行 | 执行引擎 | 解释/编译字节码 | 生产线 |
| GC | 垃圾收集器 | 回收无用内存 | 清洁工 |
| 监控 | JVM工具 | 性能监控调优 | 仪表盘 |

### 五、实践建议

1. 学习路径

   ：先理解这个简化模型，再逐步深入研究每个模块
2. 调试工具

   ：使用jvisualvm、jconsole观察JVM运行状态
3. 内存分析

   ：使用MAT、jmap分析堆内存
4. 性能调优

   ：从GC日志开始，逐步调整堆大小、GC策略

这个简化模型虽然省略了很多细节，但能够帮助你建立JVM执行的完整认知框架。实际工作中，你可以基于这个框架，针对特定问题进行深入研究和优化。
