# 灵活认识和使用redis的技能培养

> 来源：https://blog.csdn.net/safsdfooo/article/details/158459559  
> 发布：2026-02-27 23:00:00  
> 标签：redis、数据库、缓存  
> 阅读：1035

对于在后端springboot里使用redis

我们先不考虑，redis在linux里如何安装的，假设已经安装好了。也不考虑，springboot如何配置redis，使用工具类，可以操作redis，都配置好了。

我们就来用黑马点评这个例子，来思考。在项目中使用redis，需要注意什么。

在此，我打算设计一个阶梯的接口。来认识，应该如何来使用redis来写代码。

其实写代码，它是解决手段，首先要写代码，是来了需求。我们写代码的目的就是，提出需求，稳定的执行所有的需求。功能实现的需求，大流量访问的需求。

### 1.在大流量的情况下，使用redis的数据结构作为缓存数据库，存用户数据的操作。

我来给你提供Redis各种数据结构的Java操作示例，使用Jedis客户端：

### 1. String（字符串）

```java
import redis.clients.jedis.Jedis;
import redis.clients.jedis.params.SetParams;

public class RedisStringExample {
    public static void main(String[] args) {
        try (Jedis jedis = new Jedis("localhost", 6379)) {

            // 1. 基础操作
            jedis.set("user:1:name", "张三");
            String name = jedis.get("user:1:name");
            System.out.println("用户名：" + name);

            // 2. 带过期时间的设置（10秒）
            jedis.setex("temp:code:123456", 10, "验证码");

            // 3. 不存在才设置（分布式锁常用）
            SetParams params = new SetParams();
            params.nx().ex(30);  // 不存在时设置，30秒过期
            String result = jedis.set("lock:product:1", "locked", params);
            System.out.println("获取锁：" + (result != null ? "成功" : "失败"));

            // 4. 数值操作
            jedis.set("user:1:score", "100");
            jedis.incr("user:1:score");        // 自增1
            jedis.incrBy("user:1:score", 50);   // 增加50
            String score = jedis.get("user:1:score");
            System.out.println("最终分数：" + score);

            // 5. 批量操作
            jedis.mset("product:1:name", "手机", "product:1:price", "2999");
            jedis.mget("product:1:name", "product:1:price")
                  .forEach(System.out::println);
        }
    }
}
```

### 2. List（列表）

```java
import redis.clients.jedis.Jedis;
import java.util.List;

public class RedisListExample {
    public static void main(String[] args) {
        try (Jedis jedis = new Jedis("localhost", 6379)) {

            // 1. 消息队列：左进右出
            jedis.lpush("queue:task", "task1", "task2", "task3");
            String task = jedis.rpop("queue:task");
            System.out.println("处理任务：" + task);

            // 2. 最新消息列表（保留最近10条）
            jedis.lpush("news:latest", "新闻1", "新闻2", "新闻3", "新闻4");
            jedis.ltrim("news:latest", 0, 2);  // 只保留前3条
            List<String> latestNews = jedis.lrange("news:latest", 0, -1);
            System.out.println("最新新闻：" + latestNews);

            // 3. 阻塞获取（等待5秒）
            List<String> result = jedis.brpop(5, "queue:task");
            if (result != null) {
                System.out.println("获取到任务：" + result);
            }

            // 4. 分页查询
            for (int i = 1; i <= 20; i++) {
                jedis.lpush("logs:system", "log-" + i);
            }

            int page = 1;
            int pageSize = 10;
            long start = (page - 1) * pageSize;
            long end = start + pageSize - 1;

            List<String> pageLogs = jedis.lrange("logs:system", start, end);
            System.out.println("第" + page + "页日志：" + pageLogs);
        }
    }
}
```

### 3. Set（集合）

