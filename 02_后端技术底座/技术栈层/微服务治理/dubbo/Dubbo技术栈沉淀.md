# Dubbo技术栈沉淀

> 来源：https://blog.csdn.net/safsdfooo/article/details/160631732  
> 发布：2026-04-29 17:17:42  
> 标签：dubbo  
> 阅读：377

作为开发者，我们应该理解，和认识dubbo的哪些特征，

才算了解和使用Dubbo

这篇写的不是特别深刻，回头在写一篇深刻一点的

1.dubbo是什么

2.dubbo如何引入，配置到springboot，有哪些领域dubbo可以配置

3.在代码层面，应该如何配置dubbo

要理解和使用 Dubbo，可以从以下三个核心问题入手：它是什么、如何配置、以及如何通过代码实现服务调用。下面是一个清晰的路线图，将概念、配置和编码实践串联起来。

#### 1. Dubbo是什么：一个高性能的RPC与服务治理框架

简单来说，Dubbo是一个用于构建微服务或分布式应用的Java框架。它解决的核心问题是**让一台服务器上的程序能够像调用本地方法一样，去调用另一台服务器上的程序**，这被称为RPC。

除了基础的远程调用，Dubbo还提供了丰富的服务治理能力，主要包括：

- 服务自动发现与注册

   ：服务提供者启动后会自动注册到注册中心（如Zookeeper、Nacos），消费者从注册中心动态获取服务地址，无需写死IP。
- 智能负载均衡

   ：当服务提供者有多个实例时，Dubbo内置了加权随机、轮询、最少活跃调用等策略来分发请求。
- 集群容错

   ：提供了失败重试、快速失败、失败安全等多种容错策略，提升系统局部故障时的可用性。
- 高度可扩展

   ：基于微内核+插件化的SPI机制，你可以方便地扩展协议、序列化、路由等核心组件。

#### 2. 如何引入与配置Dubbo：重点在集成Spring Boot

在现代Spring Boot项目中，引入Dubbo非常方便。你只需要添加对应的"Starter"依赖，并在配置文件（如`application.yml`）中进行核心配置。

##### 如何引入

在`pom.xml`中，你需要引入一个核心Starter，以及一个与你选择的注册中心和配置中心对应的Starter。

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.apache.dubbogroupId>
            <artifactId>dubbo-bomartifactId>
            <version>3.3.0version>
            <type>pomtype>
            <scope>importscope>
        dependency>
    dependencies>
dependencyManagement>

<dependencies>

    <dependency>
        <groupId>org.apache.dubbogroupId>
        <artifactId>dubbo-spring-boot-starterartifactId>
    dependency>

    <dependency>
        <groupId>org.apache.dubbogroupId>
        <artifactId>dubbo-nacos-spring-boot-starterartifactId>
    dependency>
dependencies>
```

##### 有哪些领域可以配置

Dubbo的配置项非常丰富，主要用于定义应用、注册中心、协议和服务的核心行为。在`application.yml`中，主要集中在`dubbo`前缀下。

```yaml
dubbo:
  application:
    name: dubbo-demo-provider    # 应用名，必填
  registry:
    address: nacos://127.0.0.1:8848  # 注册中心地址，必填
  protocol:
    name: tri                      # 协议名称，推荐使用tri，性能好且兼容gRPC
    port: 50051                    # 监听端口
  provider:
    timeout: 3000                  # 服务级别默认超时时间
    retries: 1                     # 失败重试次数
  consumer:
    check: false                   # 启动时是否检查依赖的服务提供者
```

#### 3. 代码层面如何配置：核心注解是 `@DubboService` 和 `@DubboReference`

在编码层面，主要使用两个核心注解来发布和引用服务。

##### 步骤一：定义服务接口

首先，定义一个标准的Java接口，这个接口需要被服务提供者和消费者共享（通常放在一个独立的`api`模块中）。

```java
package com.example.dubbo.api;

public interface DemoService {
    String sayHello(String name);
}
```

##### 步骤二：服务提供者实现并暴露服务

在服务提供者一方，实现上述接口，并使用`@DubboService`注解将其暴露为Dubbo服务。

```java
package com.example.dubbo.provider;

import com.example.dubbo.api.DemoService;
import org.apache.dubbo.config.annotation.DubboService;
import org.springframework.stereotype.Component;

// @DubboService注解会将此Bean发布为一个Dubbo服务
@DubboService
@Component
public class DemoServiceImpl implements DemoService {
    @Override
    public String sayHello(String name) {
        return "Hello " + name;
    }
}
```

##### 步骤三：服务消费者引用并调用服务

在服务消费者一方，使用`@DubboReference`注解注入远程服务代理，然后就可以像调用本地方法一样直接调用。

```java
package com.example.dubbo.consumer;

import com.example.dubbo.api.DemoService;
import org.apache.dubbo.config.annotation.DubboReference;
import org.springframework.stereotype.Component;

@Component
public class Task {
    // @DubboReference注解会创建一个远程调用的代理对象
    @DubboReference
    private DemoService demoService;

    public void doSomething() {
        // 像调用本地方法一样调用远程服务
        String result = demoService.sayHello("World");
        System.out.println("Dubbo Remote Result: " + result);
    }
}
```

##### 启动类

最后，别忘了在Spring Boot启动类上加上`@EnableDubbo`注解，以启用Dubbo的注解驱动功能。

```java
@SpringBootApplication
@EnableDubbo
public class ProviderApplication {
    public static void main(String[] args) {
        SpringApplication.run(ProviderApplication.class, args);
    }
}
```

#### 进阶：版本号与分组

在生产环境中，为了平滑升级或服务隔离，`版本号`和`分组`是必不可少的概念。通过它们，你可以唯一地确定一个服务。

- **版本隔离**：当服务需要升级但不兼容时，可以为新老服务设置不同的`version`。

   - 提供者

      : @DubboService(version = "2.0.0")
   - 消费者

      : @DubboReference(version = "2.0.0")
- **分组隔离**：用于区分同一接口的不同业务实现，例如同一个服务的多个机房或测试环境。

   - 提供者

      : @DubboService(group = "beijing")
   - 消费者

      : @DubboReference(group = "beijing")

如果不指定，Dubbo会默认使用空字符串作为`group`和`version`。
