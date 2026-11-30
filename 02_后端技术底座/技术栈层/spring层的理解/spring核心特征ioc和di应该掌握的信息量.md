# spring核心特征ioc和di应该掌握的信息量

> 来源：https://blog.csdn.net/safsdfooo/article/details/161343582  
> 发布：2026-05-23 16:18:08  
> 标签：spring、java、后端  
> 阅读：327

1.如何把类注册到spring容器里

2.有哪些不同类型的依赖注入的实现方式

3.@autowire和@resource的区别

4.@Qualifier和@Required

5.spring自动装配bean有哪些方式

6.@autowire注解自动装配的过程

7.spring如何注入一个java的集合

8.可以在spring中注入一个null和空字符串吗

以下是针对您提出的Spring框架问题的详细解答：

---

#### 1. 如何把类注册到Spring容器里

将类注册到Spring IoC容器中的常见方式有：

- XML配置

   ：在XML文件中使用  标签定义。
- 注解

   ：在类上添加 @Component

   、@Service

   、@Repository

   、@Controller

    等，并配合包扫描（ 或 @ComponentScan

   ）。
- Java配置

   ：使用 @Configuration

    类中的 @Bean

    方法。
- 实现接口

   ：如实现 FactoryBean

   、BeanDefinitionRegistryPostProcessor

    等，通过编程方式注册。
- 导入配置

   ：使用 @Import

    注解导入其他配置类或普通类。

示例：

```java
@Component
public class MyService {}

@Configuration
public class AppConfig {
    @Bean
    public MyBean myBean() { return new MyBean(); }
}
```

---

#### 2. 有哪些不同类型的依赖注入的实现方式

Spring支持三种主要的依赖注入方式：

- 构造器注入

   ：通过构造函数传入依赖。推荐用于必需依赖，保证不可变性和线程安全。```java
   @Autowired
   public MyService(MyDao dao) { this.dao = dao; }
   ```
- Setter方法注入

   ：通过setter方法注入依赖。可选或需要修改时可使用。```java
   @Autowired
   public void setDao(MyDao dao) { this.dao = dao; }
   ```
- 字段注入

   ：直接在字段上使用 @Autowired

   。最简单但不利于测试和不可变性。```java
   @Autowired
   private MyDao dao;
   ```

另外，Spring还支持通过**方法注入**（如 `@Bean` 方法参数）或**接口回调注入**（如 `ApplicationContextAware`）。

---

#### 3. @Autowired和@Resource的区别

| 对比项 | @Autowired | @Resource |
|---|---|---|
| 来源 | Spring自家注解（`org.springframework.beans.factory.annotation.Autowired`） | JSR-250标准注解（`javax.annotation.Resource`） |
| 默认注入方式 | 按类型（byType） | 按名称（byName），若找不到名称则退化为按类型 |
| 是否支持required属性 | 支持 `required=false` | 不支持（若依赖不存在会抛出异常） |
| 名称匹配 | 配合 `@Qualifier` 指定名称 | 通过 `name` 属性指定名称 |
| 适用范围 | 构造器、字段、setter方法、任意方法 | 字段、setter方法（不支持构造器） |

示例：

```java
@Autowired @Qualifier("userDao") private UserDao dao;
@Resource(name="userDao") private UserDao dao;
```

---

#### 4. @Qualifier和@Required

- **@Qualifier**：当存在多个相同类型的bean时，配合 `@Autowired` 指定需要注入的bean名称。也可以用在构造器参数、方法参数上。

   ```java
   @Autowired @Qualifier("primaryDataSource") private DataSource dataSource;
   ```
- **@Required**（已废弃，从Spring 5.1开始正式移除）：用于setter方法，表示该依赖必须被注入（即在XML或配置中明确设置）。现代Spring推荐使用构造器注入或 `@Autowired(required=true)` 替代。

---

#### 5. Spring自动装配bean有哪些方式

自动装配是指Spring自动满足bean依赖关系。主要方式：

1. no

   （默认）：不自动装配，需显式配置依赖。
2. byName

   ：根据属性名查找匹配的bean名称。仅XML中可用（）。
3. byType

   ：根据属性类型查找唯一匹配的bean。若有多个同类型则需配合主候选或限定符。
4. constructor

   ：类似byType，但应用于构造器参数。
5. autodetect

   （已过时）：由Spring决定使用constructor还是byType。

在注解驱动开发中，常用 `@Autowired` 结合 `@ComponentScan` 实现自动装配，无需在XML中配置 `autowire` 属性。Spring Boot进一步简化了自动配置。

---

#### 6. @Autowired注解自动装配的过程

1. 启动阶段

   ：Spring扫描并解析所有bean定义，包括 @Autowired

    标注的字段、构造器、方法。
2. 元数据收集

   ：AutowiredAnnotationBeanPostProcessor

    后置处理器收集每个bean中需要注入的元数据（如字段名、类型、是否需要等）。
3. 实例化

   ：Spring实例化bean（首先调用构造器，若有 @Autowired

    构造器则优先使用）。
4. 依赖解析

   ：
   - 按类型查找匹配的bean。若找到多个，按名称进一步筛选（默认字段/参数名）。
   - 若仍不唯一且没有 @Qualifier

      ，则抛出异常。
   - 支持 @Primary

       优先选择。
   - 若 required=false

       且没有匹配，则不注入。
5. 注入

   ：通过反射或直接字段赋值完成注入。

对于构造器注入，Spring在构造过程中即完成注入；对于字段/setter注入，则在实例化后调用后置处理器完成。

---

#### 7. Spring如何注入一个Java集合

Spring支持注入数组、`List`、`Set`、`Map` 和 `Properties`。

- **XML方式**：

   ```xml
   <bean id="myBean" class="...">
       <property name="list">
           <list><value>avalue><ref bean="other"/>list>
       property>
       <property name="map">
           <map><entry key="k" value="v"/>map>
       property>
   bean>
   ```
- **注解/Java配置**：

   ```java
   @Configuration
   public class Config {
       @Bean
       public List<String> names() { return Arrays.asList("a","b"); }
   }

   @Component
   public class MyBean {
       @Autowired
       private List<String> names;  // 自动装配所有String类型的bean

       @Autowired
       private Map<String, DataSource> dataSources; // key为bean名称，value为bean实例
   }
   ```

注意：如果 `List` 或 `Map` 没有通过 `@Bean` 明确提供，Spring默认会注入容器中所有匹配类型的bean。使用 `@Order` 或 `@Priority` 可以控制List中的顺序。

---

#### 8. 可以在Spring中注入一个null和空字符串吗

- null

   ：可以注入。在XML中可用  元素；在Java配置中直接赋值 null

   ；用 @Value

    注解时，@Value("${some.prop:#{null}}")

    可以注入null。但注意，默认情况下 @Autowired

    不允许依赖为null（除非 required=false

   ）。
- 空字符串

   ：可以注入。使用 @Value("")

    或 XML 中  即可注入空字符串 ""

   。

示例：

```java
@Value("${my.empty:}") private String emptyStr;  // 属性不存在时注入空字符串
@Value("#{null}") private Object nullObj;
```

在XML中：

```xml
<property name="strValue" value=""/>
<property name="objValue"><null/>property>
```

---

希望以上回答能够清晰解答您的疑问。如有进一步问题，欢迎继续探讨！
