
由于工作中要重点用到sql，要对sql查数据，有个全面，深刻的认识



首先要知道，sql查询是作用在关系型数据库，也就表的基础上的



我们一起来分析一下这个sql的，查询，查哪些数据。


要素1：简单的查询。我们注意查询条件的内容
对于数字的查询

```xml
-- 查询工资等于 8000 的员工
SELECT * FROM employees WHERE salary = 8000;

-- 查询工资大于 10000 的员工
SELECT name, salary FROM employees WHERE salary > 10000;

-- 查询工资在 5000 到 15000 之间的员工
SELECT * FROM employees WHERE salary BETWEEN 5000 AND 15000;
```


对于时间的查询

```go
-- 查询 2023年入职的员工（标准 SQL 写法）
SELECT * FROM employees WHERE hire_date >= '2023-01-01' AND hire_date < '2024-01-01';

-- 或使用函数（不同数据库语法略有差异）
-- MySQL:
SELECT * FROM employees WHERE YEAR(hire_date) = 2023;

-- PostgreSQL / SQL Server:
SELECT * FROM employees WHERE EXTRACT(YEAR FROM hire_date) = 2023;

-- 查询最近30天入职的员工
SELECT * FROM employees WHERE hire_date >= CURRENT_DATE - INTERVAL '30 days';  -- PostgreSQL
-- 或 MySQL:
SELECT * FROM employees WHERE hire_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY);
```








对于文字的查询：左模糊，右模糊，全模糊

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/46e08f75d34e40ddb8ca3f522de25052.png)


解释一下：为什么要进行全模糊。




![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/184e73d81e0f491480d69287bc8ebbd0.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/a1d385b818a84828b17ef53530b4094c.png)



要素2：多个条件一起查询


对于聚合查询

先解释一下对聚合查询的认识。

SELECT   COUNT(*) AS 总人数,
AVG(salary) AS 平均工资,
  MAX(salary) AS 最高工资
FROM employees;


这个是针对全表聚合查询，这个语句是什么意思，就是从这个表里的这个列的数据，全部取出来，然后查总个数count（*）
以及，group by sex 就表示不是按照总个数查询了，而是按照sex这个有的类别，分批查询
以及having，表示对查询到的数据再次过滤



对于联表查询
相关整体概念：左连接，右连接，子查询

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/65214f272c7e48dc872c4105497e2bfa.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/085560fc9ab248c29e4d4fc9b89c57e7.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/ea2de2d28e34484b8c65d61660681b4f.png)
![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/477e49639a3d42ad8471baa7cde7c4d7.png)
