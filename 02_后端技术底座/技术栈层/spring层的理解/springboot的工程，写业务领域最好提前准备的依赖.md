# springboot的工程，写业务领域最好提前准备的依赖

> 来源：https://blog.csdn.net/safsdfooo/article/details/161366960  
> 发布：2026-05-24 16:59:34  
> 标签：spring boot、后端、java  
> 阅读：323

springboot的工程，写业务领域最好提前准备的依赖

我们在写业务领域代码的时候，应该提前准备哪些依赖。

这里做一个小范围的总结

尽量全一点

1.springboot-starter相关的依赖

2.web相关的依赖

3.连接mysql相关的依赖

4.连接redis相关的依赖

5.连接mq相关的依赖

6.工具类相关的依赖

谷歌的guava

hutools

7.方便开发相关的依赖

devtools

lombok

8.其他

处理json相关的依赖

明白了，按你给出的分类顺序来组织，一个不漏，尽量全面。下面直接贴出可直接粘贴到 `pom.xml` 的依赖（版本部分建议用属性统一管理，这里给出具体版本示例）。

---

#### 1. Spring Boot Starter 相关依赖

这些是任何业务工程的基础骨架。

```xml
<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starterartifactId>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-testartifactId>
    <scope>testscope>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-aopartifactId>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-validationartifactId>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-configuration-processorartifactId>
    <optional>trueoptional>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-actuatorartifactId>
dependency>
```

---

#### 2. Web 相关依赖

```xml
<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-webartifactId>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-websocketartifactId>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-webfluxartifactId>
dependency>
```

---

#### 3. 连接 MySQL 相关依赖

```xml
<dependency>
    <groupId>mysqlgroupId>
    <artifactId>mysql-connector-javaartifactId>
    <scope>runtimescope>
dependency>

<dependency>
    <groupId>com.baomidougroupId>
    <artifactId>mybatis-plus-boot-starterartifactId>
    <version>3.5.5version>
dependency>

<dependency>
    <groupId>com.alibabagroupId>
    <artifactId>druid-spring-boot-starterartifactId>
    <version>1.2.20version>
dependency>

<dependency>
    <groupId>com.github.pagehelpergroupId>
    <artifactId>pagehelper-spring-boot-starterartifactId>
    <version>2.1.0version>
dependency>
```

---

#### 4. 连接 Redis 相关依赖

```xml
<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-data-redisartifactId>
dependency>

<dependency>
    <groupId>org.apache.commonsgroupId>
    <artifactId>commons-pool2artifactId>
dependency>

<dependency>
    <groupId>org.redissongroupId>
    <artifactId>redisson-spring-boot-starterartifactId>
    <version>3.27.2version>
dependency>
```

---

#### 5. 连接 MQ 相关依赖（按实际中间件选择）

```xml
<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-amqpartifactId>
dependency>

<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-starter-kafkaartifactId>
dependency>

<dependency>
    <groupId>org.apache.rocketmqgroupId>
    <artifactId>rocketmq-spring-boot-starterartifactId>
    <version>2.2.3version>
dependency>
```

---

#### 6. 工具类相关依赖

```xml
<dependency>
    <groupId>com.google.guavagroupId>
    <artifactId>guavaartifactId>
    <version>33.0.0-jreversion>
dependency>

<dependency>
    <groupId>cn.hutoolgroupId>
    <artifactId>hutool-allartifactId>
    <version>5.8.26version>
dependency>

<dependency>
    <groupId>org.apache.commonsgroupId>
    <artifactId>commons-lang3artifactId>
dependency>
<dependency>
    <groupId>org.apache.commonsgroupId>
    <artifactId>commons-collections4artifactId>
    <version>4.4version>
dependency>
<dependency>
    <groupId>commons-iogroupId>
    <artifactId>commons-ioartifactId>
    <version>2.15.1version>
dependency>

<dependency>
    <groupId>org.mapstructgroupId>
    <artifactId>mapstructartifactId>
    <version>1.5.5.Finalversion>
dependency>
<dependency>
    <groupId>org.mapstructgroupId>
    <artifactId>mapstruct-processorartifactId>
    <version>1.5.5.Finalversion>
    <scope>providedscope>
dependency>
```

---

#### 7. 方便开发相关的依赖

```xml
<dependency>
    <groupId>org.springframework.bootgroupId>
    <artifactId>spring-boot-devtoolsartifactId>
    <scope>runtimescope>
    <optional>trueoptional>
dependency>

<dependency>
    <groupId>org.projectlombokgroupId>
    <artifactId>lombokartifactId>
    <scope>providedscope>
dependency>

<dependency>
    <groupId>com.github.javafakergroupId>
    <artifactId>javafakerartifactId>
    <version>1.0.2version>
    <scope>testscope>
dependency>
```

---

#### 8. 其他（处理 JSON 相关的依赖）

Spring Boot Web 默认已内置 Jackson，一般不需要额外加。若需要其他 JSON 库：

```xml
<dependency>
    <groupId>com.google.code.gsongroupId>
    <artifactId>gsonartifactId>
dependency>

<dependency>
    <groupId>com.alibaba.fastjson2groupId>
    <artifactId>fastjson2artifactId>
    <version>2.0.43version>
dependency>

<dependency>
    <groupId>com.jayway.jsonpathgroupId>
    <artifactId>json-pathartifactId>
dependency>

<dependency>
    <groupId>com.thoughtworks.xstreamgroupId>
    <artifactId>xstreamartifactId>
    <version>1.4.20version>
dependency>
```

---

### 补充说明

- 以上依赖中未标注版本号的部分，由 spring-boot-starter-parent

    统一管理版本，无需填写。
- 标注了  的属于第三方库，建议在  或  中统一版本。
- 生产环境中按需裁剪（例如只选一种 MQ、一种 JSON 库），不要全部引入。
- 如果需要分布式事务、定时任务、工作流等更专业的领域，属于“业务领域特定依赖”，未包含在此基础清单中。
