# 对于多线程补充知识--Threadlocal

> 来源：https://blog.csdn.net/safsdfooo/article/details/160593396  
> 发布：2026-04-28 14:52:32  
> 标签：java、jvm、开发语言  
> 阅读：507

这篇文章沉淀一下

对于开发者来说，需要对Threadlocal产生那些层面，哪些领域的认识。

才算完整的，好的认识

1.Threadlocal是什么，逻辑上怎么定义，在什么领域起作用

2.Threadlocal在代码层面应该怎么用

3.Threadlocal在实际项目中代码层面，应该注意什么

4.Threadlocal的原理是什么

### 1.Threadlocal是什么，逻辑上怎么定义，在什么领域起作用

> ThreadLocal 是"线程的私有储物柜"，每个线程有自己的隔间，放进去的东西只有自己能看到。

### 2.Threadlocal在代码层面应该怎么用

详细讲解在 `psvm`（public static void main）中如何使用 `ThreadLocal`。

### 1. 核心理解：ThreadLocal 的归属关系

```java
// ThreadLocal 是一个对象，存储在堆内存中
// 但这个对象内部维护了一个"线程-值"的映射表
ThreadLocal<Integer> threadLocal = new ThreadLocal<>();

// 当不同线程调用时：
线程1调用 threadLocal.set(100) → 实际存储 (线程1, 100)
线程2调用 threadLocal.set(200) → 实际存储 (线程2, 200)
线程1调用 threadLocal.get()    → 返回 100（因为当前是线程1）
```

**关键点**：`ThreadLocal` 对象本身只有一个，但它在内部为每个线程保存了不同的值副本。

---

### 2. 在 main 方法中使用的完整示例

```java
public class ThreadLocalInMain {

    // 方式1：声明为静态变量（推荐）
    static ThreadLocal<String> userContext = ThreadLocal.withInitial(() -> "默认用户");

    // 方式2：声明为成员变量（需要在main中通过对象访问）
    ThreadLocal<Integer> counter = ThreadLocal.withInitial(() -> 0);

    public static void main(String[] args) {

        // ========== 在 main 线程中使用 ==========

        // 1. 创建 ThreadLocal 对象（局部变量）
        ThreadLocal<Integer> localVar = new ThreadLocal<>();
        localVar.set(100);
        System.out.println("main线程获取: " + localVar.get()); // 输出: 100

        // 2. 使用静态 ThreadLocal
        userContext.set("张三");
        System.out.println("main线程用户: " + userContext.get()); // 输出: 张三

        // 3. 创建多个线程，每个线程有自己的副本
        Thread t1 = new Thread(() -> {
            userContext.set("线程1的用户");
            System.out.println("线程1获取: " + userContext.get()); // 输出: 线程1的用户
            System.out.println("线程1的localVar: " + localVar.get()); // 输出: null（需要先set）
            localVar.set(999);
            System.out.println("线程1设置后: " + localVar.get()); // 输出: 999
        });

        Thread t2 = new Thread(() -> {
            userContext.set("线程2的用户");
            System.out.println("线程2获取: " + userContext.get()); // 输出: 线程2的用户
            System.out.println("线程2的localVar: " + localVar.get()); // 输出: null
        });

        t1.start();
        t2.start();

        // 等待线程执行完
        try {
            t1.join();
            t2.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        // main线程的值不受影响
        System.out.println("main线程最终: " + userContext.get()); // 输出: 张三
        System.out.println("main线程localVar: " + localVar.get()); // 输出: 100

        // 4. 清理（重要！）
        localVar.remove();
        userContext.remove();
    }
}
```

---

### 3. 实际业务场景：模拟用户请求上下文

