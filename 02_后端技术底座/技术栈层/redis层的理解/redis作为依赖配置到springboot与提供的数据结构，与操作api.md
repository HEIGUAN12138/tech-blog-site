关于熟练使用redis的数据结构

在写项目有的时候，我们需要关注redis的什么问题
1.redis依赖，配置的版本兼容springboot
2.redis的各种数据类型的使用

由于redis的特性，已经被写好了，基于内存，可以被频繁访问，我我们要做的就是，把数据是塞入进去，操作数据，拿到数据，删除数据，还有就是思考数据的数据结构选择数据。

## 1.我们先来看string数据类型的。

redis的string就是文本和数字一起的。那比方说，我们想放一个string类型的数据到redis里面去，应该怎么操作到redis里。
我们来分析一下这个string
按照类型来说，就是存两种类型的数据，文字和数字。
对于文字来说
就是使用这个格式： SET counter:hits 100，set k v 这个格式，文字就进去了，
然后拿到文字 get k
对于数字来说、其实也没什么，就是可以对数字去进行加减操作

set k 100
然后对于没有小数点可以：
incr k 就是100+1
incrby k 5 就是+5
decr k
decrby k 5

对于浮点数，这个名字真难看，不就是小数吗，顶多加个范围
incrbyfloat k 5


就这几个操作，把数据塞入进去，然后操作数据，或者得到数据，对于文字，java的对象要序列化以后可以存储。对于数字，可以有加减的操作。


## 然后我们在来看另一种数据类型，hash。

我突然意识到这个，可以说是多个string类型的集合、
回头多个属性，就用hash

别hash了，就是java里的map
为什么要创建map，因为他是nosql，我们给数据塞入进去，我们要知道数据的名字啊，我们要往内存里塞入数据，必须要数据起名字，想一下java中的变量，类，集合，是不是都是要取名字的。如果对map不了解，也可以把数据想象成类里面成员变量。

类的名字，就是key
里面有好多个成员变量构成了v，有单独的字段



ok，不说那么多了，对于数据，就三种操作嘛，创建数据，修改数据，删除数据，查看数据

创建数据：
我直接给例子。
HSET reggie:user:1 name "张三" age 21 email "zhangsan@example.com"
hset k k1 v1 k2 v2

修改数据：

HINCRBY reggie:user:1 age 1    → 22


删除数据
HDEL reggie:user:1 email
## 然后我们再说list的数据结构
这个我们也把或者理解成一种数据结构吧，我们创建了一个hash，就是创建了一个map。
说到list，我们就相当于创建一个队列。

我们直接说代码
这个gpt解释的更清楚

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/520ec0da063047aaa1900af3d9cea972.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/2ad718d1ca084248996a8ed76a6663f5.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/c2306a8400dc45fb91eb52ffbb72fc66.png)
我们创建的诗歌数据结构，是一个队列，一个栈，往里面塞入string类型的数据。
创建这个，还要考虑这个的数据结构，脑子里要有这个数据结构。



接下来我们在说说set
首先理解这个，还是可以当做一个数据结构。
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/5c9c3a2bc2dd462292f72bb491c5ebbe.png)
这个和hash相比，这个v的特点是什么，没有k，只有v、

按照常例：把代码贴出来

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/27ad15754b0043ff8e99dd70aede694d.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/1857b32f62da425091ec96853e9fb353.png)

还有一个zset类型，就先贴图，回头再讲

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/8c0992e17c114cdc86ed0f5e5367cc7c.png)
实用的特质和总结下次再说。

ok，这些是常见的redis都，能往redis里面放的饭团，我们看到，可以除了string，还有其他的复杂数据结构的饭团，list，hash，set，zset。

java后端工程师，就是来处理数据的，我们要收集一切有用和数据有关的信息，配置。
这个是放在内存里，好用的数据结构代码只是来实现的手段，这个才是终极的理解。

然后，我们在来看看一个关键的要素，key

那五种数据结构的都是v，都需要有一个key作为标识。
关于key，我们要掌握的信息有哪些。




还有一个点。我们要掌握java的api。在java中熟练的操作redis。
要掌握的是在项目中，应对的场景中，熟练使用redis提供的特性去匹配，然后用代码去实现。这个是目的。我们要去想整个技术的边界，和应用场景。
记住，是有些数据，只能放在redis里面。

我们做后端工程师的，说白了，就是利用服务器提供的性能，和代码实现逻辑上的数据结构，以及程序执行，来实现商业价值。销售的价值，生产的价值，之类的。保存数据，查看数据。









