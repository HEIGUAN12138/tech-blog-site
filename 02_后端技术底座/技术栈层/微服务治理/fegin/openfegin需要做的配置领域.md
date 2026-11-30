从能用到用好，OpenFeign的配置可以分为**基础必备、性能优化、高可用治理、可观测性、以及高级定制**五个层次。下面我按优先级为你梳理一份完整的配置清单。

---

### 一、基础必备配置（让调用跑通、跑稳）

#### 1. 依赖引入（最容易遗漏的坑）

很多开发者只在消费者模块添加 `spring-cloud-starter-openfeign`，却忽略了其他必要的配套组件。

**完整的依赖清单（以 Spring Cloud 2022+ 为例）**：

```xml
<!-- OpenFeign 核心 -->
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-openfeign</artifactId>
</dependency>

<!-- 负载均衡器（Spring Cloud 2020+ 后需显式引入） -->
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-loadbalancer</artifactId>
</dependency>

<!-- 熔断器（推荐 Sentinel 或 Resilience4j） -->
<dependency>
    <groupId>com.alibaba.cloud</groupId>
    <artifactId>spring-cloud-starter-alibaba-sentinel</artifactId>
</dependency>
```

#### 2. 启动类注解与扫描路径

启动类必须加 `@EnableFeignClients`，并**显式指定扫描包路径**，否则会报 `No fallbackFactory instance found` 的错误：

```java
@SpringBootApplication
@EnableFeignClients(basePackages = {"com.demo.common.api", "com.demo.servicea.fallback"})
public class ServiceAApplication {
    public static void main(String[] args) {
        SpringApplication.run(ServiceAApplication.class, args);
    }
}
```

#### 3. 超时时间配置（生产环境必填）

OpenFeign 默认连接超时 10 秒，读超时 60 秒。这个默认值在生产环境往往不合适——要么太短导致正常请求超时，要么太长导致故障时资源被长时间占用。

**配置文件方式**：

```yaml
spring:
  cloud:
    openfeign:
      client:
        config:
          default:                          # 全局默认配置
            connectTimeout: 2000            # 连接超时2秒
            readTimeout: 5000               # 读取超时5秒
          service-b:                        # 针对特定服务的配置（覆盖全局）
            connectTimeout: 3000
            readTimeout: 10000
```

**两种超时的区别**：
- `connectTimeout`：建立 TCP 连接的最长时间，应对"服务宕机、连不上"的情况。
- `readTimeout`：从连接建立到收到完整响应的最长时间，应对"服务处理慢、不返回"的情况。

> **注意**：`readTimeout` 默认上限是 60 秒，必须大于所有被调接口的预期处理时间，否则处理时间长的接口会持续失败。

---

### 二、性能优化配置（高并发必备）

#### 1. 替换为支持连接池的 HTTP 客户端（**最重要**）

OpenFeign 默认使用 JDK 的 `HttpURLConnection`，**不支持连接池**，每次请求都要建立新的 TCP 连接，高并发下会耗尽端口资源。

**方案一：Apache HttpClient 5（Spring Cloud 4.x 官方推荐）**

```xml
<dependency>
    <groupId>org.apache.httpcomponents.client5</groupId>
    <artifactId>httpclient5</artifactId>
</dependency>
<dependency>
    <groupId>io.github.openfeign</groupId>
    <artifactId>feign-hc5</artifactId>
</dependency>
```

```yaml
spring:
  cloud:
    openfeign:
      httpclient:
        hc5:
          enabled: true
          max-connections: 200                 # 连接池最大连接数
          max-connections-per-route: 50        # 每个路由的最大连接数
          time-to-live: 900000                 # 连接存活时间（毫秒）
          connection-request-timeout: 3000     # 从连接池获取连接的超时时间
```

**方案二：OkHttp（备选）**

```xml
<dependency>
    <groupId>io.github.openfeign</groupId>
    <artifactId>feign-okhttp</artifactId>
</dependency>
```

```yaml
feign:
  okhttp:
    enabled: true
```

> `max-connections-per-route` 需要根据实际调用模式调整：主要调用少数核心服务则调高，调用服务多但频率不高则调低。

#### 2. 开启请求/响应压缩

减少网络带宽消耗：

```yaml
feign:
  compression:
    request:
      enabled: true
      mime-types: text/xml,application/xml,application/json
    response:
      enabled: true
```

#### 3. 解决首次调用慢的问题（懒加载优化）

OpenFeign 客户端默认是懒加载的，首次调用时需要初始化代理和连接池，可能导致首次请求卡顿 3 秒以上。可在配置中开启饥饿加载：

```yaml
spring:
  cloud:
    openfeign:
      client:
        eager-load:
          enabled: true
          clients: service-b, service-c    # 指定需要预加载的客户端
```

---

### 三、高可用与容错配置（生产环境核心）

#### 1. 熔断降级（接入 Sentinel）