```java
import redis.clients.jedis.Jedis;
import java.util.Set;

public class RedisSetExample {
    public static void main(String[] args) {
        try (Jedis jedis = new Jedis("localhost", 6379)) {

            // 1. 用户标签
            jedis.sadd("user:1:tags", "程序员", "篮球", "音乐");
            jedis.sadd("user:2:tags", "设计师", "音乐", "旅游");

            // 2. 判断是否包含
            boolean isProgrammer = jedis.sismember("user:1:tags", "程序员");
            System.out.println("用户1是否是程序员：" + isProgrammer);

            // 3. 共同关注（交集）
            Set<String> commonTags = jedis.sinter("user:1:tags", "user:2:tags");
            System.out.println("共同标签：" + commonTags);

            // 4. 推荐关注（并集）
            Set<String> allTags = jedis.sunion("user:1:tags", "user:2:tags");
            System.out.println("所有标签：" + allTags);

            // 5. 用户1特有的标签（差集）
            Set<String> user1Only = jedis.sdiff("user:1:tags", "user:2:tags");
            System.out.println("用户1特有：" + user1Only);

            // 6. 随机抽奖
            for (int i = 1; i <= 100; i++) {
                jedis.sadd("lottery:users", "user-" + i);
            }

            // 随机抽取3个用户
            Set<String> winners = jedis.srandmember("lottery:users", 3);
            System.out.println("中奖用户：" + winners);

            // 弹出1个用户（从集合中移除）
            String winner = jedis.spop("lottery:users");
            System.out.println("中奖用户（已移除）：" + winner);
        }
    }
}
```

### 4. Hash（哈希）

```java
import redis.clients.jedis.Jedis;
import java.util.HashMap;
import java.util.Map;

public class RedisHashExample {
    public static void main(String[] args) {
        try (Jedis jedis = new Jedis("localhost", 6379)) {

            // 1. 存储对象
            Map<String, String> user = new HashMap<>();
            user.put("name", "李四");
            user.put("age", "25");
            user.put("city", "北京");

            jedis.hset("user:1", user);

            // 2. 获取单个字段
            String name = jedis.hget("user:1", "name");
            System.out.println("姓名：" + name);

            // 3. 获取多个字段
            Map<String, String> userInfo = jedis.hgetAll("user:1");
            System.out.println("用户信息：" + userInfo);

            // 4. 更新单个字段
            jedis.hset("user:1", "age", "26");
            jedis.hincrBy("user:1", "score", 100);  // 增加积分

            // 5. 购物车示例
            // 添加商品到购物车
            jedis.hset("cart:user:1", "product:1", "2");  // 商品ID:数量
            jedis.hset("cart:user:1", "product:2", "1");

            // 获取购物车所有商品
            Map<String, String> cart = jedis.hgetAll("cart:user:1");
            System.out.println("购物车：" + cart);

            // 增加商品数量
            jedis.hincrBy("cart:user:1", "product:1", 1);

            // 获取购物车商品数量
            Long itemCount = jedis.hlen("cart:user:1");
            System.out.println("购物车商品种类：" + itemCount);

            // 6. 判断字段是否存在
            boolean hasProduct = jedis.hexists("cart:user:1", "product:3");
            System.out.println("是否有商品3：" + hasProduct);
        }
    }
}
```

### 5. Sorted Set（有序集合）

