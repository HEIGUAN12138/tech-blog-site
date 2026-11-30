之前的文章，已经大致讲清楚
我们拿到一个linux系统
一个服务器，我们应该意识到什么信息，以及做什么

现在我们要考虑在服务器上安装软件要做的事情了
部署docker
1.我们先了解一下linux默认安装软件的方式以及有几种安装方式
这个后面的文章有详细说明

2.然后讲一下docker安装好以后，如何配置

3.配置好以后如何进行正常的使用

4.docker提供了哪些机制，以及机制对应的整个知识体系


## 一、Linux 软件安装方式概览：为什么安装 Docker 有多种途径

在动手之前，有必要先了解 Linux 安装软件的主流方式，因为这直接决定了我们安装 Docker 的方法选择。不同的 Linux 发行版（“家族”）使用不同的包管理器，它们作用相同——从软件源中下载并安装软件包，自动解决依赖关系，但命令和底层包格式不同：

- **红帽系（RHEL / CentOS / Fedora / Rocky Linux 等）**  
  早期使用 `yum`，新版本（CentOS 8+、RHEL 9+、Fedora）已全面转向 `dnf`（`yum` 通常软链接到 `dnf`）。  
  安装命令示例：`sudo dnf install docker-ce`

- **Debian 系（Debian / Ubuntu / Linux Mint 等）**  
  使用 `apt`（或旧式 `apt-get`），操作 `.deb` 包。  
  安装命令示例：`sudo apt install docker-ce`

- **SUSE 系（OpenSUSE / SLES）**  
  使用 `zypper`。  
  安装命令示例：`sudo zypper install docker`

除了这些高级包管理器，还有底层工具 `rpm` / `dpkg`（直接安装本地包，但不处理依赖）以及源码编译（最灵活但最麻烦）。此外，还有跨发行版的通用包格式如 Snap、Flatpak，但它们多用于桌面应用，服务器场景较少采用。

对于 Docker 这样相对复杂且更新频繁的软件，**官方强烈推荐通过配置官方软件源，使用系统的包管理器进行安装**，这样既能自动处理依赖，又能方便后续升级。当然，也存在离线安装（下载 RPM/DEB 包或二进制文件）或一键脚本安装（`curl -fsSL https://get.docker.com | sh`）等方式，但生产环境建议优先使用源安装，便于版本管理和安全更新。

---

## 二、安装 Docker 引擎（以官方源为例）

虽然具体命令因发行版而异，但整体流程一致，我们以 **Ubuntu 22.04** 和 **Rocky Linux 9** 为例展示通用步骤：

### 1. 卸载旧版本（如有）
```bash
# Ubuntu
sudo apt remove docker docker-engine docker.io containerd runc

# Rocky Linux
sudo dnf remove docker docker-client docker-client-latest docker-common docker-latest docker-latest-logrotate docker-logrotate docker-selinux docker-engine-selinux docker-engine
```

### 2. 设置 Docker 官方仓库
```bash
# Ubuntu
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update

# Rocky Linux
sudo dnf install dnf-plugins-core
sudo dnf config-manager --add-repo https://download.docker.com/linux/rhel/docker-ce.repo
```

### 3. 安装 Docker 引擎及相关组件
```bash
# Ubuntu
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Rocky Linux
sudo dnf install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

### 4. 启动 Docker 并设置开机自启
```bash
sudo systemctl enable --now docker
```

### 5. 验证安装
```bash
sudo docker run hello-world
```
若能正常输出欢迎信息，则安装成功。

> **补充**：如果使用脚本安装（`get.docker.com`），它会自动检测系统并配置源，适合快速测试，但不建议在严格管控的生产环境使用，因为可能干扰已有源配置。

---

## 三、安装后的关键配置

成功安装 Docker 只是第一步，为了让其在生产环境中安全、高效运行，必须进行以下配置调整：

### 1. 管理用户组（免 sudo 使用 Docker）
默认情况下，只有 `root` 用户或 `sudo` 组成员才能执行 `docker` 命令。为避免每次加 `sudo`，可将普通用户加入 `docker` 组（注意：该组权限等同于 root，需谨慎）。
```bash
sudo usermod -aG docker $USER
# 重新登录或执行 newgrp docker 生效
```

### 2. 配置镜像加速器（国内常用）
由于 Docker Hub 在国内访问较慢，建议配置加速器（如阿里云、腾讯云、中科大等）。编辑 `/etc/docker/daemon.json`：
```json
{
  "registry-mirrors": ["https://your-mirror.aliyuncs.com"]
}
```
重启 Docker 生效：`sudo systemctl restart docker`

### 3. 调整存储驱动与数据根目录
- **存储驱动**：默认 `overlay2` 是当前最优选择，一般无需改动。若系统内核较旧，可能需降级为 `overlay`。
- **数据根目录**：默认 `/var/lib/docker`，如果系统盘空间有限，可将其迁移到大容量分区。方法同上，在 `daemon.json` 中添加：
```json
{
  "data-root": "/data/docker"
}
```

### 4. 日志驱动与日志大小限制
容器默认会把所有标准输出日志写到 JSON 文件，若不加限制，容易撑爆磁盘。建议配置日志轮转：
```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