OpenFeign 需要配合 Sentinel 或 Resilience4j 实现熔断降级。

**开启 Sentinel 支持**：

```yaml
feign:
  sentinel:
    enabled: true
```

**定义 Fallback 类**：

```java
@Component
public class UserClientFallback implements UserClient {
    @Override
    public User getUserById(Long id) {
        return new User(-1L, "服务降级-默认用户", "default@demo.com");
    }
}
```

**在 FeignClient 中指定 fallback**：

```java
@FeignClient(name = "service-b", fallback = UserClientFallback.class)
public interface UserClient {
    @GetMapping("/users/{id}")
    User getUserById(@PathVariable("id") Long id);
}
```

#### 2. 重试机制（谨慎配置）

OpenFeign **默认不开启重试**。如果开启，**务必确保接口是幂等的**，否则可能因重复请求造成数据错误。

通过 Java 配置类自定义 Retryer：

```java
@Configuration
public class FeignConfig {
    @Bean
    public Retryer retryer() {
        // period：重试间隔，maxPeriod：最大间隔，maxAttempts：最大尝试次数（包含第一次）
        return new Retryer.Default(1000, 2000, 3);
    }
}
```

> **生产环境建议**：只对 GET 等幂等请求开启重试，POST/PUT/DELETE 谨慎使用。

---

### 四、可观测性配置（排查问题必备）

#### 1. 日志级别

OpenFeign 默认不打印任何日志。生产环境推荐 `BASIC` 级别，开发调试可用 `FULL`。

```yaml
logging:
  level:
    com.demo.common.api.UserClient: DEBUG    # 指定接口包路径下的日志级别

spring:
  cloud:
    openfeign:
      client:
        config:
          default:
            loggerLevel: basic                # NONE / BASIC / HEADERS / FULL
```

四种日志级别的区别：
- `NONE`：不记录（默认）
- `BASIC`：只记录请求方法和 URL、响应状态码和执行时间
- `HEADERS`：记录基本信息 + 请求和响应头
- `FULL`：记录完整的请求和响应信息（**生产环境慎用**）

#### 2. 请求拦截器（统一认证、链路追踪）

通过 `RequestInterceptor` 统一为每个请求添加认证信息或链路追踪 ID：

```java
@Component
public class AuthRequestInterceptor implements RequestInterceptor {
    @Override
    public void apply(RequestTemplate template) {
        // 从请求上下文获取 Token，添加到 Header
        String token = RequestContextHolder.currentRequestAttributes()
            .getAttribute("token", RequestAttributes.SCOPE_REQUEST);
        template.header("Authorization", "Bearer " + token);
        template.header("X-Trace-Id", UUID.randomUUID().toString());
    }
}
```

---

### 五、高级定制配置（按需使用）

| 定制项 | 用途 | 配置方式 |
| :--- | :--- | :--- |
| **ErrorDecoder** | 统一处理非 200 响应码，将 HTTP 异常转换为业务异常 | 自定义 Bean 实现 `ErrorDecoder` |
| **Encoder/Decoder** | 自定义请求/响应的序列化方式 | 自定义 Bean 实现 `Encoder`/`Decoder` |
| **Contract** | 让 Feign 支持非 Spring MVC 注解（如 JAX-RS） | 自定义 `Contract` Bean |
| **contextId** | 同一个服务名需要多个不同配置的 FeignClient 时使用 | `@FeignClient(contextId = "fooClient", name = "stores")` |
| **配置优先级** | 配置文件 vs `@Configuration` 类，默认配置文件优先 | `spring.cloud.openfeign.client.default-to-properties=false` 可反转 |

---

### 六、常见踩坑点总结

| 问题 | 原因 | 解决方案 |
| :--- | :--- | :--- |
| 首次调用卡顿几秒 | Feign 客户端懒加载 | 开启 `eager-load` 预加载 |
| 高并发下端口耗尽 | 默认 `HttpURLConnection` 无连接池 | 替换为 HttpClient/OkHttp |
| 服务找不到 | `@EnableFeignClients` 未扫描到接口包 | 显式指定 `basePackages` |
| 参数报错 "Name must be specified" | JDK 编译丢失参数名 | `@PathVariable("id")` 必须写 value |
| 超时配置不生效 | Ribbon 超时与 Feign 超时冲突 | 统一使用 Feign 的超时配置 |
| 熔断降级不生效 | 未开启 Sentinel/Hystrix 支持 | 配置 `feign.sentinel.enabled=true` |

---

### 总结：配置优先级

```
配置文件 > @Configuration 类（默认）
```
如果想用 `@Configuration` 覆盖配置文件，设置 `spring.cloud.openfeign.client.default-to-properties=false`。

建议按 **基础必备 → 连接池（最关键）→ 超时 → 熔断降级 → 日志** 的顺序逐步完善配置。先跑通，再优化，最后治理，这是一个成熟 Feign 配置的演进路径。