```java
public class UserContextDemo {

    // 模拟Web应用中的用户上下文
    private static ThreadLocal<String> currentUser = new ThreadLocal<>();
    private static ThreadLocal<Long> requestStartTime = new ThreadLocal<>();

    public static void main(String[] args) {

        // 模拟3个用户同时请求
        for (int i = 1; i <= 3; i++) {
            final int userId = i;
            new Thread(() -> {
                try {
                    // 设置当前请求的用户
                    currentUser.set("用户" + userId);
                    requestStartTime.set(System.currentTimeMillis());

                    // 处理业务
                    processBusiness();

                } finally {
                    // 清理，防止内存泄漏（重要！）
                    currentUser.remove();
                    requestStartTime.remove();
                }
            }, "请求线程-" + i).start();
        }
    }

    private static void processBusiness() {
        // 任何地方都可以获取当前线程的用户信息
        String user = currentUser.get();
        Long startTime = requestStartTime.get();

        System.out.printf("[%s] 用户: %s, 请求开始时间: %d, 处理业务中...%n",
                Thread.currentThread().getName(), user, startTime);

        // 模拟业务处理
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        long cost = System.currentTimeMillis() - startTime;
        System.out.printf("[%s] 用户: %s, 请求耗时: %dms%n",
                Thread.currentThread().getName(), user, cost);
    }
}
```

---

### 4. 使用 ThreadLocal 的核心步骤（模板）

```java
public class ThreadLocalTemplate {

    // 步骤1：定义 ThreadLocal 变量（通常用 static final）
    private static final ThreadLocal<YourDataType> threadLocal = new ThreadLocal<>();

    // 或者带初始值
    private static final ThreadLocal<YourDataType> threadLocalWithInit =
            ThreadLocal.withInitial(() -> new YourDataType());

    public static void main(String[] args) {

        // 步骤2：在新线程中使用
        Thread thread = new Thread(() -> {
            try {
                // 设置值
                threadLocal.set(yourValue);

                // 使用值
                YourDataType value = threadLocal.get();

                // 业务处理...

            } finally {
                // 步骤3：清理（防止内存泄漏）
                threadLocal.remove();
            }
        });

        thread.start();

        // 步骤4：等待线程结束（如果需要）
        try {
            thread.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
    }
}
```

---

### 5. 常见错误和注意事项

#### ❌ 错误1：忘记清理

```java
// 错误示例
ThreadLocal<Integer> tl = new ThreadLocal<>();
tl.set(100);
// 没有调用 tl.remove()，在线程池场景下会导致内存泄漏
```

#### ❌ 错误2：以为 ThreadLocal 能跨线程传递

```java
ThreadLocal<Integer> tl = new ThreadLocal<>();
tl.set(100);

new Thread(() -> {
    System.out.println(tl.get()); // 输出: null（不是100！）
}).start();
```

**解决方法**：使用 `InheritableThreadLocal`（不推荐）或显式传递值

#### ❌ 错误3：滥用初始值生成器

```java
// 每次 get() 都会创建新对象？不是的！只在第一次创建
ThreadLocal<List<String>> listTl = ThreadLocal.withInitial(ArrayList::new);
List<String> list1 = listTl.get(); // 创建新ArrayList
List<String> list2 = listTl.get(); // 返回同一个ArrayList
```

---

### 6. 实战：统计多个线程的执行时间

```java
public class ExecutionTimeDemo {

    private static ThreadLocal<Long> startTime = new ThreadLocal<>();

    public static void main(String[] args) throws InterruptedException {

        Runnable task = () -> {
            try {
                // 记录开始时间
                startTime.set(System.currentTimeMillis());

                // 模拟工作
                Thread.sleep((long) (Math.random() * 1000));

                // 计算耗时
                long cost = System.currentTimeMillis() - startTime.get();
                System.out.printf("[%s] 执行耗时: %dms%n",
                        Thread.currentThread().getName(), cost);

            } catch (InterruptedException e) {
                e.printStackTrace();
            } finally {
                startTime.remove();
            }
        };

        // 创建多个线程执行
        Thread t1 = new Thread(task, "工作线程-1");
        Thread t2 = new Thread(task, "工作线程-2");
        Thread t3 = new Thread(task, "工作线程-3");

        t1.start();
        t2.start();
        t3.start();

        t1.join();
        t2.join();
        t3.join();
    }
}
```

---

### 总结表格

