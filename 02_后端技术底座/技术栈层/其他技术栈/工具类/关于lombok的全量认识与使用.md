# 关于lombok的全量认识与使用

> 来源：https://blog.csdn.net/safsdfooo/article/details/156273552  
> 发布：2025-12-25 21:45:00  
> 标签：lombok  
> 阅读：1084

Lombok 是一个 Java 库，它通过注解在编译期自动生成常见的样板代码（如 getter、setter、构造函数等），从而简化开发、减少冗余代码。在 Spring Boot 项目中使用 Lombok 非常常见。以下分两部分回答你的问题：

---

#### 1. Spring Boot 项目如何引入 Lombok？需要注意什么？

##### 引入方式（Maven）

在 `pom.xml` 中添加 Lombok 依赖：

```xml
<dependency>
    <groupId>org.projectlombokgroupId>
    <artifactId>lombokartifactId>
    <optional>trueoptional>
dependency>
```

> Spring Boot 官方 starter 已包含 Lombok 的兼容版本，所以通常无需指定 。

##### 注意事项

- **IDE 插件支持**：必须在 IDE（如 IntelliJ IDEA 或 Eclipse）中安装 Lombok 插件，否则 IDE 无法识别生成的代码，会出现编译错误或找不到方法的提示。

   - IDEA：在 Settings → Plugins 中搜索 “Lombok” 并安装，重启后启用注解处理器（Enable annotation processing）。
   - Eclipse：需额外下载 lombok.jar 并运行安装。
- **编译器兼容性**：确保使用的 Java 版本与 Lombok 版本兼容（如 JDK 17 需 Lombok 1.18.22+）。
- **不要在生产依赖中传递 Lombok**：使用 `true` 或 `provided` 范围，因为 Lombok 仅在编译期起作用，运行时不需要。
- **避免与手动编写的 getter/setter 冲突**：如果类中已有某 getter，Lombok 不会再生成，但要注意逻辑一致性。
- **序列化/反序列化场景**：某些框架（如 Jackson）依赖无参构造函数，若只用 `@AllArgsConstructor`，需额外加 `@NoArgsConstructor`。

---

#### 2. Lombok 提供了哪些常用机制（注解）？

以下是开发中最常用的 Lombok 注解：

| 注解 | 作用 |
|---|---|
| `@Getter` / `@Setter` | 自动生成字段的 getter/setter 方法 |
| `@ToString` | 自动生成 `toString()` 方法（可排除敏感字段） |
| `@EqualsAndHashCode` | 自动生成 `equals()` 和 `hashCode()` |
| `@NoArgsConstructor` | 生成无参构造函数 |
| `@AllArgsConstructor` | 生成包含所有字段的构造函数 |
| `@RequiredArgsConstructor` | 为 `final` 或 `@NonNull` 字段生成构造函数 |
| `@Data` | **组合注解**：相当于 `@Getter` + `@Setter` + `@ToString` + `@EqualsAndHashCode` + `@RequiredArgsConstructor` |
| `@Builder` | 提供建造者模式（Builder Pattern）支持，用于链式构建对象 |
| `@Slf4j` / `@Log4j2` 等 | 自动生成日志对象，如 `private static final Logger log = LoggerFactory.getLogger(...)` |
| `@NonNull` | 标记参数或字段非空，自动生成空值检查（抛出 `NullPointerException`） |
| `@Value` | 用于创建不可变类（所有字段 private final + `@Getter` + `@ToString` + `@EqualsAndHashCode` + `@AllArgsConstructor`） |
| `@SneakyThrows` | 允许不声明或捕获受检异常（慎用） |

##### 示例（结合 Spring Boot 常用实体类）

```java
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private Long id;
    private String name;
    private String email;
}
```

等价于手写 getter、setter、toString、equals、hashCode 和两个构造函数。

---

#### 总结

- Lombok 极大简化 Java Bean 编写，提升开发效率。
- 在 Spring Boot 中引入简单，但需配置 IDE 插件。
- 常用注解如 @Data

   , @Builder

   , @Slf4j

    能覆盖大部分开发场景。
- 注意构造函数、序列化、日志等场景的兼容性细节。

如果你有具体使用场景（如与 JPA、MyBatis、Jackson 集成），也可以进一步说明，我可以给出针对性建议。

更详细的说明：

---

#### 1. `@Getter` / `@Setter`

**作用**：为字段自动生成 getter 和 setter 方法。

```java
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Person {
    private String name;
    private int age;
}
```

等价于手写：

```java
public String getName() { return name; }
public void setName(String name) { this.name = name; }
public int getAge() { return age; }
public void setAge(int age) { this.age = age; }
```

---

#### 2. `@ToString`

**作用**：自动生成 `toString()` 方法。

```java
import lombok.ToString;

@ToString
public class Book {
    private String title;
    private String author;
}
```

使用：

```java
Book book = new Book();
book.setTitle("Java核心技术");
book.setAuthor("Cay Horstmann");
System.out.println(book);
// 输出：Book(title=Java核心技术, author=Cay Horstmann)
```

> 可加 `@ToString(exclude = "author")` 排除敏感字段。

---

#### 3. `@EqualsAndHashCode`

**作用**：基于字段生成 `equals()` 和 `hashCode()`。