```java
import redis.clients.jedis.Jedis;
import redis.clients.jedis.resps.Tuple;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RedisZSetExample {
    public static void main(String[] args) {
        try (Jedis jedis = new Jedis("localhost", 6379)) {

            // 1. 游戏排行榜
            Map<String, Double> scores = new HashMap<>();
            scores.put("player:1", 1000.0);
            scores.put("player:2", 1500.0);
            scores.put("player:3", 800.0);

            jedis.zadd("game:ranking", scores);

            // 2. 获取排行榜（从高到低）
            List<Tuple> topPlayers = jedis.zrevrangeWithScores("game:ranking", 0, 2);
            System.out.println("前三名：");
            topPlayers.forEach(tuple ->
                System.out.println(tuple.getElement() + ":" + tuple.getScore()));

            // 3. 获取玩家排名
            Long rank = jedis.zrevrank("game:ranking", "player:2");
            System.out.println("玩家2排名：" + (rank != null ? rank + 1 : "未上榜"));

            // 4. 更新分数
            jedis.zincrby("game:ranking", 200.0, "player:3");

            // 5. 根据分数范围查询
            Set<String> players = jedis.zrangeByScore("game:ranking", 900, 1200);
            System.out.println("分数900-1200的玩家：" + players);

            // 6. 限时活动积分
            long now = System.currentTimeMillis();
            jedis.zadd("activity:points", now, "user:1:100");
            jedis.zadd("activity:points", now + 1000, "user:2:50");

            // 获取指定时间范围内的记录
            Set<String> records = jedis.zrangeByScore("activity:points", now, now + 500);

            // 7. 自动补全示例
            jedis.zadd("autocomplete", 0, "apple");
            jedis.zadd("autocomplete", 0, "application");
            jedis.zadd("autocomplete", 0, "banana");
            jedis.zadd("autocomplete", 0, "cat");

            // 输入"app"时获取建议
            String prefix = "app";
            Set<String> suggestions = jedis.zrangeByLex("autocomplete",
                "[" + prefix, "(" + prefix + (char) 255);
            System.out.println("输入'" + prefix + "'的建议：" + suggestions);
        }
    }
}
```

### 6. 综合应用示例

```java
import redis.clients.jedis.Jedis;
import redis.clients.jedis.params.SetParams;
import java.util.*;

public class RedisComprehensiveExample {

    private Jedis jedis;

    public RedisComprehensiveExample() {
        this.jedis = new Jedis("localhost", 6379);
    }

    // 1. 用户会话管理
    public void manageUserSession(String userId) {
        String sessionKey = "session:" + userId;

        // 使用Hash存储用户会话信息
        Map<String, String> sessionData = new HashMap<>();
        sessionData.put("loginTime", String.valueOf(System.currentTimeMillis()));
        sessionData.put("ip", "192.168.1.1");
        sessionData.put("userAgent", "Mozilla/5.0");

        jedis.hset(sessionKey, sessionData);
        jedis.expire(sessionKey, 1800); // 30分钟过期

        // 将用户添加到在线集合
        jedis.sadd("online:users", userId);
    }

    // 2. 文章点赞/取消
    public void toggleLike(String articleId, String userId) {
        String likeKey = "article:like:" + articleId;
        String userLikeKey = "user:like:" + userId;

        if (jedis.sismember(likeKey, userId)) {
            // 取消点赞
            jedis.srem(likeKey, userId);
            jedis.srem(userLikeKey, articleId);
            System.out.println("取消点赞");
        } else {
            // 点赞
            jedis.sadd(likeKey, userId);
            jedis.sadd(userLikeKey, articleId);
            System.out.println("点赞成功");
        }

        // 获取点赞数
        Long likeCount = jedis.scard(likeKey);
        System.out.println("文章点赞数：" + likeCount);
    }

    // 3. 防止重复提交
    public boolean preventDuplicateSubmit(String userId, String action) {
        String key = "submit:limit:" + userId + ":" + action;

        SetParams params = new SetParams();
        params.nx().ex(5); // 5秒内不能重复提交

        String result = jedis.set(key, "1", params);
        return result != null; // true表示可以提交，false表示重复提交
    }

    // 4. 商品库存管理
    public boolean decreaseStock(String productId, int quantity) {
        String key = "stock:" + productId;

        // 使用Lua脚本保证原子性
        String luaScript =
            "local stock = redis.call('get', KEYS[1]) " +
            "if stock and tonumber(stock) >= tonumber(ARGV[1]) then " +
            "    redis.call('decrby', KEYS[1], ARGV[1]) " +
            "    return 1 " +
            "else " +
            "    return 0 " +
            "end";

        Object result = jedis.eval(luaScript,
            Collections.singletonList(key),
            Collections.singletonList(String.valueOf(quantity)));

        return "1".equals(result.toString());
    }

    // 5. 最近访问记录
    public void addRecentView(String userId, String itemId) {
        String key = "recent:view:" + userId;

        jedis.lrem(key, 1, itemId);  // 移除已存在的
        jedis.lpush(key, itemId);     // 添加到开头
        jedis.ltrim(key, 0, 9);       // 只保留最近10条
    }

    public List<String> getRecentViews(String userId) {
        String key = "recent:view:" + userId;
        return jedis.lrange(key, 0, -1);
    }

    // 6. 频率限制
    public boolean checkRateLimit(String userId, String action, int maxAttempts, int seconds) {
        String key = "rate:limit:" + userId + ":" + action;

        long current = System.currentTimeMillis() / 1000;
        long window = current - seconds;

        // 移除窗口外的记录
        jedis.zremrangeByScore(key, 0, window);

        // 获取当前窗口内的请求数
        Long count = jedis.zcard(key);

        if (count < maxAttempts) {
            // 添加本次请求
            jedis.zadd(key, current, String.valueOf(current));
            jedis.expire(key, seconds);
            return true; // 允许请求
        }

        return false; // 超过限制
    }

    public static void main(String[] args) {
        RedisComprehensiveExample example = new RedisComprehensiveExample();

        // 测试各个功能
        example.manageUserSession("user123");

        example.toggleLike("article:1", "user123");
        example.toggleLike("article:1", "user123");

        boolean canSubmit = example.preventDuplicateSubmit("user123", "comment");
        System.out.println("是否可以提交：" + canSubmit);

        // 初始化库存
        example.jedis.set("stock:product:1", "10");
        boolean success = example.decreaseStock("product:1", 2);
        System.out.println("扣减库存：" + (success ? "成功" : "失败"));

        example.addRecentView("user123", "item:1");
        example.addRecentView("user123", "item:2");
        System.out.println("最近浏览：" + example.getRecentViews("user123"));

        for (int i = 0; i < 5; i++) {
            boolean allowed = example.checkRateLimit("user123", "login", 3, 60);
            System.out.println("第" + (i+1) + "次登录尝试：" + (allowed ? "允许" : "拒绝"));
        }

        example.jedis.close();
    }
}
```

