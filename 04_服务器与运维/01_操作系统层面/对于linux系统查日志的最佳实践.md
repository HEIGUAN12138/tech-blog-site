在Linux系统下查看日志，以下是一些最佳实践和常用命令：

## **1. 基础查看命令**

### **实时查看日志**
```bash
# 实时查看日志更新（最常用）
tail -f filename.log

# 显示最后100行并实时更新
tail -100f filename.log

# 显示文件开头
head -100 filename.log
```

### **分页查看**
```bash
# 分页查看（可上下滚动）
less filename.log

# 搜索关键词（在less中）：
# /关键词  # 向前搜索
# ?关键词  # 向后搜索
# n        # 下一个匹配项
# N        # 上一个匹配项
```

### **直接查看**
```bash
# 查看整个文件
cat filename.log

# 查看并显示行号
cat -n filename.log
# 或
nl filename.log
```

## **2. 搜索和过滤**

### **grep - 最强大的搜索工具**
```bash
# 搜索包含关键词的行
grep "error" filename.log

# 忽略大小写
grep -i "error" filename.log

# 显示匹配行及前后N行
grep -A 5 -B 5 "error" filename.log  # 前后各5行

# 正则表达式搜索
grep -E "error|warning|critical" filename.log

# 统计匹配行数
grep -c "error" filename.log

# 反选（不包含关键词的行）
grep -v "debug" filename.log
```

### **多个文件搜索**
```bash
# 在当前目录所有.log文件中搜索
grep "error" *.log

# 递归搜索
grep -r "error" /var/log/

# 多个关键词
grep -e "error" -e "fail" filename.log
```

## **3. 时间范围筛选**

### **针对有时间戳的日志**
```bash
# 查看最近1小时的日志
sed -n '/$(date -d "1 hour ago" "+%Y-%m-%d %H:%M:%S")/,/$(date "+%Y-%m-%d %H:%M:%S")/p' filename.log

# 使用awk按时间过滤
awk '/2024-01-15 10:00:00/,/2024-01-15 11:00:00/' filename.log

# 查看今天日志
grep "$(date '+%Y-%m-%d')" filename.log
```

## **4. 组合命令（管道操作）**

### **常用组合示例**
```bash
# 查看最近错误并高亮显示
tail -100f filename.log | grep --color=auto -i "error"

# 统计错误类型
grep "error" filename.log | cut -d' ' -f4 | sort | uniq -c | sort -rn

# 查看最近10条错误
tail -1000 filename.log | grep "error" | tail -10

# 查看日志并按时间排序
grep "error" *.log | sort -k1,2

# 查找并查看上下文
grep -n "exception" filename.log | head -5 | awk -F: '{print $1}' | xargs -I {} awk 'NR>={}-5 && NR<={}+5' filename.log
```

## **5. 日志分析和统计**

### **常用分析命令**
```bash
# 统计日志行数
wc -l filename.log

# 查看日志大小
du -h filename.log
ls -lh filename.log

# 统计IP访问次数（适用于web日志）
awk '{print $1}' access.log | sort | uniq -c | sort -rn

# 查看状态码分布
awk '{print $9}' access.log | sort | uniq -c | sort -rn

# 按小时统计日志量
awk '{print $4}' access.log | cut -d: -f1,2 | sort | uniq -c
```

## **6. 高级工具**

### **使用awk进行高级处理**
```bash
# 提取特定列
awk '{print $1, $4, $7}' filename.log

# 条件过滤
awk '$9 == 500 {print $0}' access.log

# 统计不同值
awk '{count[$9]++} END {for(code in count) print code, count[code]}' access.log
```

### **使用sed进行文本替换**
```bash
# 提取特定时间段
sed -n '/2024-01-15 10:00:00/,/2024-01-15 11:00:00/p' filename.log
```

## **7. 实用技巧**

### **压缩日志查看**
```bash
# 查看gz压缩日志
zcat filename.log.gz | grep "error"
# 或
zgrep "error" filename.log.gz

# 查看多个压缩文件
zgrep "error" *.log.gz
```

### **同时监控多个日志**
```bash
# 使用multitail工具
multitail filename1.log filename2.log

# 使用tail监控多个文件
tail -f *.log
```

### **日志颜色高亮**
```bash
# 安装ccze进行彩色输出
tail -f filename.log | ccze

# 或使用grep高亮
tail -f filename.log | grep --color=auto -E "error|warning|critical"
```

## **8. 推荐工作流程**

1. **快速定位问题**
   ```bash
   # 先看最近错误
   tail -200 filename.log | grep -i error
   ```

2. **分析时间线**
   ```bash
   # 查找问题发生时间点
   grep -n "Exception" filename.log
   ```

3. **查看上下文**
   ```bash
   # 查看异常前后的完整日志
   grep -A 20 -B 10 "关键错误信息" filename.log
   ```

4. **统计和汇总**
   ```bash
   # 统计错误频率
   grep "error" filename.log | cut -d' ' -f4-6 | sort | uniq -c | sort -rn
   ```

## **建议安装的工具**
```bash
# 增强工具
sudo apt-get install ccze lnav   # Debian/Ubuntu
sudo yum install ccze lnav       # CentOS/RHEL

# lnav - 日志导航器（强烈推荐）
# 自动识别日志格式，支持SQL查询
lnav filename.log
```

选择哪个命令取决于你的具体需求：实时监控用 `tail -f`，搜索用 `grep`，复杂分析用 `awk`，交互查看用 `less` 或 `lnav`。