| 使用场景 | 推荐做法 | 示例代码 |
|---|---|---|
| 定义 ThreadLocal | `static final` 修饰 | `private static final ThreadLocal tl = new ThreadLocal<>()` |
| 设置值 | 在 try 块开始处 | `tl.set(value)` |
| 获取值 | 业务逻辑中调用 | `T value = tl.get()` |
| 清理 | 在 finally 块中 | `tl.remove()` |
| 带初始值 | 使用 `withInitial` | `ThreadLocal.withInitial(() -> defaultValue)` |

**记住这个口诀**：static 定义，try 中赋值，finally 清理，get 随处用。

### 3.Threadlocal在实际项目中代码层面，应该注意什么

#### 3.1 内存泄漏（最严重的坑）

**问题根源**：

- ThreadLocal 的 key 是弱引用，但 value 是强引用
- 线程池中的线程长期存活，remove()

    没调用 → value 一直无法被 GC

**错误示例**：

```java
// ❌ 错误：不调用 remove
ThreadLocal<byte[]> tl = new ThreadLocal<>();
tl.set(new byte[1024 * 1024 * 10]); // 10MB 数据
// 线程结束但线程池复用 → 10MB 一直占用
```

**正确做法**：

```java
// ✅ 正确：finally 中 remove
try {
    tl.set(data);
    // 业务逻辑
} finally {
    tl.remove();
}
```

#### 3.2 父子线程传递问题

```java
ThreadLocal<String> tl = new ThreadLocal<>();
tl.set("parent");

new Thread(() -> {
    System.out.println(tl.get()); // 输出 null，拿不到父线程的值
}).start();
```

**解决方案**：使用 `InheritableThreadLocal`

```java
ThreadLocal<String> tl = new InheritableThreadLocal<>();
tl.set("parent");
// 子线程可以拿到 "parent"，但注意：这是值拷贝，引用类型要谨慎
```

#### 3.3 线程池场景的特殊注意

```java
// ❌ 危险：线程池复用线程，上次的值还在
ExecutorService pool = Executors.newFixedThreadPool(5);
for (int i = 0; i < 10; i++) {
    pool.submit(() -> {
        // 没有 set，直接 get 可能拿到上次的值
        String value = tl.get(); // 可能是其他任务遗留的！
    });
}

// ✅ 正确：每次使用前 set 或 使用后 remove
pool.submit(() -> {
    try {
        tl.set(currentValue);
        // 业务逻辑
    } finally {
        tl.remove();
    }
});
```

#### 3.4 常见陷阱速查表

| 陷阱 | 现象 | 解决方法 |
|---|---|---|
| 内存泄漏 | OOM，堆转储看到大量 ThreadLocal 值 | finally 中 remove |
| 值残留 | 线程池中拿到上个任务的值 | 使用前 set 或使用后 remove |
| 跨线程传递失败 | 子线程 get 到 null | 用 InheritableThreadLocal 或显式传参 |
| 初始值每次都新建 | 误以为 withInitial 每次都执行 | 理解：只在第一次 get 时执行一次 |
| 滥用 ThreadLocal | 代码难以理解和调试 | 仅用于真正需要线程隔离的上下文 |

---

### 4.Threadlocal的原理是什么

好的，我来帮你把这篇文章系统性地沉淀下来。按照你提出的四个层面，形成一份完整的认识框架。

---

### 第四层：为什么这样 —— 原理层面

非常好的问题！这是理解 ThreadLocal 最核心的深度问题。让我从源码级别彻底讲清楚 ThreadLocal 是如何实现"与线程绑定"的。

---

### 一、核心答案：绑定关系是如何建立的

**ThreadLocal 并不直接存储值，值存储在 Thread 对象自己的字段中。**

关键代码（OpenJDK 源码）：

```java
// Thread 类中的字段（每个线程对象都有）
class Thread {
    ThreadLocalMap threadLocals = null;  // 这就是绑定关系的核心！
}
```

**真相**：

- 不是 ThreadLocal"绑定"到线程
- 而是每个线程自己持有

   一个 Map，ThreadLocal 只是这个 Map 的"钥匙"

---

### 二、完整源码分析

#### 2.1 ThreadLocal.set() 方法