### 2.使用redis作为缓存的全套认识和解决方案

1.设计key

2.设计命中不了缓存的解决方案

3.设计修改缓存的解决方案

如果我们要考虑，使用reids作为缓存。

第一个要考虑的就是三个问题，没命中缓存怎么办。

于是。没命中缓存，实际上就是

我们首先聚集缓存穿透这个问题，解决方案：

缓存产投的解决方案有哪些？

缓存null值

布隆过滤

增强id复杂度，避免被猜测id规律（可以采用雪花算法）

做好数据的基础格式校验

加强用户权限校验

做好热点参数的限流

其实这几个，都好理解，就缓存null值和使用布隆过滤器的原理这个。做一下解释：

对于设置null值

您问到了关键点！让我用具体的例子来解释：

### 场景说明

假设有1000个黑客攻击，每个请求都查询 **“user:999999”**（这个用户ID在数据库中不存在）

#### **没有缓存空对象时：**

```
请求1: 查缓存(user:999999) → 没有 → 查数据库 → 没有 → 返回null
请求2: 查缓存(user:999999) → 没有 → 查数据库 → 没有 → 返回null
请求3: 查缓存(user:999999) → 没有 → 查数据库 → 没有 → 返回null
... (1000次请求全部查数据库)
数据库压力：1000次查询
```

#### **有缓存空对象时：**

```java
// 第1次请求：user:999999不存在
请求1: 查缓存(user:999999) → 没有 → 查数据库 → 没有
      → 在Redis中设置：SET user:999999 "NULL_VALUE" EX 300
      → 返回null

// 第2-1000次请求：
请求2: 查缓存(user:999999) → 有("NULL_VALUE") → 直接返回null（不查数据库）
请求3: 查缓存(user:999999) → 有("NULL_VALUE") → 直接返回null（不查数据库）
...
请求1000: 查缓存(user:999999) → 有("NULL_VALUE") → 直接返回null（不查数据库）

数据库压力：只有1次查询！
```

