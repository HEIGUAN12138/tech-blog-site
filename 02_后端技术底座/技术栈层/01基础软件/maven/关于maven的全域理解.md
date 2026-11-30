# 关于maven的全域理解

> 来源：https://blog.csdn.net/safsdfooo/article/details/155455828  
> 发布：2025-12-03 22:54:43  
> 标签：maven、spring boot、java  
> 阅读：216

关于maven的全域理解

1.到底什么是maven

maven是一个概念的名词，每个人对这个概念的理解都不一样。我们从应用场景来认识maven。我们有一套springboot的源码。

中间就有个疑问，这个springboot是如何启动的。如何编译运行的。这个就是maven的机制在起作用。他就是处理源代码，让springboot项目能正常启动，打包的这么一套机制。认识maven就要从springboot这种项目里入手，因为maven就是解决springboot能正常运行的机制。

这里基础的就不说了，比方说，windows电脑如何配置maven，idea如何创建一个mave项目。我们直接深入到springboot的pom配置。一切springboot的构建信息，都在pom里完成。

我们分两个来讲，一个是单独一个模块，也就是一个单体项目。另外一个则是微服务项目，多项目聚合管理。

首先我们来一个标准单体项目构建的pom

````xml
```xml

<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0modelVersion>

    <parent>
        <groupId>org.springframework.bootgroupId>
        <artifactId>spring-boot-starter-parentartifactId>
        <version>2.7.1version>
        <relativePath/>
    parent>

    <groupId>com.wwgroupId>
    <artifactId>nameartifactId>
    <version>0.0.1-SNAPSHOTversion>
    <packaging>jarpackaging>
    <name>boengongyename>
    <description>工业项目description>

    <properties>

        <java.version>1.8java.version>
        <maven.compiler.source>1.8maven.compiler.source>
        <maven.compiler.target>1.8maven.compiler.target>

        <project.build.sourceEncoding>UTF-8project.build.sourceEncoding>
        <project.reporting.outputEncoding>UTF-8project.reporting.outputEncoding>
        <maven.compiler.encoding>UTF-8maven.compiler.encoding>

        <skipTests>trueskipTests>

        <mybatis-plus.version>3.5.2mybatis-plus.version>
        <druid.version>1.2.11druid.version>
        <fastjson.version>1.2.83fastjson.version>
        <hutool.version>5.8.11hutool.version>
        <easyexcel.version>3.1.1easyexcel.version>
        <poi.version>4.1.2poi.version>
        <swagger.version>2.9.2swagger.version>
        <pagehelper.version>1.4.6pagehelper.version>
        <activemq.version>5.16.5activemq.version>
        <dynamic-datasource.version>3.5.2dynamic-datasource.version>
    properties>

    <profiles>

        <profile>
            <id>devid>
            <properties>
                <profile.active>devprofile.active>
                <profile.name>开发环境profile.name>
            properties>
            <activation>

                <activeByDefault>trueactiveByDefault>
            activation>
        profile>

        <profile>
            <id>testid>
            <properties>
                <profile.active>testprofile.active>
                <profile.name>测试环境profile.name>
            properties>
        profile>

        <profile>
            <id>uatid>
            <properties>
                <profile.active>uatprofile.active>
                <profile.name>预生产环境profile.name>
            properties>
        profile>

        <profile>
            <id>prodid>
            <properties>
                <profile.active>prodprofile.active>
                <profile.name>生产环境profile.name>
            properties>
        profile>
    profiles>

    <dependencies>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-webartifactId>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-validationartifactId>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-data-redisartifactId>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-configuration-processorartifactId>
            <optional>trueoptional>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-testartifactId>
            <scope>testscope>
        dependency>

        <dependency>
            <groupId>com.baomidougroupId>
            <artifactId>mybatis-plus-boot-starterartifactId>
            <version>${mybatis-plus.version}version>
        dependency>

        <dependency>
            <groupId>com.baomidougroupId>
            <artifactId>mybatis-plus-generatorartifactId>
            <version>${mybatis-plus.version}version>
        dependency>

        <dependency>
            <groupId>com.baomidougroupId>
            <artifactId>dynamic-datasource-spring-boot-starterartifactId>
            <version>${dynamic-datasource.version}version>
        dependency>

        <dependency>
            <groupId>com.github.pagehelpergroupId>
            <artifactId>pagehelper-spring-boot-starterartifactId>
            <version>${pagehelper.version}version>
        dependency>

        <dependency>
            <groupId>mysqlgroupId>
            <artifactId>mysql-connector-javaartifactId>
        dependency>

        <dependency>
            <groupId>org.postgresqlgroupId>
            <artifactId>postgresqlartifactId>
        dependency>

        <dependency>
            <groupId>com.microsoft.sqlservergroupId>
            <artifactId>mssql-jdbcartifactId>
        dependency>

        <dependency>
            <groupId>com.alibabagroupId>
            <artifactId>druid-spring-boot-starterartifactId>
            <version>${druid.version}version>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-data-jpaartifactId>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-integrationartifactId>
        dependency>

        <dependency>
            <groupId>org.springframework.integrationgroupId>
            <artifactId>spring-integration-mqttartifactId>
        dependency>

        <dependency>
            <groupId>org.springframework.bootgroupId>
            <artifactId>spring-boot-starter-activemqartifactId>
        dependency>

        <dependency>
            <groupId>org.apache.activemqgroupId>
            <artifactId>activemq-poolartifactId>
            <version>${activemq.version}version>
        dependency>

        <dependency>
            <groupId>org.messaginghubgroupId>
            <artifactId>pooled-jmsartifactId>
        dependency>

        <dependency>
            <groupId>org.projectlombokgroupId>
            <artifactId>lombokartifactId>
            <optional>trueoptional>
        dependency>

        <dependency>
            <groupId>cn.hutoolgroupId>
            <artifactId>hutool-allartifactId>
            <version>${hutool.version}version>
        dependency>

        <dependency>
            <groupId>com.google.guavagroupId>
            <artifactId>guavaartifactId>
            <version>31.1-jreversion>
        dependency>

        <dependency>
            <groupId>com.alibabagroupId>
            <artifactId>fastjsonartifactId>
            <version>${fastjson.version}version>
        dependency>

        <dependency>
            <groupId>com.google.code.gsongroupId>
            <artifactId>gsonartifactId>
        dependency>

        <dependency>
            <groupId>org.apache.commonsgroupId>
            <artifactId>commons-csvartifactId>
            <version>1.9.0version>
        dependency>

        <dependency>
            <groupId>org.apache.commonsgroupId>
            <artifactId>commons-math3artifactId>
            <version>3.6.1version>
        dependency>

        <dependency>
            <groupId>commons-iogroupId>
            <artifactId>commons-ioartifactId>
            <version>2.11.0version>
        dependency>

        <dependency>
            <groupId>commons-fileuploadgroupId>
            <artifactId>commons-fileuploadartifactId>
            <version>1.4version>
        dependency>

        <dependency>
            <groupId>com.alibabagroupId>
            <artifactId>easyexcelartifactId>
            <version>${easyexcel.version}version>
        dependency>

        <dependency>
            <groupId>org.apache.poigroupId>
            <artifactId>poiartifactId>
            <version>${poi.version}version>
        dependency>

        <dependency>
            <groupId>org.apache.poigroupId>
            <artifactId>poi-ooxmlartifactId>
            <version>${poi.version}version>
        dependency>

        <dependency>
            <groupId>io.springfoxgroupId>
            <artifactId>springfox-swagger2artifactId>
            <version>${swagger.version}version>
        dependency>

        <dependency>
            <groupId>io.springfoxgroupId>
            <artifactId>springfox-swagger-uiartifactId>
            <version>${swagger.version}version>
        dependency>

        <dependency>
            <groupId>org.apache.httpcomponentsgroupId>
            <artifactId>httpclientartifactId>
        dependency>

        <dependency>
            <groupId>dom4jgroupId>
            <artifactId>dom4jartifactId>
            <version>1.6.1version>
        dependency>

        <dependency>
            <groupId>org.bouncycastlegroupId>
            <artifactId>bcprov-jdk15onartifactId>
            <version>1.70version>
        dependency>

        <dependency>
            <groupId>org.freemarkergroupId>
            <artifactId>freemarkerartifactId>
        dependency>

        <dependency>
            <groupId>com.smartbigroupId>
            <artifactId>smartbi-commonartifactId>
            <version>1.0version>
        dependency>

        <dependency>
            <groupId>com.smartbigroupId>
            <artifactId>smartbi-sdkartifactId>
            <version>1.0version>
        dependency>

        <dependency>
            <groupId>com.smartbigroupId>
            <artifactId>smartbi-daoartifactId>
            <version>1.0version>
        dependency>

        <dependency>
            <groupId>com.smartbigroupId>
            <artifactId>smartbi-frameworkartifactId>
            <version>1.0version>
        dependency>

        <dependency>
            <groupId>com.smartbigroupId>
            <artifactId>smartbi-freequeryartifactId>
            <version>1.0version>
        dependency>

    dependencies>

    <build>

        <finalName>${project.artifactId}-${project.version}finalName>

        <resources>

            <resource>
                <directory>src/main/resourcesdirectory>

                <filtering>truefiltering>
                <includes>
                    <include>**/*.ymlinclude>
                    <include>**/*.yamlinclude>
                    <include>**/*.propertiesinclude>
                    <include>**/*.xmlinclude>
                includes>
            resource>

            <resource>
                <directory>src/main/resourcesdirectory>
                <filtering>falsefiltering>
                <excludes>
                    <exclude>**/*.ymlexclude>
                    <exclude>**/*.yamlexclude>
                    <exclude>**/*.propertiesexclude>
                    <exclude>**/*.xmlexclude>
                excludes>
            resource>
        resources>

        <plugins>

            <plugin>
                <groupId>org.springframework.bootgroupId>
                <artifactId>spring-boot-maven-pluginartifactId>
                <version>2.7.1version>
                <configuration>

                    <includeSystemScope>trueincludeSystemScope>

                    <excludes>
                        <exclude>
                            <groupId>org.projectlombokgroupId>
                            <artifactId>lombokartifactId>
                        exclude>
                    excludes>

                    <jvmArguments>
                        -Xms512m -Xmx1024m
                        -XX:MetaspaceSize=128m -XX:MaxMetaspaceSize=256m
                        -XX:+UseG1GC
                        -XX:+HeapDumpOnOutOfMemoryError
                        -XX:HeapDumpPath=/tmp/heapdump.hprof
                        -Dfile.encoding=UTF-8
                        -Duser.timezone=GMT+08
                    jvmArguments>
                configuration>
                <executions>
                    <execution>
                        <goals>
                            <goal>repackagegoal>
                        goals>
                    execution>
                executions>
            plugin>

            <plugin>
                <groupId>org.apache.maven.pluginsgroupId>
                <artifactId>maven-compiler-pluginartifactId>
                <version>3.8.1version>
                <configuration>
                    <source>${java.version}source>
                    <target>${java.version}target>
                    <encoding>${project.build.sourceEncoding}encoding>

                    <showWarnings>trueshowWarnings>

                    <verbose>falseverbose>

                    <compilerArgs>
                        <arg>-parametersarg>
                    compilerArgs>
                configuration>
            plugin>

            <plugin>
                <groupId>org.apache.maven.pluginsgroupId>
                <artifactId>maven-resources-pluginartifactId>
                <version>3.2.0version>
                <configuration>
                    <encoding>${project.build.sourceEncoding}encoding>

                    <useDefaultDelimiters>trueuseDefaultDelimiters>
                configuration>
            plugin>

            <plugin>
                <groupId>org.apache.maven.pluginsgroupId>
                <artifactId>maven-surefire-pluginartifactId>
                <version>2.22.2version>
                <configuration>

                    <skipTests>${skipTests}skipTests>

                    <testFailureIgnore>truetestFailureIgnore>

                    <parallel>methodsparallel>
                    <threadCount>4threadCount>

                    <argLine>
                        -Dfile.encoding=UTF-8
                        -Xms256m -Xmx512m
                    argLine>
                configuration>
            plugin>

            <plugin>
                <groupId>org.apache.maven.pluginsgroupId>
                <artifactId>maven-jar-pluginartifactId>
                <version>3.2.0version>
                <configuration>
                    <archive>
                        <manifest>
                            <addClasspath>trueaddClasspath>
                            <classpathPrefix>lib/classpathPrefix>

                        manifest>
                        <manifestEntries>

                            <Built-By>${user.name}Built-By>
                            <Build-Time>${maven.build.timestamp}Build-Time>
                            <Implementation-Version>${project.version}Implementation-Version>
                        manifestEntries>
                    archive>
                configuration>
            plugin>

            <plugin>
                <groupId>org.apache.maven.pluginsgroupId>
                <artifactId>maven-source-pluginartifactId>
                <version>3.2.1version>
                <executions>
                    <execution>
                        <id>attach-sourcesid>
                        <goals>
                            <goal>jar-no-forkgoal>
                        goals>
                    execution>
                executions>
            plugin>

            <plugin>
                <groupId>org.apache.maven.pluginsgroupId>
                <artifactId>maven-dependency-pluginartifactId>
                <version>3.3.0version>
            plugin>

        plugins>
    build>

project>
````

```
我们简单分析一下这个pom写的思路。

1.首先说明必要的项目信息
2.项目继承springboot项目
3.项目的一些基本构件信息，utf-8，使用的java语言。
4.使用依赖的版本号
5.使用的依赖
6.多环境配置
7.springboot打包插件
```
