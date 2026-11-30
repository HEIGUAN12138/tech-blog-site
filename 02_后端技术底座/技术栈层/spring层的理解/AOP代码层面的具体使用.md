# AOP代码层面的具体使用

> 来源：https://blog.csdn.net/safsdfooo/article/details/157291730  
> 发布：2026-01-23 14:03:51  
> 标签：java  
> 阅读：455

现在看具体实现。

### 一、AOP 到底对什么使用？

AOP主要针对**横切关注点**，这些代码通常：

1. 分散在各处

   ：相同的逻辑出现在多个地方
2. 与业务逻辑无关

   ：不是核心业务，但又必须存在
3. 容易忘记或重复

   ：如每个方法都要加日志

#### 典型应用场景：

```java
// 没有AOP时，这些代码会重复出现在很多方法中
public class Service {

    public void createOrder(Order order) {
        // 1. 记录日志（重复代码）
        log.info("开始创建订单: {}", order);

        // 2. 权限检查（重复代码）
        if (!hasPermission()) {
            throw new SecurityException();
        }

        // 3. 性能监控开始（重复代码）
        long start = System.currentTimeMillis();

        // ---------- 核心业务逻辑 ----------
        // 验证订单
        // 计算价格
        // 保存到数据库
        // 发送通知
        // ---------------------------------

        // 4. 性能监控结束（重复代码）
        long cost = System.currentTimeMillis() - start;
        log.info("方法执行耗时: {}ms", cost);

        // 5. 再次记录日志（重复代码）
        log.info("订单创建成功: {}", order.getId());
    }

    // 其他方法也有同样的重复代码...
}
```

### 二、代码层面怎么使用？

#### 1. **Spring AOP 注解方式（最常用）**

```java
// 1. 定义切面
@Aspect
@Component
public class LoggingAspect {

    // 2. 定义切入点：哪些方法需要被增强
    @Pointcut("execution(* com.example.service.*.*(..))")
    public void serviceMethods() {}

    // 3. 前置通知：在方法执行前执行
    @Before("serviceMethods()")
    public void logBefore(JoinPoint joinPoint) {
        String methodName = joinPoint.getSignature().getName();
        Object[] args = joinPoint.getArgs();
        log.info("方法 {} 开始执行，参数: {}", methodName, Arrays.toString(args));
    }

    // 4. 后置通知：在方法执行后执行
    @AfterReturning(pointcut = "serviceMethods()", returning = "result")
    public void logAfterReturning(JoinPoint joinPoint, Object result) {
        log.info("方法 {} 执行成功，返回值: {}",
                joinPoint.getSignature().getName(), result);
    }

    // 5. 异常通知：方法抛出异常时执行
    @AfterThrowing(pointcut = "serviceMethods()", throwing = "ex")
    public void logAfterThrowing(JoinPoint joinPoint, Exception ex) {
        log.error("方法 {} 执行异常: {}",
                joinPoint.getSignature().getName(), ex.getMessage());
    }

    // 6. 环绕通知：包裹整个方法
    @Around("serviceMethods()")
    public Object logAround(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();

        try {
            // 执行原方法
            Object result = joinPoint.proceed();

            long cost = System.currentTimeMillis() - start;
            log.info("方法 {} 执行耗时: {}ms",
                    joinPoint.getSignature().getName(), cost);

            return result;
        } catch (Exception e) {
            long cost = System.currentTimeMillis() - start;
            log.error("方法 {} 执行失败，耗时: {}ms",
                    joinPoint.getSignature().getName(), cost);
            throw e;
        }
    }
}
```

#### 2. **更实际的完整示例**

```java
// 业务服务类 - 保持干净，只关注核心逻辑
@Service
public class OrderService {

    // 没有日志、权限、事务等代码
    public Order createOrder(OrderRequest request) {
        // 纯业务逻辑
        Order order = new Order();
        order.setItems(request.getItems());
        order.calculateTotal();
        orderRepository.save(order);
        return order;
    }

    public Order getOrder(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
    }
}

// 权限检查切面
@Aspect
@Component
public class SecurityAspect {

    @Before("@annotation(RequireRole)") // 只拦截有@RequireRole注解的方法
    public void checkPermission(JoinPoint joinPoint) {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        RequireRole annotation = signature.getMethod().getAnnotation(RequireRole.class);

        String requiredRole = annotation.value();
        if (!currentUser.hasRole(requiredRole)) {
            throw new AccessDeniedException("需要角色: " + requiredRole);
        }
    }
}

// 缓存切面
@Aspect
@Component
public class CacheAspect {

    @Around("@annotation(Cacheable)")
    public Object cacheResult(ProceedingJoinPoint joinPoint) throws Throwable {
        String cacheKey = generateCacheKey(joinPoint);

        // 先查缓存
        Object cached = cache.get(cacheKey);
        if (cached != null) {
            return cached;
        }

        // 执行方法
        Object result = joinPoint.proceed();

        // 存入缓存
        cache.put(cacheKey, result, 300); // 缓存5分钟
        return result;
    }
}
```

