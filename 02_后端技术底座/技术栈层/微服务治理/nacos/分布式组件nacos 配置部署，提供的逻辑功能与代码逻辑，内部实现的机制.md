# 分布式组件nacos 配置部署，提供的逻辑功能与代码逻辑，内部实现的机制

> 来源：https://blog.csdn.net/safsdfooo/article/details/158071529  
> 发布：2026-02-14 22:00:00  
> 标签：分布式  
> 阅读：242

我来全面系统地为你讲解Nacos的配置部署、逻辑功能、代码逻辑以及内部实现机制。

### 一、Nacos配置部署

#### 1.1 单机部署

```bash
# 下载Nacos
wget https://github.com/alibaba/nacos/releases/download/2.2.3/nacos-server-2.2.3.tar.gz

# 解压
tar -zxvf nacos-server-2.2.3.tar.gz

# 单机模式启动
cd nacos/bin
sh startup.sh -m standalone
```

#### 1.2 集群部署

```properties
# conf/cluster.conf
192.168.1.101:8848
192.168.1.102:8848
192.168.1.103:8848
```

```yaml
# application.properties 数据库配置
spring.datasource.platform=mysql
db.num=1
db.url.0=jdbc:mysql://localhost:3306/nacos?characterEncoding=utf8&connectTimeout=1000&socketTimeout=3000&autoReconnect=true&useUnicode=true&useSSL=false&serverTimezone=UTC
db.user.0=root
db.password.0=your_password
```

#### 1.3 Docker部署

```yaml
# docker-compose.yml
version: '3'
services:
  nacos:
    image: nacos/nacos-server:latest
    container_name: nacos
    environment:
      - MODE=standalone
      - SPRING_DATASOURCE_PLATFORM=mysql
      - MYSQL_SERVICE_HOST=mysql_host
      - MYSQL_SERVICE_PORT=3306
      - MYSQL_SERVICE_DB_NAME=nacos
      - MYSQL_SERVICE_USER=root
      - MYSQL_SERVICE_PASSWORD=your_password
    ports:
      - "8848:8848"
      - "9848:9848"
    volumes:
      - ./logs:/home/nacos/logs
```

### 二、逻辑功能

#### 2.1 服务发现与注册

```java
// 服务提供者注册
@NacosService
public class UserServiceImpl implements UserService {
    @Override
    public User getUserById(Long id) {
        // 业务逻辑
        return new User(id, "张三");
    }
}

// 服务消费者发现
@NacosService
public class OrderServiceImpl implements OrderService {

    @NacosInjected
    private UserService userService;

    public Order createOrder(Long userId) {
        User user = userService.getUserById(userId);
        // 创建订单逻辑
        return new Order(user);
    }
}
```

#### 2.2 配置管理

```java
// 配置监听
@NacosPropertySource(dataId = "user-service.properties", autoRefreshed = true)
@Configuration
public class UserConfig {

    @Value("${user.max-age:100}")
    private int maxAge;

    @NacosConfigListener(dataId = "user-service.properties")
    public void onConfigChange(String config) {
        System.out.println("配置变更: " + config);
    }
}
```

#### 2.3 动态配置

```java
// 动态获取配置
@RestController
@RequestMapping("/config")
public class ConfigController {

    @Autowired
    private ConfigService configService;

    @GetMapping("/get")
    public String getConfig(@RequestParam String dataId) throws NacosException {
        return configService.getConfig(dataId, "DEFAULT_GROUP", 5000);
    }

    @PostMapping("/update")
    public boolean updateConfig(@RequestParam String dataId,
                               @RequestParam String content) throws NacosException {
        return configService.publishConfig(dataId, "DEFAULT_GROUP", content);
    }
}
```

### 三、代码逻辑实现

#### 3.1 服务注册核心逻辑

```java
public class NacosServiceRegistry {

    private NamingService namingService;

    public void registerService(String serviceName, String ip, int port) {
        try {
            // 创建实例
            Instance instance = new Instance();
            instance.setIp(ip);
            instance.setPort(port);
            instance.setWeight(1.0);
            instance.setHealthy(true);

            // 注册到Nacos
            namingService.registerInstance(serviceName, instance);

            // 心跳检测
            startHeartbeat(serviceName, instance);

        } catch (NacosException e) {
            log.error("服务注册失败", e);
        }
    }

    private void startHeartbeat(String serviceName, Instance instance) {
        ScheduledExecutorService executor = Executors.newScheduledThreadPool(1);
        executor.scheduleAtFixedRate(() -> {
            try {
                namingService.sendHeartBeat(serviceName, instance);
            } catch (NacosException e) {
                log.error("心跳发送失败", e);
            }
        }, 0, 5, TimeUnit.SECONDS);
    }
}
```