### Redis中的数据存储

```bash
# 正常的用户数据
user:123456 → {"name":"张三","age":25}  # 有效期1小时

# 不存在的用户数据（缓存空对象）
user:999999 → "NULL_VALUE"  # 有效期5分钟
```

### 工作原理

1. 第一次请求不存在的ID

   ：查数据库发现没有，就在Redis中存一个特殊标记，告诉系统"这个ID确实不存在"
2. 后续请求这个ID

   ：直接从Redis拿到"NULL_VALUE"，就知道这个用户不存在，不用再查数据库了
3. 设置较短的过期时间

   ：万一以后这个ID真的有了用户（比如新注册），5分钟后缓存过期，就能重新查数据库获取真实数据

### 关键点理解

- 不是解决"不存在"的问题

   ，而是记住"哪些ID不存在"
- 把"不存在"这个结果也缓存起来，避免反复查数据库确认
- 用空间（Redis内存）换时间（数据库查询时间）

对于使用布隆过滤器：

### 布隆过滤器解决缓存穿透的原理

布隆过滤器就像一个**非常节省空间的"是否存在"判断器**。我用具体例子来说明：

#### **布隆过滤器的数据结构**

它是一个很长的二进制数组（全是0），加上几个哈希函数。

```
初始状态：
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]  (假设16位)
```

#### **预热阶段（加载所有存在的ID）**

假设数据库中有用户ID：1001, 1002, 1003

```
添加 ID:1001
哈希函数1(1001) = 2  → 设置第2位为1
哈希函数2(1001) = 5  → 设置第5位为1
哈希函数3(1001) = 8  → 设置第8位为1

添加 ID:1002
哈希函数1(1002) = 3  → 设置第3位为1
哈希函数2(1002) = 6  → 设置第6位为1
哈希函数3(1002) = 8  → 第8位已经是1，不变

添加 ID:1003
哈希函数1(1003) = 1  → 设置第1位为1
哈希函数2(1003) = 4  → 设置第4位为1
哈希函数3(1003) = 7  → 设置第7位为1

最终布隆过滤器：
[1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0]
 1 2 3 4 5 6 7 8
```

#### **查询阶段**

```java
public String getUserById(String userId) {
    // 1. 先问布隆过滤器：这个ID可能存在吗？
    if (!bloomFilter.mightContain(userId)) {
        // 布隆过滤器说"不存在" → 100%不存在，直接返回
        System.out.println("ID:" + userId + " 肯定不存在，直接返回");
        return null;
    }

    // 2. 布隆过滤器说"可能存在" → 再去查Redis和数据库
    // ... 查询缓存和数据库的代码
}
```

**场景1：查询存在的ID（如1001）**

```
查询 ID:1001
计算哈希：
hash1(1001) = 2 → 检查第2位 → 是1
hash2(1001) = 5 → 检查第5位 → 是1
hash3(1001) = 8 → 检查第8位 → 是1

所有位都是1 → 布隆过滤器说"可能存在" → 放行去查缓存
```

**场景2：查询不存在的ID（如9999）**

```
查询 ID:9999
计算哈希：
hash1(9999) = 3 → 检查第3位 → 是1
hash2(9999) = 9 → 检查第9位 → 是0  ← 发现0，立即停止

只要有一位是0 → 布隆过滤器说"肯定不存在" → 直接返回null
```

#### **为什么说"可能存在"？（误判率）**

```java
查询 ID:8888 (不存在)
hash1(8888) = 2 → 第2位是1
hash2(8888) = 5 → 第5位是1
hash3(8888) = 8 → 第8位是1

所有位都是1，但这是其他ID（1001,1002）设置的
→ 布隆过滤器误判，说"可能存在"
```

