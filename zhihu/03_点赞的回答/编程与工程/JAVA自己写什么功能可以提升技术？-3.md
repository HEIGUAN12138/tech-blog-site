# JAVA自己写什么功能可以提升技术？

- 回答: https://www.zhihu.com/question/616660274/answer/1991780541444416051
- 作者: 花宝宝 (https://www.zhihu.com/people/hua-bao-bao-88-53)
- 我点赞: 2026-10-20 15:07
- 回答发布: 2026-01-06 07:58
- 赞同/评论: 328/14

---

写业务代码写久了会有个问题：Spring、MyBatis、Redis这些天天用，但出了问题不知道怎么查，面试问原理答不上来。

我的办法是挑几个核心组件自己实现一遍，不用写得多完善，能跑就行。过程中踩的坑比看十遍文档记得牢。

## 线程池
用`Executors.newFixedThreadPool(10)`谁都会，但线程池满了任务被拒绝了怎么办？线程泄漏怎么排查？

自己写一个就明白了：

``public class SimpleThreadPool {
    private final BlockingQueue<Runnable> taskQueue;
    private final List<Worker> workers = new ArrayList<>();
    private volatile boolean running = true;

    public void execute(Runnable task) {
        if (workers.size() < coreSize) {
            Worker w = new Worker(task);
            workers.add(w);
            w.start();
        } else if (!taskQueue.offer(task)) {
            // 队列满了，这里要处理
            reject(task);
        }
    }

    class Worker extends Thread {
        public void run() {
            while (running) {
                Runnable task = taskQueue.poll(keepAlive, TimeUnit.SECONDS);
                if (task != null) task.run();
            }
        }
    }
}``
写的时候会遇到：

- `poll`超时了线程要不要回收？
- `shutdown()`的时候队列里还有任务怎么办？
- Worker线程抛异常了整个池子会怎样？
这些问题想清楚了，再去看`ThreadPoolExecutor`源码就不懵了。

## RPC框架
Dubbo用着挺简单，加个注解就能远程调用。但服务注册是怎么回事？负载均衡怎么做的？超时重试的逻辑在哪？

核心流程其实就这些：

``// 消费端
UserService proxy = (UserService) Proxy.newProxyInstance(
    classLoader,
    new Class[]{UserService.class},
    (obj, method, args) -> {
        // 1. 从注册中心拿服务地址列表
        List<String> addresses = registry.lookup("UserService");
        // 2. 负载均衡选一个
        String address = loadBalance(addresses);
        // 3. 序列化请求，发TCP
        Request req = new Request(method.getName(), args);
        return nettyClient.send(address, req);
    }
);

// 服务端
nettyServer.onRequest(req -> {
    Method method = serviceClass.getMethod(req.methodName, ...);
    return method.invoke(serviceImpl, req.args);
});``
写的时候会碰到：

- Netty的`channelRead`在IO线程里，业务逻辑要不要扔到业务线程池？
- 序列化用JSON还是Protobuf？性能差多少？
- 心跳怎么做？连接断了怎么重连？
这些细节课本上不会讲，自己踩一遍就记住了。

## Spring IoC容器
依赖注入天天用，但Bean是什么时候创建的？`@Autowired`的字段是怎么赋值的？循环依赖为什么有时候报错有时候不报错？

写个简化版：

``public class MiniApplicationContext {
    private Map<String, Object> singletonObjects = new HashMap<>();
    private Map<String, Object> earlySingletonObjects = new HashMap<>();  // 解决循环依赖

    public void scan(String packageName) {
        // 扫描所有.class文件
        // 找@Component注解的类
        // 反射创建实例
        // 处理@Autowired字段
    }

    private Object createBean(Class<?> clazz) {
        Object instance = clazz.newInstance();
        earlySingletonObjects.put(name, instance);  // 提前暴露

        // 注入依赖
        for (Field field : clazz.getDeclaredFields()) {
            if (field.isAnnotationPresent(Autowired.class)) {
                Object dep = getBean(field.getType());
                field.set(instance, dep);
            }
        }

        singletonObjects.put(name, instance);
        return instance;
    }
}``
为什么要`earlySingletonObjects`？A依赖B，B依赖A，如果不提前暴露半成品，就死循环了。Spring的三级缓存本质上就是解决这个。

## 本地缓存
`Map<String, Object>`存数据谁都会，但缓存满了怎么淘汰？过期的key什么时候删？

``public class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private int maxSize;

    public LRUCache(int maxSize) {
        super(16, 0.75f, true);  // accessOrder=true
        this.maxSize = maxSize;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > maxSize;
    }
}``
这是最简版的LRU，用`LinkedHashMap`就能实现。

但生产环境还要考虑：

- 并发读写怎么办？加锁性能太差
- 过期时间怎么实现？每个key单独计时还是统一扫描？
- 缓存穿透怎么防？
Caffeine、Guava Cache的源码值得看，W-TinyLFU算法比纯LRU效果好很多。

## 数据库连接池
每次查数据库都`DriverManager.getConnection()`，几百毫秒就没了。连接池就是提前建好连接，用完放回去。

``public class SimpleDataSource {
    private BlockingQueue<Connection> pool;

    public Connection getConnection(long timeout) throws SQLException {
        Connection conn = pool.poll(timeout, TimeUnit.MILLISECONDS);
        if (conn == null) {
            throw new SQLException("获取连接超时");
        }
        // 检查连接是否有效
        if (!conn.isValid(1)) {
            conn = createNewConnection();
        }
        return conn;
    }

    public void releaseConnection(Connection conn) {
        if (pool.size() < maxSize) {
            pool.offer(conn);
        } else {
            conn.close();
        }
    }
}``
HikariCP为什么快？它用`ConcurrentBag`代替`BlockingQueue`，避免了锁竞争。连接有效性检查也做了优化，不是每次都`isValid()`。

## 分布式锁
``public boolean tryLock(String key, String value, long expireMs) {
    String result = jedis.set(key, value, "NX", "PX", expireMs);
    return "OK".equals(result);
}

public void unlock(String key, String value) {
    String script = "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end";
    jedis.eval(script, Collections.singletonList(key), Collections.singletonList(value));
}``
看起来简单，坑在这里：

- 锁过期了业务还没执行完，别的线程拿到锁了，数据就乱了
- Redis主从切换的时候锁可能丢
- 解锁的时候必须用Lua脚本，不然`get`和`del`之间可能被别人抢了
Redisson把这些坑都填了，看它的源码能学到很多。

## 限流器
令牌桶算法，固定速率往桶里放令牌，请求来了取令牌，取不到就拒绝：

``public class TokenBucket {
    private long tokens;
    private long lastRefillTime;
    private final long capacity;
    private final long refillPerSecond;

    public synchronized boolean tryAcquire() {
        refill();
        if (tokens > 0) {
            tokens--;
            return true;
        }
        return false;
    }

    private void refill() {
        long now = System.currentTimeMillis();
        long elapsed = now - lastRefillTime;
        long newTokens = elapsed * refillPerSecond / 1000;
        tokens = Math.min(capacity, tokens + newTokens);
        lastRefillTime = now;
    }
}``
Guava的`RateLimiter`实现更精细，支持预热、支持阻塞等待。Sentinel的滑动窗口实现思路不一样，也值得看。

这些东西不用写得多完美，核心逻辑跑通就行。过程中碰到的问题、查的资料、踩的坑，比最后的代码更有价值。

GitHub上搜`mini-spring`、`tiny-rpc`之类的，有很多参考。
