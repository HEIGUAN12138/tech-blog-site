# spring的aop相关信息沉淀

> 来源：https://blog.csdn.net/safsdfooo/article/details/161343714  
> 发布：2026-05-23 16:24:29  
> 标签：spring、java、spring boot  
> 阅读：625

1.aop的基本信息量

2.如何使用aop来实现对批量类的方法的增强

3.aop失效的场景有哪些

4.aop的原理是什么

Spring AOP（面向切面编程）的核心思想是**将业务逻辑与系统服务（如日志、事务、安全等）进行分离**，以实现功能的统一维护。

#### 1. AOP的核心概念与基本信息

理解AOP，需要先熟悉它的几个核心概念：

- 切面 (Aspect)

   ：将那些分散在多处的“横切关注点”封装成的一个独立模块。比如，可以把所有和日志相关的代码封装成一个“日志切面”。
- 通知 (Advice)

   ：定义了切面在何时（执行前/后/异常时等）和何处执行具体的增强逻辑。
- 切入点 (Pointcut)

   ：通过表达式（如execution

   ）来精确定位“在哪些类的哪些方法”上应用通知。
- 连接点 (Join Point)

   ：程序执行过程中能插入切面的具体点（如方法调用、异常抛出）。在Spring AOP中，它特指“方法”。
- 织入 (Weaving)

   ：将切面应用到目标对象，并创建代理对象的过程。Spring AOP是在运行期

   进行动态代理的。

此外，AOP定义了五种通知类型，以适应不同的业务场景：

- @Before（前置通知）

   ：目标方法执行前调用，如权限校验。
- @After（后置通知）

   ：目标方法执行后调用，无论是否异常。
- @AfterReturning（返回后通知）

   ：目标方法正常返回后调用，如记录返回值。
- @AfterThrowing（异常通知）

   ：目标方法抛异常时调用，如统一异常处理。
- @Around（环绕通知）

   ：最强大，可完全控制方法执行前后，如性能监控。

#### 2. 如何使用AOP实现批量方法增强

在Spring Boot中，使用AOP进行批量增强非常简洁。

1. 引入依赖

   ：在pom.xml

   中加入Spring AOP的starter。```xml
   <dependency>
       <groupId>org.springframework.bootgroupId>
       <artifactId>spring-boot-starter-aopartifactId>
   dependency>
   ```
2. 定义切面类

   ：创建一个类，用@Aspect

   和@Component

   标注。
3. 编写通知方法

   ：通过切入点表达式

   来精准匹配需要增强的批量方法，然后在通知方法中编写逻辑。

例如，下面这个切面可以为`com.example.service`包下所有类的任意方法，在执行前后打印日志和统计耗时：

```java
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;

@Aspect
@Component
public class LoggingAspect {

    // 定义切入点：匹配service包下所有类的所有方法
    @Pointcut("execution(* com.example.service.*.*(..))")
    public void serviceMethods() {}

    // 前置通知：方法执行前打印日志
    @Before("serviceMethods()")
    public void logBefore(JoinPoint joinPoint) {
        System.out.println("调用方法: " + joinPoint.getSignature().getName());
    }

    // 环绕通知：统计方法执行耗时
    @Around("serviceMethods()")
    public Object logAround(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        Object result = joinPoint.proceed(); // 执行目标方法
        long elapsedTime = System.currentTimeMillis() - start;
        System.out.println(joinPoint.getSignature() + " 执行耗时: " + elapsedTime + "ms");
        return result;
    }
}
```

**另一种常用方式：自定义注解**。这种方式能让你更精确地控制哪些方法需要增强，而不是批量匹配所有。

```java
// 1. 定义注解
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Monitor {
    String value() default "";
}
```

```java
// 2. 在切面中使用该注解作为切入点
@Aspect
@Component
public class MonitorAspect {
    // 为所有标注了@Monitor注解的方法添加监控逻辑
    @Around("@annotation(monitor)")
    public Object monitorMethod(ProceedingJoinPoint joinPoint, Monitor monitor) throws Throwable {
        System.out.println("开始监控: " + monitor.value());
        // ... 前置逻辑
        Object result = joinPoint.proceed();
        // ... 后置逻辑
        return result;
    }
}
```

#### 3. AOP失效的常见场景

Spring AOP基于动态代理，因此任何导致“**调用者不是代理对象**”或“**代理无法创建**”的情况都会使其失效。

- **内部方法调用 (最常见)**：同一个类的方法A直接通过`this`调用本类的另一个被AOP增强的方法B时，由于调用的是原始对象而非代理，导致增强逻辑失效。

   - 解决方案

      ：
      1. 重构代码

         ：将方法B独立到另一个Bean中。
      2. 自注入

         ：注入自身的代理对象（需开启@EnableAspectJAutoProxy(proxyTargetClass = true)

         ）。
      3. 使用AopContext

         ：通过AopContext.currentProxy()

         获取当前代理对象。
      4. 使用AspectJ

         ：通过编译期织入从根本上解决。
- **方法/类修饰符问题**：`private`、`final`或`static`修饰的方法，以及`final`修饰的类，都无法被AOP代理。
- **对象不被Spring管理**：通过`new`关键字创建的对象，而非从Spring容器中获取的Bean，其上的AOP注解（如`@Transactional`）不会生效。
- **代理类型错误**：如果目标类未实现任何接口，且未显式配置，Spring会默认使用**JDK动态代理**，此时AOP会失效，应配置使用CGLIB代理。
- **配置与表达式错误**：如忘记在配置类上添加`@EnableAspectJAutoProxy`来启用AOP功能，或切入点表达式（Pointcut）写法有误未能匹配到目标方法。

#### 4. AOP的原理：动态代理

Spring AOP在运行期动态创建**代理对象**来实现方法拦截和增强。

1. 创建时机

   ：Spring在启动时，会为每个被AOP管理的Bean，根据其是否实现接口来决定使用何种代理技术。
2. 两种代理技术

   ：
   - JDK动态代理

      - 目标

         ：只代理实现了接口

         的类。
      - 原理

         ：利用JVM的反射机制，在运行期生成一个实现相同接口的代理类，所有方法调用都会被转发到InvocationHandler

         的invoke

         方法。
      - 优势

         ：性能好，是JVM内置能力。
   - CGLIB动态代理

      - 目标

         ：代理没有实现接口

         的普通类。
      - 原理

         ：通过字节码技术，为目标类动态创建一个子类

         ，并重写其所有非final

         方法，将增强逻辑插入重写的方法中。
      - 优势

         ：更灵活。
3. 拦截与通知链执行

   - 当外部调用一个被增强的方法时，实际调用的是这个代理对象

      的方法。
   - 代理对象会拦截调用，并根据切面配置，通过责任链模式

      将匹配到的所有通知按顺序执行，最后才调用目标对象的原始方法。