```java
import lombok.EqualsAndHashCode;

@EqualsAndHashCode
public class Point {
    private int x;
    private int y;
}
```

测试：

```java
Point p1 = new Point(); p1.x = 1; p1.y = 2;
Point p2 = new Point(); p2.x = 1; p2.y = 2;
System.out.println(p1.equals(p2)); // true
```

---

#### 4. `@NoArgsConstructor`

**作用**：生成无参构造函数。

```java
import lombok.NoArgsConstructor;

@NoArgsConstructor
public class Car {
    private String brand;
    // 有无参构造：new Car() 可用
}
```

---

#### 5. `@AllArgsConstructor`

**作用**：为所有字段生成全参构造函数。

```java
import lombok.AllArgsConstructor;

@AllArgsConstructor
public class Car {
    private String brand;
    private int price;
}
```

使用：

```java
Car car = new Car("Tesla", 300000);
```

---

#### 6. `@RequiredArgsConstructor`

**作用**：为 `final` 字段或标记了 `@NonNull` 的字段生成构造函数。

```java
import lombok.RequiredArgsConstructor;
import lombok.NonNull;

@RequiredArgsConstructor
public class Student {
    private final String id;        // final → 必须初始化
    @NonNull private String name;    // @NonNull → 必须初始化
    private int age;                 // 普通字段，不参与构造
}
```

使用：

```java
Student s = new Student("S001", "Alice"); // 只需传 id 和 name
```

---

#### 7. `@Data`

**作用**：**最常用！** 自动组合 `@Getter`, `@Setter`, `@ToString`, `@EqualsAndHashCode`, `@RequiredArgsConstructor`。

```java
import lombok.Data;

@Data
public class Product {
    private Long id;
    private String name;
    private double price;
}
```

你立刻可以：

- 调用 product.getName()
- product.setName("Phone")
- System.out.println(product)
- 用 equals()

    比较两个 Product
- 用 new Product(id, name, price)

   （如果字段非 final 则无参构造也存在？⚠️注意：@Data

    不生成无参构造

   ，除非你额外加 @NoArgsConstructor

   ）

> ⚠️ 注意：`@Data` **不会生成无参构造函数**！如需无参构造（比如用于 Jackson 反序列化），要手动加 `@NoArgsConstructor`。

---

#### 8. `@Builder`

**作用**：提供建造者模式，支持链式调用创建对象。

```java
import lombok.Builder;

@Builder
public class User {
    private String username;
    private String email;
    private int age;
}
```

使用：

```java
User user = User.builder()
    .username("john")
    .email("john@example.com")
    .age(30)
    .build();
```

---

#### 9. `@Slf4j`

**作用**：自动生成 SLF4J 日志对象（Spring Boot 默认日志框架）。

```java
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class OrderService {
    public void placeOrder() {
        log.info("订单已创建");
        log.warn("库存不足警告");
    }
}
```

等价于手动写：

```java
private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(OrderService.class);
```

> 类似还有：`@Log4j2`（Log4j 2）、`@Log`（java.util.logging）等。

---

#### 10. `@NonNull`

**作用**：在方法参数或字段上标记非空，Lombok 会自动生成空检查（抛 `NullPointerException`）。

```java
import lombok.NonNull;

public class MessageService {
    public void sendMessage(@NonNull String message) {
        // Lombok 自动插入：if (message == null) throw new NullPointerException("message is marked non-null but is null");
        System.out.println("发送消息: " + message);
    }
}
```

调用 `sendMessage(null)` 会立即抛出异常。

---

#### 11. `@Value`

**作用**：创建**不可变类（immutable class）**，所有字段默认 `private final`，并带 `@Getter`、`@ToString`、`@EqualsAndHashCode`、全参构造。

```java
import lombok.Value;

@Value
public class Coordinate {
    int x;
    int y;
}
```

等价于：

```java
public final class Coordinate {
    private final int x;
    private final int y;
    public Coordinate(int x, int y) { this.x = x; this.y = y; }
    public int getX() { return x; }
    public int getY() { return y; }
    // + toString, equals, hashCode
}
```

> 注意：`@Value` 类不能被继承（final），也不能修改字段值。

---

#### 12. `@SneakyThrows`

**作用**：偷偷抛出受检异常（Checked Exception），无需在方法上声明 `throws`。

```java
import lombok.SneakyThrows;
import java.io.IOException;

public class FileManager {
    @SneakyThrows
    public void readFile() {
        throw new IOException("文件读取失败"); // 不需要 try-catch 或 throws
    }
}
```

> ⚠️ 慎用！破坏了 Java 异常检查机制，仅在明确知道后果时使用（如测试、工具类）。

---

#### 补充建议（Spring Boot 中）

- 实体类（Entity）：通常用 @Data

    + @NoArgsConstructor

   （JPA 要求无参构造）
- DTO/VO：常用 @Data

    或 @Builder
- 日志：直接用 @Slf4j
- 不可变配置对象：用 @Value
- 构造注入：可用 @RequiredArgsConstructor

    + @NonNull

    实现简洁注入

---

希望这些例子能帮你快速上手 Lombok！如果需要整合到 JPA、MyBatis 或 Jackson 的具体场景，也可以继续问我。
