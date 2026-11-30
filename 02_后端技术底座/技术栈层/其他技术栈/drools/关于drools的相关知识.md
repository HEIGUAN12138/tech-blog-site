# 关于drools的相关知识

> 来源：https://blog.csdn.net/safsdfooo/article/details/158658725  
> 发布：2026-03-04 22:30:00  
> 标签：java  
> 阅读：439

这篇文章，主题有两个

1.理解使用drools的使用场景

2.理解使用drools这个技术栈的主要要掌握哪些领域

业务场景：

当我们需要根据业务不同，频繁要改一个controller的service的ifelse的时候，我们想实时的修改，可以写在drools提供的文件里。

从掌握技术栈的角度去理解

1.springboot接入drools要做哪些配置

2.一个简单的demo完整流程，认识drools和核心主体

简介：

所谓的drools，就是处理ifelse的流程，把这个流程给用一个类，里面的成员变量给抽象出来。

然后使用drools提供的文件的语法，把类映射上去，然后在文件里写逻辑。和结果

根据你的主题和思路，我来帮你整理一篇关于 **Drools 技术栈理解与应用场景** 的文章框架和核心内容。这篇文章将围绕两个主题展开，并结合你提到的业务场景和技术掌握角度进行详细阐述。

---

## 深入理解 Drools：从场景到技术栈的全面解析

### 引言

在软件开发中，业务逻辑的频繁变更一直是开发团队的痛点。传统的 `if-else` 硬编码方式不仅维护成本高，而且无法实现实时修改。Drools 作为一款强大的规则引擎，正是为了解决这一问题而生。本文将围绕两个核心主题展开：

1. Drools 的使用场景

   ：为什么我们需要规则引擎？
2. Drools 技术栈的核心掌握领域

   ：如何从零开始落地使用 Drools？

---

### 第一部分：Drools 的使用场景——当 `if-else` 成为负担

#### 1.1 传统编码的痛点

想象一个典型的业务场景：一个电商系统的订单折扣计算逻辑。

```java
@RestController
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/calculate")
    public Result calculate(Order order) {
        // 传统的 if-else 逻辑
        if (order.getAmount() > 1000 && "VIP".equals(order.getUserType())) {
            // 折扣逻辑 A
        } else if (order.getAmount() > 500 && order.isFirstPurchase()) {
            // 折扣逻辑 B
        } else if (/* 又一新需求 */) {
            // 需要修改代码、编译、重启
        }
        // ... 更多 else if
        return orderService.calculate(order);
    }
}
```

**问题所在：**

- 频繁修改

   ：业务每调整一次规则，开发就得改一次代码。
- 发布成本高

   ：修改后需要编译、打包、重启服务，影响用户体验。
- 逻辑复杂难维护

   ：随着业务发展，if-else

    会变得臃肿不堪。

#### 1.2 Drools 的解决方案

Drools 允许我们将这些业务规则从 Java 代码中抽离出来，写在特定的规则文件（`.drl` 文件）中。当规则变更时，只需修改规则文件，无需重启服务即可实时生效。

**核心思想：** 将业务决策逻辑与应用程序代码解耦，实现 **“将决策从代码中解放出来”**。

---

### 第二部分：从技术栈角度掌握 Drools

要熟练使用 Drools，我们需要从以下三个层次逐步深入。

#### 2.1 Spring Boot 集成 Drools 的配置

首先，我们需要将 Drools 融入到 Spring Boot 的生态中。

##### 2.1.1 Maven 依赖

在 `pom.xml` 中引入 Drools 的核心依赖：

```xml
<dependency>
    <groupId>org.droolsgroupId>
    <artifactId>drools-coreartifactId>
    <version>7.73.0.Finalversion>
dependency>
<dependency>
    <groupId>org.droolsgroupId>
    <artifactId>drools-compilerartifactId>
    <version>7.73.0.Finalversion>
dependency>
<dependency>
    <groupId>org.droolsgroupId>
    <artifactId>drools-decisiontablesartifactId>
    <version>7.73.0.Finalversion>
dependency>
<dependency>
    <groupId>org.kiegroupId>
    <artifactId>kie-springartifactId>
    <version>7.73.0.Finalversion>
dependency>
```

##### 2.1.2 核心配置类

创建一个配置类，用于构建 `KieContainer`（规则引擎的容器）。

```java
@Configuration
public class DroolsConfig {

    private static final String RULES_PATH = "rules/"; // 规则文件存放目录

    @Bean
    public KieFileSystem kieFileSystem() throws IOException {
        KieFileSystem kieFileSystem = getKieServices().newKieFileSystem();
        // 加载 resources/rules/ 目录下的所有规则文件
        ResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        Resource[] resources = resolver.getResources("classpath*:" + RULES_PATH + "**/*.*");
        for (Resource resource : resources) {
            kieFileSystem.write(ResourceFactory.newClassPathResource(RULES_PATH + resource.getFilename(), "UTF-8"));
        }
        return kieFileSystem;
    }

    @Bean
    public KieContainer kieContainer() throws IOException {
        KieServices kieServices = getKieServices();
        KieRepository kieRepository = kieServices.getRepository();
        kieRepository.addKieModule(kieRepository::getDefaultReleaseId);

        KieModule kieModule = kieServices.newKieModule(kieFileSystem()::getKieModuleMetaData);
        KieBuilder kieBuilder = kieServices.newKieBuilder(kieModule).buildAll();

        return kieServices.newKieContainer(kieRepository.getDefaultReleaseId());
    }

    @Bean
    public KieBase kieBase() throws IOException {
        return kieContainer().getKieBase();
    }

    @Bean
    public KieSession kieSession() throws IOException {
        return kieContainer().newKieSession();
    }

    private KieServices getKieServices() {
        return KieServices.Factory.get();
    }
}
```

