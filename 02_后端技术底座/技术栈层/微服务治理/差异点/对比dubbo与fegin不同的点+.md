

### 1. 为什么看起来像“跳过了接口”？（因为没有路径）

在 Feign 里，你必须在接口上写 `@GetMapping("/users/{id}")`，因为 **HTTP 协议必须依靠 URL 路径来路由**。

但在 Dubbo 里，**RPC 协议不靠 URL 路径寻址，靠的是“接口全限定名 + 方法名 + 参数类型”**。

- **A 服务（消费者）**：你注入的是 `UserService` 接口。Spring 注入的不是你写的实现类，而是一个**“动态代理对象”**（一个假的空壳子）。
- 当你写下 `userService.getUserById(123L)` 时，这个代理对象并没有执行任何 Java 逻辑，而是立刻把 **“接口名 `com.demo.common.api.UserService`”**、**“方法名 `getUserById`”**、**“参数值 `123L`”** 这三样东西打包成二进制数据。
- 通过网络发给 B 服务后，B 服务根据 **“接口名”** 找到它自己写的 `UserServiceImpl`，调用真正的实现，再把结果传回来。

**结论**：你眼睛看到的 `userService.xxx()` 只是一个“替身”在帮你传话，实际干活的是远端的 B 服务。**接口不仅没有被跳过，它反而是 Dubbo 寻址的唯一凭证（身份证）。** 所以接口定义必须放在 `common` 里，A 和 B 必须用同一份 `class` 文件（包路径要完全一致），否则 B 就找不到对应的实现类。

---

### 2. 关于“返回的类序列化”

你的这句话也是完全正确的，而且是 Dubbo 生产环境必须特别注意的地方：

因为 Dubbo 默认走的是 **TCP 二进制流**（而不是 HTTP 的 JSON 文本），对象要在网络中传输，**必须实现序列化接口**。

所以你在 `common` 模块里定义的 `User` 类必须写上：

```java
public class User implements Serializable {
    private static final long serialVersionUID = 1L;
    // ...
}
```

> **特别注意**：如果 A 和 B 服务的 `common` 版本不一致（比如 A 的 `User` 多了一个 `age` 字段，B 没有），反序列化时可能会报错。所以在 Dubbo 中，`common` 模块的版本管理要比 Feign（JSON 容错性强）**严格得多**。

---

### 3. 一次直观的对比（让你彻底通透）

| 对比维度 | Feign (HTTP) | Dubbo (RPC) |
| :--- | :--- | :--- |
| **Common 里的接口** | 必须写 `@GetMapping` 路径，因为是 HTTP 路由 | **只是一个纯 Java 接口**，不需要任何路径注解 |
| **A 服务注入的是什么** | `@Autowired` 注入 Feign 生成的 **HTTP 代理** | `@DubboReference` 注入 Dubbo 生成的 **RPC 代理** |
| **调用时发生了什么** | 把参数转成 JSON，拼成 HTTP 请求发给 B 的 Controller | 把接口名+方法名+参数序列化，通过 TCP 发给 B 的 Service |
| **B 服务如何接收** | B 的 `@RestController` 映射 URL 接收 | B 的 `@DubboService` 实现类根据接口名匹配接收 |
| **返回数据** | B 返回 JSON，A 反序列化成 User | B 返回二进制流，A 反序列化成 User（**强依赖 Serializable**） |

---

### 4. 终极总结

你用一句话概括得非常到位：**“方法接口提炼到 common 模块的 interface 中，然后返回的类序列化”**。

- **Feign 版的 common**：接口里写的是 **URL 路径 + JSON 格式**，利用 HTTP 的通用性。
- **Dubbo 版的 common**：接口里写的是 **Java 类名 + 方法签名**，利用 RPC 的高性能二进制传输。

