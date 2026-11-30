# 关于使用设计模式来写出好代码（ 设计模式，是设计类的技巧 不是new对象的技巧）

> 来源：https://blog.csdn.net/safsdfooo/article/details/160526674  
> 发布：2026-04-26 23:50:21  
> 标签：设计模式  
> 阅读：371

这篇文章是沉淀写代码的思路

是工程领域，写好代码的沉淀。

前面已经了解到面向对象的代码相关

对于一个类，成员变量，方法，构造方法

集合，泛型，用来装更多的变量

对于多个类之间的关系：组合，内部类，继承多态，接口实现。

我们也知道这个东西创造出来。

是为了把一大堆程序解耦。

我们学习这个，就是为了把程序代码解耦。

在写代码时候，合适的时候创建类，

合适的时候，使用类的方法。

解耦代码

当然，这是解耦的艺术。

写好代码，还有其他的比方说优雅的取变量名字。

这里在说一个概念。

就是设计模式。

这里就不讲设计模式是什么了。

那玩意很多人都写过，介绍过，介绍完也记不住

就是没抓住核心的概念。

设计模式，23个

主要分为3类

1.创造类（创建模式）

2.写代码技巧（结构型模式）

3.行为型模式

我下午花时间，研究了一下结构型模式。

这里就直接点破这个设计模式的核心的点。

设计模式，是设计类的技巧

不是new对象的技巧

写出优雅的代码

使用面向对象提供的，组合，继承多态，接口。

其实还不够。

业务场景很复杂。

这里可以学习一下，设计模式提供的思路和方法。

这个结构型设计模式

我们写代码是怎么写的

写类模板，然后在其他工作类上面写对象，

然后用对象，调用类提供的方法和成员变量。

但是想要在这个层面玩出花来，就要学习设计模式了。

### 使用结构：公共复用

代理模式，直接使用spring提供的aop就好了，底层已经实现了动态代理

### 纯粹复杂“”：

桥接模式，解决的是两个维度的类变化不确定的问题。

这样的需求其实不多，小需求，多写点代码就能解决

这个本质上是两个类有公共点不变的东西，并且相互有关系

使用成员变量，构造器，方法。

在创建对象的时候更有规律

### 使用结构，提供入口

适配器模式，

使用方法重载，解决接口不兼容的问题

外观模式

他核心解决的，就是让类，变成一个大的入口。

只要传参进来，就可以处理大量的功能。

### 使用结构，让类承载更多的数据。

装饰器模式（增加数据）：用成员变量，构造器，和方法，实现多继承的效果

组合模式（增加数据）：

他的核心，就是让类，变成一个更复杂的数据结构。

一个类里面有其他类的对象，作为成员变量，然后写个方法，可以往这个类实例化的对象里，

增加成员变量的对象。

> **补充：什么是“结构型模式”？**
>
> 结构型模式关注“类与对象如何组合成更大的结构”，同时保持结构的灵活和高效。
>
> 核心技巧：**用组合 + 接口 + 委托**，代替直接继承带来的强耦合。

### 使用结构：公共复用

代理模式，直接使用spring提供的aop就好了，底层已经实现了动态代理

> **补充代码示意（JDK动态代理）**
>
>
> ```java
> // 公共接口
> interface UserService {
>     void saveUser(String name);
> }
> // 真实类
> class UserServiceImpl implements UserService {
>     public void saveUser(String name) {
>         System.out.println("保存用户：" + name);
>     }
> }
>
> // 代理增强（如日志、事务）
> InvocationHandler handler = (proxy, method, args) -> {
>     System.out.println("开始事务");
>     Object result = method.invoke(new UserServiceImpl(), args);
>     System.out.println("提交事务");
>     return result;
> };
> UserService proxy = (UserService) Proxy.newProxyInstance(
>     UserService.class.getClassLoader(),
>     new Class[]{UserService.class},
>     handler);
> proxy.saveUser("小明");
> ```
>
>
> 这里你已经不需要手动写代理类 —— Spring AOP 底层就是这样帮你生成代理对象，从而实现“公共复用”（日志、缓存、权限）。

### 纯粹复杂“”：

桥接模式，解决的是两个维度的类变化不确定的问题。

这样的需求其实不多，小需求，多写点代码就能解决

这个本质上是两个类有公共点不变的东西，并且相互有关系

使用成员变量，构造器，方法。