#### 3.2 服务发现核心逻辑

```java
public class NacosServiceDiscovery {

    private NamingService namingService;

    public List<Instance> discoverService(String serviceName) {
        try {
            // 获取服务实例列表
            return namingService.selectInstances(serviceName, true);
        } catch (NacosException e) {
            log.error("服务发现失败", e);
            return Collections.emptyList();
        }
    }

    public Instance selectInstance(String serviceName) {
        List<Instance> instances = discoverService(serviceName);
        if (instances.isEmpty()) {
            return null;
        }

        // 负载均衡策略 - 轮询
        return loadBalance(instances);
    }

    private Instance loadBalance(List<Instance> instances) {
        // 简单轮询实现
        int index = (int) (System.currentTimeMillis() % instances.size());
        return instances.get(index);
    }
}
```

#### 3.3 配置监听核心逻辑

```java
public class NacosConfigListener {

    private ConfigService configService;
    private Map<String, List<Listener>> listeners = new ConcurrentHashMap<>();

    public void addListener(String dataId, Listener listener) {
        try {
            // 添加监听器
            configService.addListener(dataId, "DEFAULT_GROUP", listener);

            // 记录监听器
            listeners.computeIfAbsent(dataId, k -> new ArrayList<>()).add(listener);

        } catch (NacosException e) {
            log.error("添加配置监听失败", e);
        }
    }

    public void removeListener(String dataId, Listener listener) {
        try {
            configService.removeListener(dataId, "DEFAULT_GROUP", listener);
            listeners.getOrDefault(dataId, new ArrayList<>()).remove(listener);
        } catch (NacosException e) {
            log.error("移除配置监听失败", e);
        }
    }
}
```

### 四、内部实现机制

#### 4.1 服务注册机制

```java
// Nacos服务端注册逻辑
public class ServiceManager {

    // 服务存储 - 内存 + 持久化
    private Map<String, Service> serviceMap = new ConcurrentHashMap<>();

    public void registerInstance(String serviceName, Instance instance) {
        // 1. 获取或创建服务
        Service service = serviceMap.computeIfAbsent(serviceName,
            k -> new Service(serviceName));

        // 2. 添加实例到集群
        Cluster cluster = service.getClusterMap().computeIfAbsent(
            instance.getClusterName(),
            k -> new Cluster(k, service)
        );

        // 3. 实例健康检查
        HealthCheckTask healthCheckTask = new HealthCheckTask(instance);
        instance.setHealthCheckTask(healthCheckTask);

        // 4. 发布服务变更事件
        NotifyCenter.publishEvent(new ServiceChangeEvent(serviceName));
    }
}
```

#### 4.2 服务发现机制

```java
public class ServiceDiscovery {

    // 服务缓存
    private Map<String, ServiceInfo> serviceCache = new ConcurrentHashMap<>();

    public ServiceInfo getServiceInfo(String serviceName) {
        // 1. 从缓存获取
        ServiceInfo cachedInfo = serviceCache.get(serviceName);
        if (cachedInfo != null && !cachedInfo.isExpired()) {
            return cachedInfo;
        }

        // 2. 从注册中心获取
        ServiceInfo serviceInfo = queryFromServer(serviceName);

        // 3. 更新缓存
        serviceCache.put(serviceName, serviceInfo);

        // 4. 启动定时更新
        startUpdateTask(serviceName);

        return serviceInfo;
    }

    private void startUpdateTask(String serviceName) {
        ScheduledExecutorService executor = Executors.newScheduledThreadPool(1);
        executor.scheduleAtFixedRate(() -> {
            ServiceInfo updatedInfo = queryFromServer(serviceName);
            serviceCache.put(serviceName, updatedInfo);
        }, 0, 10, TimeUnit.SECONDS);
    }
}
```

#### 4.3 配置管理机制