```java
public void set(T value) {
    Thread t = Thread.currentThread();        // 1. 获取当前线程对象
    ThreadLocalMap map = getMap(t);           // 2. 从线程对象中取出 ThreadLocalMap
    if (map != null)
        map.set(this, value);                 // 3. 以 this（ThreadLocal对象）为 key，存值
    else
        createMap(t, value);                  // 4. 第一次使用，创建 Map
}

// 获取线程的 ThreadLocalMap
ThreadLocalMap getMap(Thread t) {
    return t.threadLocals;  // 直接读取 Thread 对象的字段
}

// 创建 Map 并绑定到线程
void createMap(Thread t, T firstValue) {
    t.threadLocals = new ThreadLocalMap(this, firstValue);
}
```

#### 2.2 ThreadLocal.get() 方法

```java
public T get() {
    Thread t = Thread.currentThread();        // 1. 获取当前线程
    ThreadLocalMap map = getMap(t);           // 2. 拿到线程的 Map
    if (map != null) {
        Entry e = map.getEntry(this);         // 3. 用 this 作为 key 查找
        if (e != null) {
            @SuppressWarnings("unchecked")
            T result = (T)e.value;
            return result;
        }
    }
    return setInitialValue();                 // 4. 没有则初始化
}
```

---

### 三、内存结构图解

```
                       堆内存
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  Thread-1 对象                                               │
│  ┌─────────────────────────┐                                │
│  │ threadLocals 字段 ──────┼────┐                           │
│  │ (ThreadLocalMap)        │    │                           │
│  └─────────────────────────┘    │                           │
│                                 ▼                            │
│                     ThreadLocalMap (数组)                    │
│                     ┌────────────────────┐                  │
│                     │ Entry[0]           │                  │
│                     │ key=ThreadLocal@A  │                  │
│                     │ value="线程1数据"   │                  │
│                     ├────────────────────┤                  │
│                     │ Entry[1]           │                  │
│                     │ key=ThreadLocal@B  │                  │
│                     │ value=123          │                  │
│                     └────────────────────┘                  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Thread-2 对象                                               │
│  ┌─────────────────────────┐                                │
│  │ threadLocals 字段 ──────┼────┐                           │
│  │ (ThreadLocalMap)        │    │                           │
│  └─────────────────────────┘    │                           │
│                                 ▼                            │
│                     ThreadLocalMap (数组)                    │
│                     ┌────────────────────┐                  │
│                     │ Entry[0]           │                  │
│                     │ key=ThreadLocal@A  │                  │
│                     │ value="线程2数据"   │                  │
│                     ├────────────────────┤                  │
│                     │ Entry[1]           │                  │
│                     │ key=ThreadLocal@B  │                  │
│                     │ value=456          │                  │
│                     └────────────────────┘                  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ThreadLocal 对象（所有线程共享）                             │
│  ┌─────────────────────────┐                                │
│  │ ThreadLocal@A           │  ← 只是钥匙！                   │
│  └─────────────────────────┘                                │
│  ┌─────────────────────────┐                                │
│  │ ThreadLocal@B           │                                │
│  └─────────────────────────┘                                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**关键理解**：

- 每个线程有自己的 ThreadLocalMap
- 同一个 ThreadLocal 对象（如 @A）在不同线程的 Map 中作为 key
- value 是每个线程独立存储的

---

### 四、ThreadLocalMap 内部结构

#### 4.1 Entry 的定义（弱引用）

```java
static class ThreadLocalMap {
    //  Entry 继承了 WeakReference，key 是弱引用
    static class Entry extends WeakReference<ThreadLocal<?>> {
        Object value;  // 值（强引用）

        Entry(ThreadLocal<?> k, Object v) {
            super(k);  // key 作为弱引用
            value = v;
        }
    }

    private Entry[] table;  // 数组，通过开放地址法解决哈希冲突
}
```

#### 4.2 为什么 Entry 的 key 要用弱引用？

```java
// 场景：方法执行完毕，ThreadLocal 对象没有外部引用
public void method() {
    ThreadLocal<String> local = new ThreadLocal<>();
    local.set("hello");
    // 方法结束，local 变量出栈，ThreadLocal 对象没有强引用
}

