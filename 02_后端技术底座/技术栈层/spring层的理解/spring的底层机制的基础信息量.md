# spring的底层机制的基础信息量

> 来源：https://blog.csdn.net/safsdfooo/article/details/161341171  
> 发布：2026-05-23 14:57:21  
> 标签：spring、java、后端  
> 阅读：416

本文章沉淀一下对spring这个技术栈，需要了解的信息。

这篇文章，介绍一下，spring的底层的核心机制

1.spring对bean生命阶段的影响，也就是bean生命周期的全流程机制

2.spring内部由哪些概念最好了解一下，beanfactory和applicationcontent的关系

这里用口语化的方式

ioc的过程：

1.使用注解，将类注册到spring容器当中

di的过程：

2.spring一般调用无参构造器，构造出来一个空对象（这里可以控制）

3.属性填充，将对象里的成员变量赋值，初始值，一般数据类型默认，引用数据类型为null（这里引入三级依赖循环）

spring的核心机制

4.回调spring容器的接口，aware方法，让可以使用application的方法（）

5.beanpostprocessor回调之前的阶段

6.初始化阶段

7.beanpostproceessor之后的阶段

8.注册desctruction接口

9.bean正常使用

销毁阶段：

10.disposablebean处理

11.自定义estorymethod处理

这个就是一个全过程了。

我们可以看到，对于一个类注册到spring容器，到di使用，中间提供了丰富的钩子，供操作。

### 这里做一下详细的解释：

### 一、整体认知：Spring 的核心就是 **管理对象** + **增强对象**

你用的注解（`@Component`、`@Autowired`、`@Transactional` 等）只是声明，真正干活的是 Spring 容器内部的 **Bean 生命周期** 和一系列 **后处理器**。

换句话说：

> 你把一个类交给 Spring，它帮你 `new`、填属性、回调接口、做代理、初始化、销毁……中间留了一堆“钩子”，让你能插手改行为。

这就是它底层最核心的机制。

---

### 二、Bean 的完整“从生到死”流程（你列的那个顺序很对）

我按你的口语化版本，补全几个关键点：

#### 1. 注册（把类告诉 Spring）

- 用 @Component

    / @Service

    / @Bean

    等。
- 底层：BeanDefinition

    对象（描述一个 bean 的元数据：类名、作用域、是否懒加载、依赖关系…）被解析并放进 BeanDefinitionRegistry

   。

#### 2. 创建实例（绕不开的构造器）

- 默认调用 无参构造器

   ，得到一个“原始空对象”（比如 UserService@1234

   ，里面的属性全是 null 或默认值）。
- 你也可以用 @Autowired

    标注有参构造器，Spring 会用它来创建。

#### 3. 属性填充（DI 的核心）

- 这一步就是 依赖注入

   ：
   - @Autowired

       / @Resource

       / @Value

       等在这里处理。
   - 如果是引用类型，Spring 会从容器里找到（或创建）依赖的 bean，然后通过反射 set

       或者直接 Field.set()

       赋值。
- 循环依赖问题

   就发生在这个阶段 —— 你提到了“三级依赖循环”，这是 Spring 解决循环依赖的关键。

> 小插曲：为什么需要三级缓存？
>
>
> - 一级：singletonObjects
>
>    （成品 bean）
> - 二级：earlySingletonObjects
>
>    （半成品，还没填充属性，但已暴露引用）
> - 三级：singletonFactories
>
>    （用来生成早期代理对象
>
>    的工厂）
>
>
> 当 A 依赖 B，B 又依赖 A 时：
>
>
> 1. A 实例化 → 放入三级缓存。
> 2. A 填充属性时发现需要 B → 去创建 B。
> 3. B 实例化 → 填充属性时发现需要 A → 从三级缓存拿到 A 的早期引用（如果 A 需要 AOP，这里会生成代理）。
> 4. B 完成注入 → 变成成品放到一级缓存。
> 5. A 继续完成注入 → 也变成成品。
>
>
> **只有单例、非构造器注入的循环依赖才能解决**。构造器循环依赖直接抛异常。

#### 4. Aware 回调（让 Bean 感知容器）

- 如果你的 bean 实现了 ApplicationContextAware

   、BeanNameAware

   、BeanFactoryAware

    等，Spring 会调用对应方法，把容器、自己的名字、BeanFactory 传给你。
- 你就能在 bean 内部用 applicationContext.getBean()

    了。

#### 5. BeanPostProcessor 前置处理（postProcessBeforeInitialization）

- 这是一个全局的钩子，会在 初始化之前

    对每个 bean 做加工。
- 比如 @Autowired

    注解的解析其实就依赖了 AutowiredAnnotationBeanPostProcessor

   （实际发生在属性填充阶段，但原理类似）。
- 你可以在这里返回一个代理对象，替换掉原来的 bean。

#### 6. 初始化阶段

- 两种常见方式：
   - 实现 InitializingBean

       接口的 afterPropertiesSet()

       方法。
   - 使用 @PostConstruct

      （底层也是通过 CommonAnnotationBeanPostProcessor

       调用的）。
- 这一步用来做一些资源准备

   ：打开文件、建立连接、校验配置等。

#### 7. BeanPostProcessor 后置处理（postProcessAfterInitialization）