### 5. 防火墙与端口开放
如果服务器启用了防火墙（如 firewalld 或 ufw），记得开放容器需要对外暴露的端口。例如，若运行 Web 容器映射 80 端口：
```bash
# firewalld
sudo firewall-cmd --add-port=80/tcp --permanent
sudo firewall-cmd --reload
```

### 6. 启用 Docker 的远程 API（可选，危险）
生产环境不建议开启，除非配合 TLS 证书和严格的访问控制。

---

## 四、Docker 正常使用：核心操作一览

配置完成后，我们可以开始日常容器管理。以下是高频命令快速指南：

| 操作 | 命令示例 |
|------|----------|
| 拉取镜像 | `docker pull nginx:latest` |
| 查看本地镜像 | `docker images` |
| 运行容器（后台） | `docker run -d --name web -p 80:80 nginx` |
| 查看运行中的容器 | `docker ps` |
| 查看所有容器（含停止） | `docker ps -a` |
| 停止容器 | `docker stop web` |
| 启动已停止容器 | `docker start web` |
| 进入容器内部（交互式） | `docker exec -it web /bin/bash` |
| 查看容器日志 | `docker logs -f web` |
| 删除容器 | `docker rm web` |
| 删除镜像 | `docker rmi nginx` |
| 构建镜像（使用 Dockerfile） | `docker build -t myapp .` |

**进阶工具 —— Docker Compose**：当需要管理多个容器（如 Web + DB + Redis）时，推荐使用 `docker compose`（已集成到 docker 命令中）。编写 `compose.yaml`，然后通过 `docker compose up -d` 一键启动整个服务栈，实现环境编排。

---

## 五、Docker 核心机制与知识体系

熟练掌握操作后，深入理解 Docker 的运行机制有助于排查故障和优化性能。Docker 的本质是**基于 Linux 内核特性的容器化技术**，其核心支柱包括：

### 1. 命名空间（Namespaces）—— 资源隔离
- **PID Namespace**：隔离进程树，容器内进程看不到宿主机其他进程。
- **NET Namespace**：隔离网络栈（IP、端口、路由等），每个容器拥有独立的网络空间。
- **IPC Namespace**：隔离进程间通信（如信号量、消息队列）。
- **MNT Namespace**：隔离文件系统挂载点，容器拥有独立的根文件系统。
- **UTS Namespace**：隔离主机名和域名。
- **User Namespace**：隔离用户和组 ID，可实现容器内 root 映射为宿主非 root 用户（提高安全性）。

### 2. 控制组（Cgroups）—— 资源限制
通过 cgroups，Docker 可限制每个容器使用的 CPU、内存、磁盘 IO 等资源，防止单个容器耗尽宿主机资源。

### 3. 联合文件系统（UnionFS）—— 镜像分层
Docker 镜像采用分层存储（如 OverlayFS、AUFS），每一层对应 Dockerfile 中的一条指令（如 RUN、COPY）。这种机制使得镜像轻量、复用性强，构建和传输效率高。容器运行时在镜像层之上加一层可写层（容器层），所有修改仅在该层进行。

### 4. 容器网络模型（CNM）
Docker 默认提供多种网络驱动：
- **bridge**（默认）：容器间通过虚拟网桥通信，适合单机。
- **host**：容器直接使用宿主机网络栈，性能高但无隔离。
- **overlay**：跨主机容器通信，用于 Swarm 或 Kubernetes 环境。
- **macvlan / ipvlan**：为容器分配物理网络 MAC/IP，适合特殊场景。

### 5. 存储卷（Volumes）
容器无状态，数据持久化需依赖卷。Docker 提供三种存储方式：
- **bind mount**：将宿主目录挂载进容器，灵活但安全风险较高。
- **volume**：由 Docker 管理的存储卷，推荐用于生产数据持久化。
- **tmpfs**：仅存在于内存中，用于临时数据。

### 6. Dockerfile 与镜像构建
通过编写 Dockerfile 描述应用环境和启动命令，实现“基础设施即代码”。掌握 Dockerfile 最佳实践（如合并 RUN 指令、利用缓存、多阶段构建）是进阶必备。

### 7. 容器编排生态
单机 Docker 能力有限，生产环境通常需要集群编排。目前主流是 **Kubernetes**，但 Docker Swarm 和 Docker Compose 在小型场景仍有价值。理解 Docker 与编排系统的关系（如 CRI 接口）有助于向云原生转型。

---

## 总结与后续

本文涵盖了从安装到深度使用的完整路径：
- 根据发行版选择合适的包管理器安装 Docker。
- 配置用户组、镜像加速、存储位置、日志策略等关键项。
- 掌握日常容器操作和 Compose 编排。
- 理解容器背后的内核机制（命名空间、cgroups、联合文件系统）以及网络、存储、镜像构建等知识体系。

后续文章我们将深入 **Docker 网络调优**、**存储卷最佳实践**、**Dockerfile 编写技巧** 以及 **生产环境安全加固**，敬请期待。