// 没有弱引用的话：
// ThreadLocal 对象无法被 GC，因为 Entry 的 key 强引用着它 → 内存泄漏

// 有弱引用的话：
// GC 时发现 ThreadLocal 对象只有弱引用 → 回收 key → key 变成 null
// 但 value 还是强引用（在线程的 Map 中）→ 需要 remove() 清理
```

---

### 五、完整执行流程演示

#### 代码示例

```java
ThreadLocal<String> tl = new ThreadLocal<>();  // 假设内存地址是 @A

// 线程1执行
new Thread(() -> {
    tl.set("线程1的数据");
    String s = tl.get();
}).start();

// 线程2执行
new Thread(() -> {
    tl.set("线程2的数据");
    String s = tl.get();
}).start();
```

#### 执行流程拆解

**线程1执行 `tl.set("线程1的数据")`:**

1. Thread.currentThread()

    → 获取线程1对象
2. getMap(线程1)

    → 读取 线程1.threadLocals
3. 第一次调用，threadLocals

    是 null
4. createMap(线程1, "线程1的数据")

    → 创建 Map，存储 entry(key=@A, value="线程1的数据")

**线程1执行 `tl.get()`:**

1. Thread.currentThread()

    → 获取线程1对象
2. getMap(线程1)

    → 拿到线程1的 Map
3. map.getEntry(@A)

    → 用 @A 作为 key 查找
4. 返回 value="线程1的数据"

**线程2执行 `tl.set()` 和 `get()`:**

- 完全独立的过程，操作的是 线程2.threadLocals
- 线程2的 Map 中也有 entry(key=@A, value="线程2的数据")

---

### 六、为什么这样设计？

| 设计选择 | 原因 | 好处 |
|---|---|---|
| 值存在 Thread 对象中 | 每个线程自然有自己的存储空间 | 天然隔离，无需加锁 |
| ThreadLocal 作为 key | 一个线程可以有多个 ThreadLocal | 扩展性好，各自独立 |
| ThreadLocalMap 用数组+开放地址 | 元素少（通常几个），不需要 HashMap 那么重 | 内存紧凑，性能好 |
| Entry 的 key 用弱引用 | 避免 ThreadLocal 对象本身泄漏 | GC 能回收不再使用的 ThreadLocal |
| 需要手动 remove | value 是强引用，线程池复用时会泄漏 | 开发者负责清理 value |

---

### 七、常见误解澄清

#### 误解1：“ThreadLocal 存储在线程栈上”

❌ **错误**。值存储在堆内存的 Thread 对象中。

#### 误解2：“ThreadLocal 是线程私有的变量”

⚠️ **不准确**。ThreadLocal 对象是共享的，私有的是**值**。

#### 误解3：“ThreadLocal 用 Map 存储，key 是线程”

❌ **错误**。key 是 ThreadLocal 对象，value 是存储的值。是**逆向来查找**的。

#### 正确理解：

```
我原来的错误理解：
Map  ← 错！

正确的源码实现：
Map 存在每个 Thread 对象中
```

---

### 八、总结：绑定关系的本质

```
┌─────────────────────────────────────────────────────────────┐
│                    "绑定关系"的本质                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Thread 对象有一个字段：threadLocals                      │
│                                                              │
│  2. threadLocals 是一个 Map：                                │
│     key = ThreadLocal 对象                                   │
│     value = 你要存的值                                       │
│                                                              │
│  3. 当你调用 tl.set(value) 时：                              │
│     当前线程.threadLocals.put(tl, value)                    │
│                                                              │
│  4. 当你调用 tl.get() 时：                                   │
│     当前线程.threadLocals.get(tl)                           │
│                                                              │
│  5. 不同线程有不同的 threadLocals                            │
│     所以同一个 tl 在不同线程中拿到不同的 value                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**一句话总结**：ThreadLocal 不绑定线程，而是每个线程自己有一个 Map，ThreadLocal 只是这个 Map 的 key。绑定关系是"线程 → Map → (ThreadLocal作为key) → value"。
