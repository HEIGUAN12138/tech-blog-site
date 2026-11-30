# 关于maven单体项目构建思路分析

> 来源：https://blog.csdn.net/safsdfooo/article/details/155292413  
> 发布：2025-11-28 15:49:16  
> 标签：maven、java  
> 阅读：321

关于maven，与springboot在微服务底层搭建的认识

对于maven这个点。

如果在单体上的理解就是

配置仓库，在idea上配置，然后在pom中引入依赖。

在pom中有一个模板信息，各个板块的内容是什么。

```
    4.0.0

        org.springframework.boot
        spring-boot-starter-parent

        3.0.2

```

```
cn.system.demo
demo
0.0.1-SNAPSHOT
demo
demo

    17

    3.5.14
    1.4.6
    3.9.1
    1.2.18
    8.0.33

        org.springframework.boot
        spring-boot-starter-data-redis

        org.springframework.boot
        spring-boot-starter-validation

        org.springframework.boot
        spring-boot-starter-web

        org.springframework.boot
        spring-boot-devtools
        runtime
        true

        org.springframework.boot
        spring-boot-configuration-processor
        true

        com.mysql
        mysql-connector-j
        ${mysql.connector.version}
        runtime

        com.baomidou
        mybatis-plus-spring-boot3-starter
        ${mybatis.plus.version}

        org.projectlombok
        lombok
        true

        com.github.pagehelper
        pagehelper-spring-boot-starter
        ${pagehelper.version}

        p6spy
        p6spy
        ${p6spy.version}

        com.alibaba
        druid-spring-boot-starter
        ${druid.version}

        org.springframework.boot
        spring-boot-starter-test
        test

        org.springframework.boot
        spring-boot-starter-amqp

            org.apache.maven.plugins
            maven-compiler-plugin

                        org.springframework.boot
                        spring-boot-configuration-processor

                        org.projectlombok
                        lombok

            org.springframework.boot
            spring-boot-maven-plugin

                        org.projectlombok
                        lombok

```

```
````
在配置好了远程仓库，可以拉取私服依赖以后。
就是使用这个pom取构建项目。

网上那些八股说的太浅了。基本上的内容是maven的基本配置。
我们进阶一篇。构建一个成熟的项目，需要了解pom的哪些需求。
在单体上，使用pom取构建项目，哪些是必要的。要成熟的掌握这个，需要掌握什么信息。

我们先分析，这个pom的基本结构。

```xml

    4.0.0

    com.example
    my-project
    1.0.0
    jar

    my-project
    项目描述

        11
        11
        UTF-8

            junit
            junit
            4.13.2
            test

                org.apache.maven.plugins
                maven-compiler-plugin
                3.10.1

                    11
                    11

````

我们拿到一个pom以后，要做什么。要配置什么内容。

这个思路和流程是什么

1.首先要清楚，这个pom是管理底层项目构建的。有哪些信息需要管理和处理

### 1.配置项目的基础信息。

```
com.example
my-project
1.0.0
jar
这个构件信息的说明
```

在这里，说明项目

```
    11
    11
    UTF-8
```

### 2.处理项目的真正的核心，管理依赖

这边讲两个东西

1.pom的机制处理

2.所需依赖插件的配置

机制处理

考虑引入父pom

引入对应的依赖，以及使用版本号进行管理

功能处理

项目处理，对构建项目要使用到哪些依赖。有一个

### 3.使用插件，查看每个依赖提供的方法，可以提供的api

### 4.对于利用idea的机制，查看项目中存在的依赖

### 5.关于使用idea的机制，解决maven冲突