```java
public class ConfigManager {

    // 配置缓存
    private Map<String, CacheData> cacheMap = new ConcurrentHashMap<>();

    public String getConfig(String dataId, String group, long timeout) {
        // 1. 计算缓存key
        String cacheKey = group + ":" + dataId;

        // 2. 从缓存获取
        CacheData cacheData = cacheMap.get(cacheKey);
        if (cacheData != null && cacheData.isFresh()) {
            return cacheData.getContent();
        }

        // 3. 从服务器获取
        String content = queryConfigFromServer(dataId, group, timeout);

        // 4. 更新缓存
        if (cacheData == null) {
            cacheData = new CacheData(dataId, group);
            cacheMap.put(cacheKey, cacheData);
        }
        cacheData.setContent(content);

        return content;
    }

    // 配置变更监听
    public void addListener(String dataId, String group, Listener listener) {
        String cacheKey = group + ":" + dataId;
        CacheData cacheData = cacheMap.get(cacheKey);

        if (cacheData == null) {
            cacheData = new CacheData(dataId, group);
            cacheMap.put(cacheKey, cacheData);
        }

        cacheData.addListener(listener);

        // 启动长轮询监听配置变更
        startLongPolling(cacheData);
    }
}
```

#### 4.4 长轮询机制

```java
public class LongPollingService {

    private ScheduledExecutorService executor = Executors.newScheduledThreadPool(1);

    public void startLongPolling(CacheData cacheData) {
        executor.execute(() -> {
            while (true) {
                try {
                    // 1. 检查本地配置版本
                    String currentMd5 = cacheData.getMd5();

                    // 2. 向服务器发起长轮询请求
                    boolean changed = checkConfigChange(
                        cacheData.getDataId(),
                        cacheData.getGroup(),
                        currentMd5
                    );

                    // 3. 如果配置变更，获取最新配置
                    if (changed) {
                        String newContent = getConfig(
                            cacheData.getDataId(),
                            cacheData.getGroup(),
                            5000
                        );

                        // 4. 通知监听器
                        cacheData.setContent(newContent);
                        notifyListeners(cacheData);
                    }

                    Thread.sleep(1000);

                } catch (Exception e) {
                    log.error("长轮询异常", e);
                }
            }
        });
    }
}
```

### 五、核心组件架构

#### 5.1 客户端架构

```java
public class NacosClient {

    // 核心组件
    private NamingService namingService;      // 服务发现
    private ConfigService configService;      // 配置管理
    private NamingMaintainService maintainService; // 运维服务

    // 连接管理
    private ServerListManager serverListManager;
    private EventDispatcher eventDispatcher;

    // 缓存管理
    private ServiceInfoHolder serviceInfoHolder;
    private ConfigCacheManager configCacheManager;
}
```

#### 5.2 服务端架构

```java
public class NacosServer {

    // 核心服务层
    private ServiceManager serviceManager;    // 服务管理
    private ConfigManager configManager;      // 配置管理
    private DistroProtocol distroProtocol;    // 数据同步

    // 存储层
    private PersistService persistService;    // 持久化服务
    private RaftCore raftCore;                // 一致性协议

    // 通信层
    private GrpcServer grpcServer;            // gRPC服务
    private HttpServer httpServer;            // HTTP服务
}
```

### 六、最佳实践示例

```java
// 完整的服务注册与发现示例
@Configuration
public class NacosConfig {

    @Bean
    @Primary
    public NamingService namingService() throws NacosException {
        Properties properties = new Properties();
        properties.setProperty("serverAddr", "localhost:8848");
        properties.setProperty("namespace", "your-namespace");
        return NamingFactory.createNamingService(properties);
    }

    @Bean
    public ConfigService configService() throws NacosException {
        Properties properties = new Properties();
        properties.setProperty("serverAddr", "localhost:8848");
        return ConfigFactory.createConfigService(properties);
    }
}

@Service
public class UserService {

    @Autowired
    private NamingService namingService;

    @PostConstruct
    public void init() {
        // 服务注册
        registerService();
    }

    private void registerService() {
        try {
            Instance instance = new Instance();
            instance.setIp("192.168.1.100");
            instance.setPort(8080);
            instance.setMetadata(Map.of("version", "1.0.0"));

            namingService.registerInstance("user-service", instance);

        } catch (NacosException e) {
            log.error("服务注册失败", e);
        }
    }
}
```

这个全面的讲解涵盖了Nacos的核心功能、实现机制和最佳实践。你可以根据实际需求选择合适的部署方式和使用场景。