在创建对象的时候更有规律

> **补充例子：形状 + 颜色**
>
>
> ```java
> interface Color { String fill(); }
> class Red implements Color { public String fill() { return "红色"; } }
> class Blue implements Color { public String fill() { return "蓝色"; } }
>
> abstract class Shape {
>     protected Color color;  // 桥接：持有另一个维度
>     public Shape(Color color) { this.color = color; }
>     abstract void draw();
> }
>
> class Circle extends Shape {
>     public Circle(Color color) { super(color); }
>     void draw() { System.out.println("圆形，" + color.fill()); }
> }
>
> // 使用
> new Circle(new Red()).draw();  // 圆形，红色
> ```
>
>
> 如果不用桥接，你需要写 `RedCircle`、`BlueCircle`、`RedSquare`… 组合爆炸。
>
> 桥接把“两个变化维度”分离，各自独立扩展。

### 使用结构，提供入口

适配器模式，

使用方法重载，解决接口不兼容的问题

> **补充例子：电源适配器思想**
>
>
> ```java
> // 你有的接口
> interface NewSystem {
>     void request(String json);
> }
>
> // 旧系统
> class OldSystem {
>     void specificRequest(String xml) { System.out.println("旧系统处理：" + xml); }
> }
>
> // 适配器
> class Adapter implements NewSystem {
>     private OldSystem old = new OldSystem();
>     public void request(String json) {
>         String xml = convert(json);
>         old.specificRequest(xml);
>     }
>     private String convert(String json) { return "" + json + ""; }
> }
> ```
>
>
> 适配器没有改变原有类，只是**加了一层转换**，让“不兼容的接口”能一起工作。

外观模式

他核心解决的，就是让类，变成一个大的入口。

只要传参进来，就可以处理大量的功能。

> **补充例子：一键下单外观**
>
>
> ```java
> class OrderFacade {
>     public void placeOrder(String productId, int count) {
>         new StockService().check(productId);
>         new PaymentService().pay(productId, count);
>         new LogisticsService().ship(productId);
>         System.out.println("下单完成");
>     }
> }
> // 客户端只调用这一行
> new OrderFacade().placeOrder("book001", 1);
> ```
>
>
> 外观模式不消灭背后的复杂，而是**给你一个简单的遥控器**。

### 使用结构，让类承载更多的数据。

装饰器模式（增加数据）：用成员变量，构造器，和方法，实现多继承的效果

> **补充例子：给咖啡加料**
>
>
> ```java
> interface Coffee { int cost(); }
> class BlackCoffee implements Coffee { public int cost() { return 10; } }
>
> class MilkDecorator implements Coffee {
>     private Coffee coffee;
>     public MilkDecorator(Coffee coffee) { this.coffee = coffee; }
>     public int cost() { return coffee.cost() + 3; }
> }
>
> // 使用
> Coffee c = new MilkDecorator(new BlackCoffee());
> System.out.println(c.cost());  // 13
> ```
>
>
> 继承是静态的（编译时），装饰器是动态的（运行时）。
>
> 你可以一层一层“包裹”对象，无限扩展行为。

组合模式（增加数据）：

他的核心，就是让类，变成一个更复杂的数据结构。

一个类里面有其他类的对象，作为成员变量，然后写个方法，可以往这个类实例化的对象里，

增加成员变量的对象。

> **补充例子：文件系统**
>
>
> ```java
> interface FileSystemNode {
>     void show();
> }
>
> class File implements FileSystemNode {
>     private String name;
>     public File(String name) { this.name = name; }
>     public void show() { System.out.println("文件：" + name); }
> }
>
> class Folder implements FileSystemNode {
>     private String name;
>     private List<FileSystemNode> children = new ArrayList<>();
>     public Folder(String name) { this.name = name; }
>     public void add(FileSystemNode node) { children.add(node); }
>     public void show() {
>         System.out.println("文件夹：" + name);
>         for (FileSystemNode child : children) child.show();
>     }
> }
>
> // 使用
> Folder root = new Folder("根目录");
> root.add(new File("a.txt"));
> Folder sub = new Folder("子目录");
> sub.add(new File("b.txt"));
> root.add(sub);
> root.show();
> ```
>
>
> 这就是“类承载更多数据”的真正含义：**一个对象可以像容器一样，装下其它同类/不同类对象**，形成树形结构。