- 初始化完成后的最后一次加工机会。
- AOP 就发生在这里

   ：如果发现 bean 需要被增强（比如有 @Transactional

    或 @Aspect

   ），Spring 会生成一个动态代理对象

   （JDK 或 CGLIB）并返回它，之后容器里存的就是代理对象。
- 所以你的 UserService

    其实是一个代理，方法调用才会走切面逻辑。

#### 8. 注册销毁回调

- 容器注册 DisposableBean

    或 @PreDestroy

    方法，以备在容器关闭时调用。

#### 9. 正常使用

- bean 已经完整，可以被其他 bean 依赖了。

---

### 三、销毁阶段

- 容器关闭（如 Spring Boot 停止、close()

    方法）时触发。
- 顺序：
   1. 先调用 @PreDestroy

       或 DisposableBean.destroy()

      。
   2. 再调用你自定义的 destroy-method

      （比如 XML 或 @Bean(destroyMethod="close")

      ）。

---

### 四、把这些机制对应到 Spring 的功能上

| 功能 | 底层依赖的生命周期阶段 / 组件 |
|---|---|
| IOC（注册） | `BeanDefinition` 注册 + 工厂模式 |
| DI（注入） | 属性填充阶段，结合 `AutowiredAnnotationBeanPostProcessor` |
| 循环依赖解决 | 三级缓存 + 提前暴露半成品对象（仅单例） |
| Aware 接口 | 初始化阶段前，容器主动回调 |
| AOP | `BeanPostProcessor` 的后置处理（返回代理对象） |
| 事务 | AOP 的代理 + `TransactionInterceptor` 拦截方法 |
| `@PostConstruct` | 初始化阶段，由 `CommonAnnotationBeanPostProcessor` 触发 |
| `@PreDestroy` | 销毁阶段，由同一个后处理器触发 |

---

### 五、你提到的“钩子”很重要

这些钩子就是 **扩展点**，理解它们才能真正理解 Spring 的设计哲学：

- 你想在 bean 创建前后做点事？→ BeanPostProcessor
- 你想在 bean 初始化前后做点事？→ @PostConstruct

    / InitializingBean
- 你想替换容器里的某个 bean 为代理？→ BeanPostProcessor

    返回代理
- 你想让 bean 主动获得容器能力？→ Aware

    接口

很多 Spring 内部功能（`@Async`、`@Cacheable`、`@Transactional`）都是通过 `BeanPostProcessor` + 代理实现的。

---

然后了解一下，beanfactory，applicationcontext的关系

1.什么是beanfactory和applicationcontext

2.有了beanfactory为什么有applicationcontext

你问的是 **BeanFactory** 与 **ApplicationContext** 的关系，这是 Spring 容器体系中最核心的两个接口。我按你列的三点来回答，顺便补充第三点。

---

### 1. 什么是 BeanFactory 和 ApplicationContext？

- **BeanFactory**：Spring IoC 容器的**根接口**，定义了最基本的容器功能：获取 Bean (`getBean`)、判断 Bean 是否存在、检查类型、别名等。它是“基础设施”级别的容器，特点是**懒加载**（Bean 只有在第一次调用 `getBean()` 时才会被实例化）。
- **ApplicationContext**：**BeanFactory 的子接口**，在继承 BeanFactory 所有功能的基础上，增加了更多面向实际应用的企业级特性。它的典型实现有 `ClassPathXmlApplicationContext`、`AnnotationConfigApplicationContext`。ApplicationContext 默认是**预实例化**（容器启动时就创建所有单例 Bean），而不是等到使用时再创建。

简单记忆：**BeanFactory 是 Spring 的“发动机内核”，ApplicationContext 是“整车”**，加了方向盘、空调、音响等舒适配置。

---

### 2. 有了 BeanFactory 为什么还要有 ApplicationContext？

因为在实际项目中，仅仅有 `getBean` 这种基础能力远远不够。ApplicationContext 弥补了 BeanFactory 缺失的重要功能：

| 功能 | BeanFactory | ApplicationContext |
|---|---|---|
| 国际化（i18n） | ❌ 不支持 | ✅ 继承 `MessageSource`，可解析文本消息 |
| 事件发布/监听 | ❌ 不支持 | ✅ 继承 `ApplicationEventPublisher`，支持事件机制 |
| 资源访问（文件、URL等） | ❌ 仅简单支持 | ✅ 继承 `ResourceLoader`，统一资源获取 |
| 环境抽象（Profile、Properties） | ❌ 不支持 | ✅ 集成 `Environment`，支持多环境配置 |
| AOP 自动代理 | ❌ 需手动配置 | ✅ 自动识别并应用 AOP（如 `@Transactional`） |
| Web 集成 | ❌ 需额外编码 | ✅ 提供 `WebApplicationContext`，与 Servlet 容器整合 |
| 预实例化单例 | ❌ 懒加载 | ✅ 默认预实例化，提前发现问题 |

**总结原因**：BeanFactory 适合资源受限的环境（如嵌入式设备）或对启动性能要求极高的场景，而绝大多数企业应用需要国际化、事件、AOP 等能力，所以 Spring 提供了更强大的 ApplicationContext 作为默认推荐容器。

---
