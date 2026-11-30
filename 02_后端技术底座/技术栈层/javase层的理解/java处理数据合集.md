## 小引导：

我们知道，java常见的数据，就是两种，单列集合，双列集合。我们先不考虑线程不安全的情况。
我们来看看，一般怎么装数据。

对于java数据，在写代码之前，要有的意识，要知道，这个是瞬时数据。就是他们的生命周期有限的。就是该存在的时候存在一瞬间，然后立马被垃圾回收。

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/453111bde4ec483fad61bd2f069ea05b.png)
传统的集合知识，是给你讲这个集合大的知识体系，内部实现是什么。父类提供了什么方法，怎么使用之类的。了解这些。了解这个干啥，对写接口又没什么作用。我们自己又不设计集合的实现。，我们最应该了解和掌握的就两个点。

## 在认识领域层面：
我们在这里主要介绍list集合的性质，在选用不同集合的时候有个参考。

1.绝大多数场景首选。读多写少、频繁随机访问（get/set by index）
2.对于里面的元素而言：
有序（元素按插入顺序存储）
允许重复
可通过索引（下标）随机访问




## 在代码层面：

解释：代码层面的必须要记住。因为这个是固定格式的。记不无法操作。

但是我们可以在两个层面认识：
1.就是在curd层面，要去做哪些事情
2.在代码格式层面怎么做。
3.底层的实现层面：



1.对于list集合

在选择list的时候，代码量我们要掌握多少。

对于string类型的数据。

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/482167721a5544d897efdc2f69d19c1d.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/50d1088661514b049bb1075fbd76ec2d.png)

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/e610ab659a7e4ab79bf0f2f0758593c2.png)
对于类对象：
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/f891b28d8d98463a96d12508a30a2e98.png)


![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/95a9c214e2fa4c90aac23437ef1f61ca.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/34fc72ef048c4dee8e563f38d3b09e37.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/afc1290eb5b54c778726dc178c022301.png)
