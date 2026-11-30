
我们来重新过一遍kafka

如果从实操的角度来说
运用kafka

我们说一下大致的流程

1.使用docker拉取kafka的文件夹，并且运行下去（旧的斑斑需要zookeeper）


2.创建一个springboot，引入依赖，yaml。做配置链接kafka

3.使用代码弄一个生产者，往kafka里面赛数据

4.在kafka的dashboard里面查看赛的数据

5.在创建一个springboot，消费来自kafka的数据
或者，在原来的springboot里面接收kafka的数据，然后消费




### 第一步：环境准备（Docker 拉起 Kafka “全家桶”）

你说的“拉取kafka的文件夹”，实操中通常指一个 `docker-compose.yml` 文件。我们直接上 **KRaft 模式**（去掉老旧的 Zookeeper），并配上 **Kafdrop** 可视化界面（这就是你的 Dashboard）。

**新建文件夹 `kafka-lab`，创建 `docker-compose.yml`：**

```yaml
version: '3'
services:
  kafka:
    image: bitnami/kafka:latest
    ports:
      - "9092:9092"
    environment:
      # KRaft 模式配置
      KAFKA_CFG_NODE_ID: 0
      KAFKA_CFG_PROCESS_ROLES: controller,broker
      KAFKA_CFG_CONTROLLER_QUORUM_VOTERS: 0@kafka:9093
      KAFKA_CFG_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_CFG_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CFG_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,CONTROLLER:PLAINTEXT
      KAFKA_CFG_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_CFG_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_CFG_AUTO_CREATE_TOPICS_ENABLE: true  # 允许生产者自动创建主题，新手友好
      ALLOW_PLAINTEXT_LISTENER: yes
      KAFKA_KRAFT_CLUSTER_ID: abcdefghijklmnopqrstuv
    healthcheck:
      test: ["CMD", "kafka", "broker", "healthchecks"]
      interval: 10s
      timeout: 5s
      retries: 5

  kafdrop:  # 可视化 Dashboard
    image: obsidiandynamics/kafdrop
    ports:
      - "9000:9000"
    environment:
      KAFKA_BROKERCONNECT: kafka:9092
      JVM_OPTS: "-Xms16M -Xmx48M -Xss180K -XX:-TieredCompilation -XX:+UseStringDeduplication -noverify"
    depends_on:
      kafka:
        condition: service_healthy
```

运行：`docker-compose up -d`  
验证：浏览器打开 `http://localhost:9000`，能看到 Kafka 集群信息，说明环境 OK。

---

### 第二步：创建 SpringBoot 项目（生产者）

新建一个 SpringBoot 项目，引入核心依赖（`pom.xml`）：

```xml
<dependencies>
    <!-- Spring Kafka 核心 -->
    <dependency>
        <groupId>org.springframework.kafka</groupId>
        <artifactId>spring-kafka</artifactId>
    </dependency>
    <!-- 为了发 JSON 对象，引入 Jackson -->
    <dependency>
        <groupId>com.fasterxml.jackson.core</groupId>
        <artifactId>jackson-databind</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId> <!-- 方便用 Controller 触发 -->
    </dependency>
</dependencies>
```

**`application.yml` 配置：**

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      # 重要：生产环境推荐 acks=all（等待所有副本确认），测试用 1 即可
      acks: 1
```

---

### 第三步：编写生产者代码（往 Kafka 塞数据）

我们定义一个实体 `UserEvent.java`（发送 JSON）：

```java
public record UserEvent(String userId, String userName, Long timestamp) {}
```

**写一个 Service 负责发送：**

```java
@Service
@Slf4j
public class KafkaProducerService {
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    public void sendMessage(String topic, String key, Object message) {
        // 发送并获取 Future，添加回调监听成功/失败（实操必须加！）
        var future = kafkaTemplate.send(topic, key, message);
        future.addCallback(result -> {
            var metadata = result.getRecordMetadata();
            log.info("✅ 发送成功 -> 主题: {}, 分区: {}, 偏移量: {}", 
                     metadata.topic(), metadata.partition(), metadata.offset());
        }, failure -> {
            log.error("❌ 发送失败: ", failure);
        });
    }
}
```

**写一个 Controller 触发发送（方便测试）：**

```java
@RestController
@RequestMapping("/kafka")
public class KafkaController {
    @Autowired
    private KafkaProducerService producerService;

    @GetMapping("/send")
    public String send(@RequestParam String msg) {
        var event = new UserEvent("u-123", msg, System.currentTimeMillis());
        // 指定主题名称，如果不存在且 auto.create 为 true，Kafka 会自动创建
        producerService.sendMessage("my-topic", event.userId(), event);
        return "消息已发送: " + msg;
    }
}
```

启动生产者 SpringBoot 服务（端口设为 8080），访问 `http://localhost:8080/kafka/send?msg=hello`，控制台会打印成功日志，说明数据已写入 Broker。

---

### 第四步：在 Kafka Dashboard（Kafdrop）里查看数据

