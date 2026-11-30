我们知道linux是一个操作系统。
安装了centos7和centos8
通过shell，链接到linux操纵系统

本文章的核心就是，对linux的操作领域和命令做一个集锦。

我们有一个centos7操作系统了。
应该关注哪些领域的事情，了解哪些命令。
这里基于我自己的理解，先总结一些领域。


1.操作系统，对硬件层面的配置和观察
查看进程，线程
cpu
内存情况
2.对安全层面的配置
端口
防火墙
3.对于操作文件和文件夹的配置
4.对于文件的处理


这是一个很好的学习框架。基于你的CentOS 7/8环境，我帮你把每个领域的关键命令做成了**速查集锦**，并补充了一个你可能会需要的重要领域。

---

## 0. 通用技能：获取帮助
- `man 命令` - 最权威的手册
- `命令 --help` - 快速参数查看
- `whatis 命令` - 命令的一行说明

---

## 1. 硬件与系统资源观察

### CPU相关
```bash
lscpu                    # CPU架构、型号、核心数
top                       # 动态进程+CPU使用率(按1看每核心)
htop                     # 更好看的top(需安装)
mpstat -P ALL 1          # 每核心CPU使用率
cat /proc/cpuinfo        # CPU详细信息
```

### 内存
```bash
free -h                  # 人类可读的内存和swap使用
vmstat 1                 # 内存、swap、系统整体负载
cat /proc/meminfo        # 详细内存信息
smem                     # 查看PSS内存(更准确的实际占用)
```

### 磁盘与IO
```bash
lsblk                    # 块设备树状结构
fdisk -l /dev/sda        # 分区表信息
df -h                    # 文件系统磁盘使用
du -sh *                 # 当前目录下各文件夹大小
iostat -x 1              # 磁盘IO详细统计(需sysstat包)
```

### 进程与线程
```bash
ps aux                   # 所有进程的详细列表
ps -eLf                  # 查看线程(LWP列)
pstree -p                # 进程树+pid
top -H -p PID            # 查看某进程的所有线程
lsof -p PID              # 进程打开的文件/网络连接
```

### 硬件整体
```bash
lspci                    # PCI设备(显卡、网卡等)
lsusb                    # USB设备
dmidecode -t system      # BIOS/主板/序列号(需root)
sensors                  # 温度/电压(需安装lm_sensors)
```

---

## 2. 安全层面（CentOS 7/8）

### 防火墙(firewalld)
```bash
systemctl status firewalld          # 状态
firewall-cmd --list-all             # 查看当前规则
firewall-cmd --add-port=8080/tcp --permanent  # 开放端口
firewall-cmd --add-service=http --permanent   # 开放服务
firewall-cmd --reload                # 重载生效
firewall-cmd --zone=public --remove-port=8080/tcp
```

### 端口与网络监听
```bash
netstat -tunlp          # 查看监听端口及对应进程
ss -tunlp               # 新一代netstat(更快)
lsof -i :8080           # 查看占用8080端口的进程
```

### SELinux（CentOS特色）
```bash
getenforce              # 查看模式(Enforcing/Permissive/Disabled)
sestatus                # 详细信息
setenforce 0            # 临时关闭(调试用)
ausearch -m avc -ts recent  # 查看SELinux拒绝日志
```

### 用户与权限
```bash
last                    # 最近登录记录
lastb                   # 失败的登录尝试
who                     # 当前在线用户
journalctl -u sshd      # SSH登录日志
passwd -l 用户名         # 锁定用户
chmod 600 ~/.ssh/authorized_keys  # 正确权限示例
```

---

## 3. 文件和文件夹的操作

### 基础操作
```bash
ls -lah                 # 显示所有文件(含隐藏)、详细、人类可读大小
cp -rav 源 目标          # 递归+详细+保留属性
mv 旧 新                 # 移动或重命名
rm -rf 目录              # 强制递归删除 ⚠️危险
mkdir -p a/b/c          # 创建多级目录
touch file              # 创建空文件或更新时间戳
```

### 权限与所有者
```bash
chmod 755 file          # 设置权限(rwxr-xr-x)
chown user:group file   # 修改所有者:组
umask 022               # 设置默认创建权限(目录755/文件644)
```

### 查找
```bash
find / -name "*.conf" -type f 2>/dev/null   # 按名找文件
find . -mtime -7        # 最近7天修改的文件
locate nginx.conf       # 基于数据库的快查(需updatedb)
which ls                # 命令所在路径
whereis nginx           # 二进制+源码+man手册位置
```

### 链接
```bash
ln -s 目标文件 链接名     # 软链接(类似快捷方式)
ln 目标文件 链接名        # 硬链接(同inode)
```

---

## 4. 文件内容处理

### 查看文件
```bash
cat file                # 全部显示(小文件)
less file               # 分页查看(大文件,用/搜索)
head -n 20 file         # 前20行
tail -f file            # 实时跟踪日志
```

### 文本处理（强大的组合）
```bash
grep -rn "error" /var/log/    # 递归搜索含"error"的行并显示行号
grep -E "error|warning" log   # 正则匹配多个模式

sed -i 's/old/new/g' file     # 替换文件内容(直接改文件)
awk '{print $1,$3}' file      # 打印第1和第3列

wc -l file              # 统计行数
sort file | uniq -c     # 排序并统计重复行
cut -d: -f1 /etc/passwd # 按:分割取第1列
```

### 重定向与管道（核心思想）
```bash
command > file          # 标准输出重定向(覆盖)
command >> file         # 追加
command 2> error.log    # 错误输出重定向
command | tee file      # 输出到屏幕同时写文件
ps aux | grep nginx     # 管道传递结果
```

---

## 🔥 额外推荐你关注的领域

基于你的列表，建议补充**第5个领域**：

### 5. 系统服务与日志（Systemd时代）

```bash
systemctl status sshd           # 服务状态
systemctl enable/disable sshd   # 开机自启/禁用
systemctl start/stop/restart sshd
systemctl list-units --type=service --state=running  # 运行中的服务

journalctl -xe                  # 查看最新系统日志
journalctl -u sshd -f           # 实时跟踪某服务日志
journalctl --since "1 hour ago"
```

---

## 一句总结（记忆方式）

- **看硬件**：`lscpu`, `free -h`, `lsblk`
- **看进程**：`ps aux`, `top`, `lsof`
- **配安全**：`firewall-cmd`, `getenforce`, `ss -tunlp`
- **操文件**：`ls`, `cp`, `find`, `chmod`
- **处理文本**：`grep`, `sed`, `awk`, `|`
- **管服务**：`systemctl`, `journalctl`
