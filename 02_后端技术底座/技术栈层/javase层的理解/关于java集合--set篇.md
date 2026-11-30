

HashSet 根据对象的哈希值确定元素在集合中的存储位置，具有良好的存取和查找性能
LinkedHashSet 是链表和哈希表组合的一个数据存储结构；
TreeSet 则以二叉树的方式存储元素，它可以对集合中的元素进行排序
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/2b6346f314c747b6a4bec4bf177ce869.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/c355e336c4fb4ff29754cdb65bca6960.png)

hashset这个集合，单列集合，就是，用泛型定义了数据类型，然后装数据，什么都能装，不报错就行，重复的也可以，但是这个集合在内部就做了逻辑处理，然后结果是无序，不重复的。

LinkedHashSet ，是这个链表结构，它是不可重复，有序的。


TreeSet 则以二叉树的方式存储元素，它可以对集合中的元素进行排序