回到 `http://localhost:9000`：
1. 点击 **Topics** -> 找到 `my-topic`（自动创建的，分区数默认 1，副本数 1）。
2. 点击 `my-topic` 进入详情，找到 **View Messages** 或 **Browse Messages**。
3. 选择 Partition 0，点击 **Browse**，就能看到你刚发送的那条 JSON 数据（包含 userId、userName 和时间戳）。

这一步证明了**数据确实落盘了**，且可视化工具能反序列化读取。

---

### 第五步：创建消费者（消费数据）

你有两种选择：**新建一个独立 SpringBoot 项目**（模拟微服务解耦），或**在现有项目加一个监听器**（模拟内部处理）。这里我强烈建议**新建一个消费者项目**（端口 8081），因为实际生产中生产者与消费者往往独立部署。

**新项目的依赖和 YAML 一模一样**，但 `application.yml` 需要额外配置消费者：

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: my-consumer-group   # 消费者组，非常重要，决定消费进度
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.JsonDeserializer
      properties:
        # 允许反序列化不信任的包（因为我们的类在 com.example.demo 下）
        spring.json.trusted.packages: "*"
      # 新消费者从哪里开始消费：earliest（从最开始） / latest（最新） / none
      auto-offset-reset: earliest
      # 手动提交还是自动提交（测试用自动，生产推荐手动）
      enable-auto-commit: true
```

**写一个简单的消息监听器（核心代码）：**

```java
@Component
@Slf4j
public class KafkaMessageListener {

    @KafkaListener(topics = "my-topic", groupId = "my-consumer-group")
    public void listen(UserEvent event, @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
                       @Header(KafkaHeaders.OFFSET) long offset) {
        log.info("📩 消费到数据: {}, 来自分区: {}, 偏移量: {}", event, partition, offset);
        // 在这里写你的业务逻辑（入库、调用下游等）
    }
}
```

启动消费者服务（端口 8081），你会立刻看到之前那条 `hello` 消息被消费打印出来。  
再次调用生产者的发送接口，消费者会实时打印新消息。

---

### 进阶避坑 & 核心概念串讲（这一步帮你彻底弄懂）

走过流程后，必须搞懂这几个关键点：

1. **主题（Topic）、分区（Partition）与偏移量（Offset）**  
   - `my-topic` 是一个逻辑通道。Kafdrop 里你能看到它默认只有 1 个分区（`p0`）。  
   - **如果生产环境**，创建主题时要指定分区数（如 3 个），分区数决定了消费者的**并行度**（一个分区只能被同一个消费者组里的一个实例消费）。

2. **消费者组（Group ID）**  
   - 我们在消费者 YAML 里配了 `group-id: my-consumer-group`。  
   - 如果**再启动一个消费者实例**（端口 8082）且 group.id 相同，它们会负载均衡消费分区（如果 `my-topic` 有 2 个分区，则各消费一个；如果只有 1 个，则只有一个实例能消费，另一个闲置作为备份）。  
   - 如果 group.id **不同**（比如 `my-consumer-group-2`），那么两个消费者都会**完整消费**所有数据（相当于广播模式）。

3. **生产者 Acks 与可靠性**  
   - `acks=1`：Leader 收到消息就确认（可能丢数据）。  
   - `acks=all`（或 `-1`）：所有 ISR（同步副本）确认才返回（最强可靠性，但延迟高）。线上订单、支付类必须用 `all`。

4. **偏移量提交（Offset Commit）**  
   - 上面我们用了 `enable-auto-commit: true`（自动提交）。风险是：业务逻辑还没处理完，自动提交已触发，消费者挂了会导致消息丢失。  
   - **生产实操**：改为 `enable-auto-commit: false`，在 `listen` 方法里手动调用 `Acknowledgment.acknowledge()`，确保业务处理完再提交偏移量。

   ```java
   @KafkaListener(topics = "my-topic")
   public void listen(UserEvent event, Acknowledgment ack) {
       try {
           // 业务处理...
           ack.acknowledge(); // 手动提交
       } catch (Exception e) {
           // 不提交，等待重试
       }
   }
   ```

5. **关于“同一个 SpringBoot 里既生产又消费”**  
   完全可行，你只需要在启动类加上 `@EnableKafka`，然后把上述 `@KafkaListener` 和 `KafkaTemplate` 放在同一个项目即可。但**解耦是微服务核心原则**，建议分开。

---

### 终极大礼包：生产级启动脚本命令

你的第一步“运行下去”还可以用命令创建主题（替代自动创建）：
```bash
# 进入 Kafka 容器
docker exec -it kafka-lab-kafka-1 bash

# 创建主题（3分区，2副本，注意副本数不能超过 broker 数量）
kafka-topics.sh --create --topic order-topic --partitions 3 --replication-factor 1 --bootstrap-server localhost:9092

# 查看主题详情
kafka-topics.sh --describe --topic order-topic --bootstrap-server localhost:9092
```

按这个流程走一遍，你就不是“调 API”，而是真正实操了一遍 Kafka 的核心链路。如果中间遇到反序列化报错（比如 `JsonDeserializer` 找不到类），记得在消费者 YAML 里配 `spring.kafka.consumer.properties.spring.json.trusted.packages=*`，这是新手最容易卡的坑。

有任何一步报错，直接贴日志给我，我帮你精准排错。继续吧！🚀