#### 3. **自定义注解 + AOP（非常实用的模式）**

```java
// 自定义注解
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface AuditLog {
    String action();
    String module();
}

// 审计日志切面
@Aspect
@Component
public class AuditAspect {

    @Autowired
    private AuditService auditService;

    @AfterReturning("@annotation(auditLog)")
    public void auditSuccess(JoinPoint joinPoint, AuditLog auditLog) {
        User user = SecurityContext.getCurrentUser();
        auditService.logSuccess(
            user.getId(),
            auditLog.module(),
            auditLog.action(),
            new Date()
        );
    }

    @AfterThrowing(value = "@annotation(auditLog)", throwing = "ex")
    public void auditFailure(JoinPoint joinPoint, AuditLog auditLog, Exception ex) {
        User user = SecurityContext.getCurrentUser();
        auditService.logFailure(
            user.getId(),
            auditLog.module(),
            auditLog.action(),
            ex.getMessage(),
            new Date()
        );
    }
}

// 在业务方法上使用
@Service
public class UserService {

    @AuditLog(module = "用户管理", action = "创建用户")
    public User createUser(UserCreateRequest request) {
        // 业务逻辑
    }

    @AuditLog(module = "用户管理", action = "删除用户")
    @RequireRole("ADMIN") // 可以组合多个切面
    public void deleteUser(Long userId) {
        // 业务逻辑
    }
}
```

### 三、切入点表达式详解

```java
@Pointcut("execution(* com.example.service.*.*(..))")
// 1. execution: 最常用的表达式
//    * : 任意返回类型
//    com.example.service.* : service包下所有类
//    .* : 所有方法
//    (..) : 任意参数

@Pointcut("@annotation(com.example.RequireRole)")
// 2. 带有特定注解的方法

@Pointcut("within(@org.springframework.stereotype.Service *)")
// 3. 带有@Service注解的类中的所有方法

@Pointcut("bean(orderService) || bean(userService)")
// 4. 特定Bean中的方法

@Pointcut("args(java.lang.String,..)")
// 5. 第一个参数是String的方法
```

### 四、实际项目中的应用顺序

```java
// 典型的切面执行顺序（可通过@Order控制）
@Aspect
@Order(1)  // 最先执行
public class SecurityAspect {
    // 1. 权限校验
}

@Aspect
@Order(2)
public class LoggingAspect {
    // 2. 日志记录
}

@Aspect
@Order(3)
public class TransactionAspect {
    // 3. 事务管理（Spring已有@Transactional）
}

@Aspect
@Order(4)
public class CacheAspect {
    // 4. 缓存处理
}

@Aspect
@Order(5)
public class RetryAspect {
    // 5. 重试机制
    @Around("@annotation(Retryable)")
    public Object retry(ProceedingJoinPoint joinPoint) throws Throwable {
        int maxAttempts = 3;
        int attempt = 0;

        while (attempt < maxAttempts) {
            try {
                return joinPoint.proceed();
            } catch (Exception e) {
                attempt++;
                if (attempt == maxAttempts) throw e;
                Thread.sleep(1000 * attempt); // 延迟重试
            }
        }
        return null;
    }
}
```

### 五、最佳实践建议

1. 保持切面简单

   ：每个切面只做一件事
2. 使用自定义注解

   ：精确控制哪些方法需要增强
3. 注意执行顺序

   ：特别是安全、事务等有依赖关系的切面
4. 性能考虑

   ：切入点表达式要精确，避免匹配过多方法
5. 异常处理

   ：环绕通知要正确传递或转换异常

### 六、调试技巧

```java
// 查看AOP是否生效
@Aspect
@Component
public class DebugAspect {

    @Before("execution(* com.example..*.*(..))")
    public void debug(JoinPoint joinPoint) {
        System.out.println("AOP拦截: " +
            joinPoint.getTarget().getClass().getSimpleName() + "." +
            joinPoint.getSignature().getName());
    }
}
```

AOP的核心价值在于：**让关注点分离，让业务代码保持干净**。当你发现某个非业务逻辑（日志、权限、缓存等）在多个地方重复出现时，就应该考虑使用AOP来解决了。
