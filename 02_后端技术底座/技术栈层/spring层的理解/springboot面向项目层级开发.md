Spring Boot 快速入门指南
我来帮你整理和完善这个 Spring Boot 的学习大纲。
一、Spring Boot 核心理念
Spring Boot 本质上是一个脚手架框架，它的核心价值在于：

约定优于配置：提供默认配置，减少样板代码
自动配置：根据引入的依赖自动完成底层配置
快速开发：专注业务逻辑而非基础设施搭建

二、快速创建 Spring Boot 项目
1. 创建方式

Spring Initializr（推荐）：https://start.spring.io/
IDE 插件：IDEA、Eclipse 内置支持
Spring Boot CLI：命令行工具

2. 项目基本结构
project-root/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com.example.demo/
│   │   │       ├── DemoApplication.java    # 启动类
│   │   │       ├── controller/             # 控制器层
│   │   │       ├── service/                # 业务层
│   │   │       ├── repository/             # 数据访问层
│   │   │       ├── entity/                 # 实体类
│   │   │       └── config/                 # 配置类
│   │   └── resources/
│   │       ├── application.yml             # 配置文件
│   │       ├── static/                     # 静态资源
│   │       └── templates/                  # 模板文件
│   └── test/                               # 测试代码
└── pom.xml                                 # Maven 依赖管理
3. 启动类示例
java@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
三、引入和配置技术栈
4. 依赖引入流程（pom.xml）
xml<!-- 1. 继承 Spring Boot 父项目 -->
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.0</version>
</parent>

<dependencies>
    <!-- 2. 引入 starter 依赖 -->
    <!-- Web 开发 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- 数据库访问（MyBatis）-->
    <dependency>
        <groupId>org.mybatis.spring.boot</groupId>
        <artifactId>mybatis-spring-boot-starter</artifactId>
        <version>3.0.3</version>
    </dependency>
    
    <!-- MySQL 驱动 -->
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
    </dependency>
    
    <!-- Redis -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-redis</artifactId>
    </dependency>
</dependencies>
2. 在 Config 包下配置技术栈
示例：Redis 配置类
java@Configuration
public class RedisConfig {
    
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);
        
        // 设置序列化器
        Jackson2JsonRedisSerializer<Object> serializer = new Jackson2JsonRedisSerializer<>(Object.class);
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(serializer);
        
        return template;
    }
}
示例：MyBatis 配置类
java@Configuration
@MapperScan("com.example.demo.mapper")
public class MyBatisConfig {
    
    @Bean
    public SqlSessionFactory sqlSessionFactory(DataSource dataSource) throws Exception {
        SqlSessionFactoryBean factory = new SqlSessionFactoryBean();
        factory.setDataSource(dataSource);
        // 自定义配置
        return factory.getObject();
    }
}
四、YAML 配置详解
3. YAML 基础语法
yaml# 基本键值对
server:
  port: 8080
  
# 对象
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/mydb
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    
# 数组/列表
my-list:
  - value1
  - value2
  - value3

# 行内写法
my-inline-list: [value1, value2, value3]

# 多行文本
description: |
  这是第一行
  这是第二行
  
# 引用其他配置
app:
  name: myapp
  full-name: ${app.name}-service
2. 技术栈配置示例
yamlserver:
  port: 8080
  servlet:
    context-path: /api

spring:
  # 数据源配置
  datasource:
    url: jdbc:mysql://localhost:3306/mydb?useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 5
      
  # Redis 配置
  redis:
    host: localhost
    port: 6379
    password: 
    database: 0
    lettuce:
      pool:
        max-active: 8
        max-idle: 8
        min-idle: 0
        
  # JPA 配置
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true

# MyBatis 配置
mybatis:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.example.demo.entity
  configuration:
    map-underscore-to-camel-case: true
    
# 自定义配置
app:
  version: 1.0.0
  upload-path: /data/upload
