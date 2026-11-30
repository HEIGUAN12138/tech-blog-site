# mybatis基于xml开发的最佳时间实践

> 来源：https://blog.csdn.net/safsdfooo/article/details/155821670  
> 发布：2025-12-15 07:53:21  
> 标签：mybatis、xml、microsoft  
> 阅读：256

我们对于一个场景可以设计一个sql。然后查询出来数据

但是我们知道，如果springboot要访问mysql，需要jdbc，来吧java对象变成sql，然后从，mysql拿数据。

由于简化操作，有了mybatis这个框架。就是有这个框架就是减少工作量，因为java本身要把java对象变成sql，执行有大量的其他工作要做。

我们今天来研究一下xml和sql的相互交互的机制。

首先，我们在infer接口了些一个接口，

在具体的xml写sql实现。

我们从一个demo来认识。主题就是基于xml开发sql

```
@Mapper // 告诉 Spring 这是一个 MyBatis Mapper
public interface UserMapper {
    User getUserById(Integer id);
    List getAllUsers();
}
```

```

        SELECT id, name, email
        FROM user
        WHERE id = #{id}

        SELECT id, name, email
        FROM user

```

这两个东西，其实是mybatis设计的一套东西。

我们按照步骤来逐步分析这个东西的工作机制

第一个阶段：准备sql，去执行

1。xml里的sql实体获取到来自java的参数

由于这个获取参数不确定，所以要有动态sql获取机制来处理这个参数相关的

2.sql查询的字段java实体类和sql映射

下一个阶段就是构建sql和实体类构建对应

也就是sql查询的时候要as对应一下

在下一个阶段就是结果集映射阶段

也就是从sql拿到的数据，要sql的表和java的类对应起来

只要对应起来。

那么，我们一次完整的基于xml，开发就完成了。

这个只是一次交互的最简单的流程的demo，并不是项目中，常用的demo。

我们来熟悉一下项目中常用的demo。

也就是，多条件模糊分页查询。

这个时候，我们需要掌握两个概念

1.什么是多条件，分页模糊查询

2.xml提供了哪些机制，供我们来处理这个多条件分页模糊查询。