#### 2.2 一个完整的 Demo 流程

理解了配置之后，我们通过一个简单的示例来认识 Drools 的核心主体。

##### 2.2.1 定义事实（Fact）—— 数据模型

在 Drools 中，参与规则判断的 Java 对象被称为 **Fact（事实）**。这就是你提到的"把流程用类成员变量抽象出来"。

```java
// 订单类
public class Order {
    private Double amount;      // 订单金额
    private String userType;     // 用户类型 (普通, VIP)
    private boolean firstPurchase; // 是否首次购买
    private Double discount;     // 计算后的折扣

    // getters and setters 省略...
}

// 结果类，用于封装输出
public class CalculationResult {
    private String message;
    private Double finalAmount;
    // getters and setters...
}
```

##### 2.2.2 编写规则文件（.drl）

在 `resources/rules/` 目录下创建 `orderDiscount.drl` 文件。这是 Drools 的核心，它将 Java 类的成员变量映射到了规则语法中。

```drl
package rules.order

import com.example.droolsdemo.entity.Order
import com.example.droolsdemo.entity.CalculationResult

// 规则1：VIP用户且订单金额大于1000，打8折
rule "VIP user high amount discount"
    when
        $order: Order(amount > 1000, userType == "VIP")
    then
        $order.setDiscount(0.8);
        System.out.println("应用规则：VIP用户高额折扣");
end

// 规则2：首次购买用户，打9折
rule "First purchase discount"
    when
        $order: Order(firstPurchase == true, amount > 500)
    then
        $order.setDiscount(0.9);
        System.out.println("应用规则：首次购买折扣");
end

// 规则3：默认规则，无折扣
rule "Default discount"
    when
        $order: Order(discount == null)
    then
        $order.setDiscount(1.0);
        System.out.println("应用规则：无折扣");
end
```

##### 2.2.3 在 Service 中使用 KieSession

在业务代码中，我们将 Fact 对象插入到 KieSession 中，触发规则执行。

```java
@Service
public class OrderRuleService {

    @Autowired
    private KieSession kieSession;

    @Autowired
    private KieBase kieBase;

    public CalculationResult calculate(Order order) {
        CalculationResult result = new CalculationResult();

        try {
            // 1. 将事实对象插入到工作内存中
            kieSession.insert(order);
            kieSession.insert(result);

            // 2. 触发所有规则
            kieSession.fireAllRules();

            // 3. 根据规则计算的结果，处理业务逻辑
            if (order.getDiscount() != null) {
                double finalAmount = order.getAmount() * order.getDiscount();
                result.setFinalAmount(finalAmount);
                result.setMessage("计算成功，折扣为：" + order.getDiscount());
            }

        } finally {
            // 4. 释放资源
            kieSession.dispose();
        }

        return result;
    }
}
```

##### 2.2.4 Controller 调用

```java
@RestController
@RequestMapping("/order")
public class OrderController {

    @Autowired
    private OrderRuleService orderRuleService;

    @PostMapping("/calculate")
    public Result calculate(@RequestBody Order order) {
        CalculationResult result = orderRuleService.calculate(order);
        return Result.success(result);
    }
}
```

#### 2.3 Drools 的核心主体认知

通过上面的 Demo，我们可以总结出 Drools 的核心主体：

1. Fact（事实）

   ：你提到的"类成员变量"。它们是规则判断的数据来源，是普通的 Java Bean。
2. Rule（规则）

   ：定义在 .drl

    文件中的业务逻辑。由 when

   （条件）和 then

   （动作）两部分组成。
3. KieSession（会话）

   ：与规则引擎交互的桥梁。我们通过它将 Fact 插入引擎，并触发规则执行。
4. Working Memory（工作内存）

   ：Fact 对象存放的地方，规则引擎在这里进行模式匹配。
5. Production Memory（生产内存）

   ：规则存放的地方。

---

### 第三部分：总结与展望

#### 3.1 核心观点回顾

- 使用场景

   ：Drools 完美解决了业务逻辑频繁变动导致的代码修改和重启问题。它将 if-else

    这种"易变"的逻辑从 Java 代码中剥离出来，放入规则文件中实现"实时可配"。
- 技术栈掌握

   ：
   - 基础层

      ：掌握 Spring Boot 集成配置（依赖、KieContainer、KieSession）。
   - 应用层

      ：掌握 Fact 对象设计、.drl

       规则文件语法（when

      、then

      、条件约束）。
   - 核心层

      ：理解工作内存、规则匹配、规则冲突解决策略（如 salience、agenda-group）等高级概念。

#### 3.2 结语

你最初的总结非常到位：**“Drools 就是处理 if-else 的流程，把流程用类成员变量抽象出来，然后使用 Drools 提供的文件语法把类映射上去。”**

从技术栈角度，掌握 Drools 就是掌握这套"映射"机制和"执行"环境。当你的业务规则变得复杂，甚至需要业务人员直接维护时，Drools 的价值就会更加凸显。

```

```