3. 读取配置的方式
方式一：@Value 注解
java@Component
public class MyService {
    @Value("${app.version}")
    private String version;
    
    @Value("${server.port}")
    private Integer port;
}
方式二：@ConfigurationProperties
java@Component
@ConfigurationProperties(prefix = "app")
@Data
public class AppConfig {
    private String version;
    private String uploadPath;
}
```

## 五、多环境配置管理

### 1. 配置文件命名规范
```
application.yml              # 公共配置
application-dev.yml          # 开发环境
application-test.yml         # 测试环境
application-prod.yml         # 生产环境
2. application.yml 主配置
yamlspring:
  profiles:
    active: dev  # 激活的环境
    
# 公共配置（所有环境共享）
mybatis:
  mapper-locations: classpath:mapper/*.xml
3. application-dev.yml（开发环境）
yamlserver:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/dev_db
    username: root
    password: dev123
    
  redis:
    host: localhost
    port: 6379

logging:
  level:
    root: INFO
    com.example.demo: DEBUG
4. application-prod.yml（生产环境）
yamlserver:
  port: 80

spring:
  datasource:
    url: jdbc:mysql://prod-server:3306/prod_db
    username: prod_user
    password: ${DB_PASSWORD}  # 从环境变量读取
    
  redis:
    host: redis-cluster
    port: 6379
    password: ${REDIS_PASSWORD}

logging:
  level:
    root: WARN
    com.example.demo: INFO
  file:
    name: /var/logs/app.log
5. 切换环境的方式
方式一：修改配置文件
yamlspring:
  profiles:
    active: prod
方式二：启动参数
bashjava -jar app.jar --spring.profiles.active=prod
方式三：环境变量
bashexport SPRING_PROFILES_ACTIVE=prod
java -jar app.jar
```

#### 方式四：IDEA 配置
```
Run -> Edit Configurations -> Active profiles: prod
六、完整示例：整合常用技术栈
pom.xml
xml<dependencies>
    <!-- Web -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- MyBatis -->
    <dependency>
        <groupId>org.mybatis.spring.boot</groupId>
        <artifactId>mybatis-spring-boot-starter</artifactId>
        <version>3.0.3</version>
    </dependency>
    
    <!-- MySQL -->
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
    </dependency>
    
    <!-- Redis -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-redis</artifactId>
    </dependency>
    
    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
    </dependency>
</dependencies>
application-dev.yml
yamlserver:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/mydb?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    
  redis:
    host: localhost
    port: 6379
    database: 0

mybatis:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.example.demo.entity
  configuration:
    map-underscore-to-camel-case: true
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl

logging:
  level:
    com.example.demo.mapper: DEBUG
这样就完成了 Spring Boot 项目的基础搭建和配置。核心要点是：

通过 starter 依赖快速引入技术栈
在 config 包编写配置类进行自定义配置
使用 YAML 管理应用配置
通过多环境配置文件管理不同部署环境
SSspringboot有哪些常见的注解Spring Boot 常见注解详解
一、核心注解
1. @SpringBootApplication
最重要的注解，标注在启动类上，是以下三个注解的组合：
java@SpringBootApplication
// 等同于：
// @SpringBootConfiguration
// @EnableAutoConfiguration  
// @ComponentScan
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
作用：

@SpringBootConfiguration：标识配置类
@EnableAutoConfiguration：开启自动配置
@ComponentScan：扫描当前包及子包的组件


二、组件注册注解（Bean 注册）
1. @Component
通用组件注解，将类标识为 Spring 管理的 Bean
java@Component
public class MyComponent {
    // 通用组件
}
2. @Controller
标识 MVC 控制器，返回视图
java@Controller
public class PageController {
    
    @RequestMapping("/home")
    public String home() {
        return "home";  // 返回视图名称
    }
}
3. @RestController
@Controller + @ResponseBody 的组合，返回 JSON 数据
java@RestController
@RequestMapping("/api")
public class UserController {
    
    @GetMapping("/users")
    public List<User> getUsers() {
        return userList;  // 自动转为 JSON
    }
}
4. @Service
标识业务逻辑层组件
java@Service
public class UserService {
    
    public User getUserById(Long id) {
        // 业务逻辑
        return user;
    }
}
5. @Repository
标识数据访问层组件，会自动处理数据库异常
java@Repository
public class UserRepository {
    
    public User findById(Long id) {
        // 数据库操作
        return user;
    }
}
6. @Configuration
标识配置类，替代 XML 配置
java@Configuration
public class AppConfig {
    
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
7. @Bean
在配置类中定义 Bean
java@Configuration
public class RedisConfig {
    
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);
        return template;
    }
}

三、依赖注入注解
1. @Autowired
自动装配依赖（Spring 原生）
java@Service
public class UserService {
    
    // 字段注入（不推荐）
    @Autowired
    private UserRepository userRepository;
    
    // 构造器注入（推荐）
    private final UserRepository userRepository;
    
    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    // Setter 注入
    @Autowired
    public void setUserRepository(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
}
2. @Resource
按名称注入（Java 原生，JSR-250）
java@Service
public class UserService {
    
    @Resource(name = "userRepository")
    private UserRepository repository;
}
3. @Qualifier
配合 @Autowired 指定注入的 Bean 名称
java@Service
public class UserService {
    
    @Autowired
    @Qualifier("mysqlUserRepository")
    private UserRepository userRepository;
}
4. @Primary
多个同类型 Bean 时，标记首选 Bean
java@Configuration
public class DataSourceConfig {
    
    @Bean
    @Primary
    public DataSource primaryDataSource() {
        return new HikariDataSource();
    }
    
    @Bean
    public DataSource secondaryDataSource() {
        return new HikariDataSource();
    }
}

四、请求映射注解
1. @RequestMapping
通用请求映射
java@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @RequestMapping(value = "/list", method = RequestMethod.GET)
    public List<User> list() {
        return userList;
    }
}
2. HTTP 方法快捷注解
java@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @GetMapping("/{id}")  // 查询
    public User getUser(@PathVariable Long id) {
        return userService.getById(id);
    }
    
    @PostMapping  // 创建
    public User createUser(@RequestBody User user) {
        return userService.save(user);
    }
    
    @PutMapping("/{id}")  // 更新
    public User updateUser(@PathVariable Long id, @RequestBody User user) {
        return userService.update(id, user);
    }
    
    @DeleteMapping("/{id}")  // 删除
    public void deleteUser(@PathVariable Long id) {
        userService.delete(id);
    }
    
    @PatchMapping("/{id}")  // 部分更新
    public User patchUser(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        return userService.patch(id, updates);
    }
}

五、参数绑定注解
1. @PathVariable
绑定 URL 路径参数
java@GetMapping("/users/{id}")
public User getUser(@PathVariable Long id) {
    return userService.getById(id);
}

@GetMapping("/users/{id}/posts/{postId}")
public Post getUserPost(@PathVariable Long id, @PathVariable Long postId) {
    return postService.getPost(id, postId);
}
2. @RequestParam
绑定 URL 查询参数
java// GET /users?name=张三&age=20
@GetMapping("/users")
public List<User> search(
    @RequestParam String name,
    @RequestParam(required = false, defaultValue = "0") Integer age) {
    return userService.search(name, age);
}
3. @RequestBody
绑定请求体（JSON）
java@PostMapping("/users")
public User createUser(@RequestBody User user) {
    return userService.save(user);
}
4. @RequestHeader
获取请求头
java@GetMapping("/info")
public String getInfo(@RequestHeader("User-Agent") String userAgent) {
    return "User-Agent: " + userAgent;
}
5. @CookieValue
获取 Cookie 值
java@GetMapping("/session")
public String getSession(@CookieValue("JSESSIONID") String sessionId) {
    return "Session ID: " + sessionId;
}

六、配置相关注解
1. @Value
注入配置文件的值
java@Component
public class AppConfig {
    
    @Value("${server.port}")
    private Integer port;
    
    @Value("${app.name:默认应用}")  // 设置默认值
    private String appName;
    
    @Value("${app.version}")
    private String version;
}
2. @ConfigurationProperties
批量注入配置
java@Component
@ConfigurationProperties(prefix = "app")
@Data
public class AppProperties {
    private String name;
    private String version;
    private Integer timeout;
    private List<String> servers;
}
application.yml:
yamlapp:
  name: MyApp
  version: 1.0.0
  timeout: 3000
  servers:
    - server1
    - server2
3. @PropertySource
加载指定的配置文件
java@Configuration
@PropertySource("classpath:custom.properties")
public class CustomConfig {
    
    @Value("${custom.key}")
    private String customValue;
}

七、条件注解
1. @Conditional
根据条件决定是否创建 Bean
java@Configuration
public class ConditionalConfig {
    
    @Bean
    @Conditional(WindowsCondition.class)
    public CommandLineRunner windowsRunner() {
        return args -> System.out.println("Running on Windows");
    }
}
2. @ConditionalOnProperty
根据配置属性决定
java@Configuration
public class FeatureConfig {
    
    @Bean
    @ConditionalOnProperty(name = "feature.cache.enabled", havingValue = "true")
    public CacheManager cacheManager() {
        return new CaffeineCacheManager();
    }
}
3. @ConditionalOnClass
类路径存在某个类时生效
java@Configuration
@ConditionalOnClass(RedisTemplate.class)
public class RedisConfig {
    // 只有引入了 Redis 依赖才会生效
}
4. @ConditionalOnMissingBean
容器中不存在某个 Bean 时生效
java@Configuration
public class DefaultConfig {
    
    @Bean
    @ConditionalOnMissingBean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}

八、事务注解
@Transactional
声明事务管理
java@Service
public class UserService {
    
    @Transactional  // 方法级事务
    public void transferMoney(Long fromId, Long toId, BigDecimal amount) {
        userRepository.deduct(fromId, amount);
        userRepository.add(toId, amount);
    }
    
    @Transactional(
        rollbackFor = Exception.class,  // 遇到所有异常都回滚
        timeout = 30,  // 超时时间（秒）
        isolation = Isolation.READ_COMMITTED,  // 隔离级别
        propagation = Propagation.REQUIRED  // 传播行为
    )
    public void complexOperation() {
        // 业务逻辑
    }
}

九、异常处理注解
1. @ControllerAdvice
全局异常处理器
java@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(Exception.class)
    public Result handleException(Exception e) {
        return Result.error("系统错误: " + e.getMessage());
    }
    
    @ExceptionHandler(UserNotFoundException.class)
    public Result handleUserNotFound(UserNotFoundException e) {
        return Result.error(404, e.getMessage());
    }
}
2. @ExceptionHandler
处理特定异常
java@RestController
public class UserController {
    
    @ExceptionHandler(IllegalArgumentException.class)
    public Result handleIllegalArgument(IllegalArgumentException e) {
        return Result.error("参数错误: " + e.getMessage());
    }
}

十、验证注解（JSR-303）
需要引入依赖：
xml<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
常用验证注解
java@Data
public class UserDTO {
    
    @NotNull(message = "用户名不能为空")
    @Size(min = 3, max = 20, message = "用户名长度必须在3-20之间")
    private String username;
    
    @NotBlank(message = "密码不能为空")
    @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,}$", 
             message = "密码至少8位，包含字母和数字")
    private String password;
    
    @Email(message = "邮箱格式不正确")
    private String email;
    
    @Min(value = 18, message = "年龄不能小于18岁")
    @Max(value = 100, message = "年龄不能大于100岁")
    private Integer age;
    
    @Past(message = "生日必须是过去的日期")
    private LocalDate birthday;
}
在 Controller 中使用
java@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @PostMapping
    public Result createUser(@Valid @RequestBody UserDTO userDTO) {
        // @Valid 触发验证
        return Result.success(userService.create(userDTO));
    }
}

十一、AOP 注解
1. @Aspect
声明切面类
java@Aspect
@Component
public class LogAspect {
    
    @Before("execution(* com.example.demo.service.*.*(..))")
    public void beforeMethod(JoinPoint joinPoint) {
        System.out.println("方法执行前: " + joinPoint.getSignature().getName());
    }
    
    @After("execution(* com.example.demo.service.*.*(..))")
    public void afterMethod() {
        System.out.println("方法执行后");
    }
    
    @Around("execution(* com.example.demo.service.*.*(..))")
    public Object aroundMethod(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.currentTimeMillis();
        Object result = pjp.proceed();
        long end = System.currentTimeMillis();
        System.out.println("方法耗时: " + (end - start) + "ms");
        return result;
    }
}

十二、定时任务注解
@Scheduled
定时执行任务
java@Component
@EnableScheduling  // 在启动类或配置类上启用
public class ScheduledTasks {
    
    // 固定延迟（上次执行完毕后延迟）
    @Scheduled(fixedDelay = 5000)
    public void task1() {
        System.out.println("每5秒执行一次");
    }
    
    // 固定频率（从上次开始计时）
    @Scheduled(fixedRate = 10000)
    public void task2() {
        System.out.println("每10秒执行一次");
    }
    
    // Cron 表达式
    @Scheduled(cron = "0 0 2 * * ?")  // 每天凌晨2点
    public void task3() {
        System.out.println("定时任务执行");
    }
}

十三、异步注解
@Async
异步执行方法
java@Service
public class AsyncService {
    
    @Async  // 需在启动类添加 @EnableAsync
    public void sendEmail(String email) {
        // 异步发送邮件
        System.out.println("发送邮件到: " + email);
    }
    
    @Async
    public CompletableFuture<String> asyncTask() {
        // 返回异步结果
        return CompletableFuture.completedFuture("任务完成");
    }
}

十四、缓存注解
常用缓存注解
java@Service
public class UserService {
    
    @Cacheable(value = "users", key = "#id")  // 查询时缓存
    public User getById(Long id) {
        return userRepository.findById(id);
    }
    
    @CachePut(value = "users", key = "#user.id")  // 更新缓存
    public User update(User user) {
        return userRepository.save(user);
    }
    
    @CacheEvict(value = "users", key = "#id")  // 删除缓存
    public void delete(Long id) {
        userRepository.deleteById(id);
    }
    
    @CacheEvict(value = "users", allEntries = true)  // 清空所有缓存
    public void deleteAll() {
        userRepository.deleteAll();
    }
}

十五、其他常用注解
1. @Data（Lombok）
自动生成 getter/setter/toString 等方法
java@Data
public class User {
    private Long id;
    private String username;
    private String email;
}
2. @Slf4j（Lombok）
自动注入日志对象
java@Slf4j
@Service
public class UserService {
    
    public void doSomething() {
        log.info("执行操作");
        log.error("发生错误", exception);
    }
}
3. @JsonIgnore（Jackson）
序列化时忽略字段
java@Data
public class User {
    private Long id;
    private String username;
    
    @JsonIgnore  // 返回 JSON 时不包含密码
    private String password;
}

注解使用建议

依赖注入推荐构造器注入（配合 final 和 @RequiredArgsConstructor）
Controller 层用 @RestController（返回 JSON）或 @Controller（返回视图）
批量配置用 @ConfigurationProperties 代替多个 @Value
事务注解加在 Service 层，不要加在 Controller
全局异常处理使用 @RestControllerAdvice
参数验证使用 @Valid + JSR-303 注解

这些是 Spring Boot 开发中最常用的注解，掌握它们能够大大提升开发效率！