#### **黑客攻击场景对比**

**1000次攻击，查询不存在的ID**

**缓存空对象方案：**

```
Redis中会存储1000个"NULL_VALUE"键值对
内存占用：1000个键
```

**布隆过滤器方案：**

```
布隆过滤器大小：约1MB（可存储1000万ID）
内存占用：1MB（固定）
查询：1000次布隆过滤器检查 → 全部返回"不存在" → 0次查数据库
```

#### **优缺点总结**

**布隆过滤器优点：**

- 内存占用极小（1MB可处理千万级数据）
- 查询速度快（O(k)，k是哈希函数个数）
- 不存储实际数据，更安全

**布隆过滤器缺点：**

- 有误判率（可能把不存在的误判为存在）
- 不支持删除（不能从过滤器中移除ID）
- 预热后添加新ID需要重建或额外处理

**适用场景：**

- ID通常不会新增（或可以定期重建）
- 对少量误判可以容忍（误判了也只是去查一下数据库）
- 内存敏感，大量无效请求的场景

### 另外一个问题，缓存击穿的问题：

看一下我们系统的解决方案：

互斥锁

逻辑过期

使用锁：

public String getHotDataWithMutex(String key) {

// 1. 尝试从缓存获取

String value = jedis.get(key);

```
    // 2. 缓存命中，直接返回
    if (value != null) {
        return value;
    }

    // 3. 缓存未命中，尝试获取锁
    String lockKey = LOCK_KEY_PREFIX + key;
    String requestId = UUID.randomUUID().toString();

    try {
        // 尝试获取锁
        boolean locked = tryLock(lockKey, requestId, LOCK_TIMEOUT);

        if (locked) {
            // 获取锁成功，再次检查缓存（双重检查）
            value = jedis.get(key);
            if (value != null) {
                return value;
            }

            // 查询数据库
            System.out.println("查询数据库加载热点数据");
            value = queryHotDataFromDatabase(key);

            // 写入缓存
            jedis.setex(key, 3600, value);

            return value;
        } else {
            // 获取锁失败，等待后重试
            Thread.sleep(100);
            return getHotDataWithMutex(key); // 递归重试
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        return null;
    } finally {
        // 释放锁
        unlock(lockKey, requestId);
    }
}
```

这个锁，直接看代码，当reids过期的时候，直接用锁，锁住线程，只用一个线程能用。然后，去mysql里取出来数据，存到redis里。

我们接下来看一下缓存击穿的另一个解决方案，设置永不过期，但是有的问题是，这个永不过期，就会更新的问题。

正常情况：

请求 → 取缓存 → 判断逻辑时间 → 未过期 → 返回数据

逻辑过期情况：

请求 → 取缓存 → 判断逻辑时间 → 已过期

↓

尝试获取分布式锁

↓

成功？ → 是 → 开启异步线程更新缓存

|          ↓

否      立即返回旧数据

↓

直接返回旧数据（不等待）

我们最后看一下这个，缓存雪崩的解决方案“”

解决方案

给不同的Key的TTL添加随机值，让其在不同时间段分批失效

利用Redis集群提高服务的可用性（使用一个或者多个哨兵(Sentinel)实例组成的系统，对redis节点进行监控，在主节点出现故障的情况下，能将从节点中的一个升级为主节点，进行故障转义，保证系统的可用性。 ）

给缓存业务添加降级限流策略

给业务添加多级缓存（浏览器访问静态资源时，优先读取浏览器本地缓存；访问非静态资源（ajax查询数据）时，访问服务端；请求到达Nginx后，优先读取Nginx本地缓存；如果Nginx本地缓存未命中，则去直接查询Redis（不经过Tomcat）；如果Redis查询未命中，则查询Tomcat；请求进入Tomcat后，优先查询JVM进程缓存；如果JVM进程缓存未命中，则查询数据库）

这个没什么需要解释的，内涵没有复杂的点，对应的情景解决问题。

### 我们在最后来看看，如何解决redis和mysql数据不一致的问题

那么如何解决这个问题呢？有如下三种方式

Cache Aside Pattern 人工编码方式：缓存调用者在更新完数据库之后再去更新缓存，也称之为双写方案

Read/Write Through Pattern：缓存与数据库整合为一个服务，由服务来维护一致性。调用者调用该服务，无需关心缓存一致性问题。但是维护这样一个服务很复杂，市面上也不容易找到这样的一个现成的服务，开发成本高

Write Behind Caching Pattern：调用者只操作缓存，其他线程去异步处理数据库，最终实现一致性。但是维护这样的一个异步的任务很复杂，需要实时监控缓存中的数据更新，其他线程去异步更新数据库也可能不太及时，而且缓存服务器如果宕机，那么缓存的数据也就丢失了

先删除缓存，再操作数据库

删除缓存的操作很快，但是更新数据库的操作相对较慢，如果此时有一个线程2刚好进来查询缓存，由于我们刚刚才删除缓存，所以线程2需要查询数据库，并写入缓存，但是我们更新数据库的操作还未完成，所以线程2查询到的数据是脏数据，出现线程安全问题

先操作数据库，再删除缓存

线程1在查询缓存的时候，缓存TTL刚好失效，需要查询数据库并写入缓存，这个操作耗时相对较短（相比较于上图来说），但是就在这么短的时间内，线程2进来了，更新数据库，删除缓存，但是线程1虽然查询完了数据（更新前的旧数据），但是还没来得及写入缓存，所以线程2的更新数据库与删除缓存，并没有影响到线程1的查询旧数据，写入缓存，造成线程安全问题

### 3.redis作为分布式锁的解决方案

分布式锁，在了解分布式锁，我们来认识一下什么是锁，我们需要认识锁的那些特征，在代码上需要怎么用锁。

我们通过对比传统锁来理解分布式锁的特征和用法。首先，你需要理解锁的核心作用：**在并发环境中，控制共享资源的访问，保证数据的一致性**。

#### 1. 从本地锁到分布式锁

- **本地锁（如 `synchronized`、`ReentrantLock`）**：

   - 作用范围

      ：仅在一个JVM（Java虚拟机）进程内有效。
   - 局限性

      ：在微服务或分布式集群环境下，多个JVM进程之间的锁是相互隔离的，无法跨进程控制资源访问。
- **分布式锁**：

   - 作用范围

      ：跨JVM、跨进程。
   - 核心思想

      ：在分布式系统中，让多个进程互斥地去访问某个共享资源。它通常需要一个独立的第三方中间件来实现，Redis正是常用方案之一。

#### 2. 锁需要具备的特征

一个好的分布式锁，无论用何种技术实现，通常都需要满足以下几个特征：

- 互斥性

   ：同一时刻，只能有一个客户端（进程）持有锁。这是锁最根本的特征。
- 防死锁

   ：如果持有锁的客户端崩溃了，锁必须能够自动释放，防止其他客户端永远无法获取到锁。在Redis中通常通过设置过期时间

   来实现。
- 可重入性

   ：同一个客户端在持有锁的情况下，可以再次请求获取同一把锁而不会被阻塞。
- 高可用性

   ：获取和释放锁的操作要稳定可靠，不能因为某个节点宕机而导致锁服务不可用。
- 容错性

   ：即使部分节点出现问题，锁服务依然能正常运作（如使用Redlock算法）。
- 锁的持有者唯一性

   ：要保证加锁和解锁的是同一个客户端，不能误解了别人加的锁。通常通过**唯一标识（如UUID）**来实现。

#### 3. 在代码中怎么用锁（以Redis为例）

在代码层面，使用分布式锁的逻辑与使用本地锁（如`ReentrantLock`）非常相似。这里用伪代码来说明核心流程和关键点。

##### 3.1 核心代码结构

```java
// 1. 准备一个唯一的锁标识，防止误解锁
String lockKey = “resource:key”;
String requestId = UUID.randomUUID().toString(); // 唯一ID，标记这把锁是谁的

try {
    // 2. 尝试加锁，并设置过期时间（防死锁）
    //   - SET NX：只有当Key不存在时才能设置成功，保证互斥性
    //   - EX/PX：设置过期时间，确保即使程序崩溃，锁也能自动释放
    Boolean locked = redisTemplate.opsForValue()
            .setIfAbsent(lockKey, requestId, 30, TimeUnit.SECONDS);

    if (Boolean.TRUE.equals(locked)) {
        // 3. 业务逻辑：成功获取锁，开始操作共享资源
        doBusinessLogic();
    } else {
        // 获取锁失败，可以重试或返回失败
    }
} finally {
    // 4. 释放锁
    //   - 使用Lua脚本确保原子性：先判断是不是自己的锁，再删除
    //   - 防止因为业务超时或卡顿，导致锁自动过期后，误删了别人新获取的锁
    String luaScript = “if redis.call(‘get’, KEYS[1]) == ARGV[1] then return redis.call(‘del’, KEYS[1]) else return 0 end”;
    redisTemplate.execute(new DefaultRedisScript<>(luaScript, Long.class),
                          Arrays.asList(lockKey), requestId);
}
```

##### 3.2 关键步骤与特征体现

1. **加锁与原子性**：

   - 使用 SET NX EX

       组合命令。
   - 为什么不能分开执行

      ：如果先 SETNX

       成功，还没来得及 EXPIRE

       程序就崩溃了，会导致死锁。这个组合命令保证了加锁和设置过期时间的原子性

      。
2. **业务逻辑与锁超时**：

   - 必须考虑业务执行时间可能超过锁的过期时间

      。
   - 问题

      ：业务还没做完，锁自动释放了，其他线程趁虚而入，导致代码出现并发问题。
   - 解决方案

      ：
      - 方案A（简单）

         ：预估业务时间，设置一个足够大的超时时间，但不够严谨。
      - 方案B（推荐）

         ：使用**“看门狗”机制**。即获取锁后，启动一个守护线程，在锁快要过期但业务还未完成时，自动为锁“续期”。（Redisson框架就提供了这个功能）
3. **释放锁与原子性**：

   - 释放锁（DEL

      ）之前，必须判断这把锁是不是自己的（比较requestId

      ）。
   - 为什么不能分开执行

      ：如果先 GET

       发现锁是自己的，但在执行 DEL

       之前，锁刚好过期了，并且被别的线程抢占了，此时你执行 DEL

       就会误删别人的锁。
   - 解决方案

      ：使用Lua脚本

      ，将“获取-比较-删除”这个过程封装成一个原子操作，发送给Redis执行。

#### 4. Redis分布式锁的进阶方案

- **Redisson**：这是一个开源的Java Redis客户端，提供了成熟的分布式锁实现。它内置了可重入锁、公平锁，以及上面提到的“看门狗”自动续期机制，封装了复杂的Lua脚本逻辑，极大简化了开发。
- **Redlock（红锁）算法**：

   - 背景

      ：在Redis主从架构中，如果客户端在Master节点加锁成功，但锁数据还未同步到Slave时Master宕机了，Slave升为Master后，锁信息就丢失了，其他客户端可以再次加锁，破坏了互斥性。
   - Redlock原理

      ：需要在多个完全独立的Redis节点（通常是奇数个，如5个）上依次申请锁。只有当客户端在超过半数

      （如3个）节点上成功获得锁，并且总耗时小于

      锁的过期时间，才认为最终加锁成功。
   - 使用建议

      ：Redlock算法比较复杂，且存在一些争议（如时钟漂移问题）。对于绝大多数业务场景，使用单节点Redis配合哨兵模式，或使用Redisson的看门狗机制，已经能满足高可用要求。只有在极严格的金融、交易场景下，才需要考虑Redlock。
