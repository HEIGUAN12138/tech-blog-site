# 关于nginx的信息量的沉淀

> 来源：https://blog.csdn.net/safsdfooo/article/details/160663763  
> 发布：2026-04-30 17:06:32  
> 标签：nginx、运维  
> 阅读：359

1.nginx安装与配置

2.nginx怎么配置，需要配置什么东西

3.在项目层面需要配置什么东西，https

初次配置 Nginx 并启用 HTTPS 会让你的项目更专业、更安全。对于前后端分离的应用，最推荐的方案是：**Nginx 负责 HTTPS 加密和流量转发，后端服务（如 Go/Java/Node.js）则在服务器内部通过 HTTP 通信**。

这份指南按操作顺序分为三个部分，你可以跟随配置。

#### 🚀 第一步：Nginx 安装与服务管理

你可以使用系统的包管理器快速安装。以下是常用 Linux 发行版的安装和基础管理命令：

| 操作系统 | 安装命令 | 启动 & 开机自启 | 常用管理命令 |
|---|---|---|---|
| **Ubuntu/Debian** | `sudo apt update && sudo apt install nginx -y` | `sudo systemctl enable --now nginx` | **重载配置**：`sudo systemctl reload nginx`
**状态检查**：`sudo systemctl status nginx`
**语法测试**：`sudo nginx -t` |
| **CentOS/RHEL** | `sudo yum install -y epel-release && sudo yum install -y nginx` | `sudo systemctl enable --now nginx` | 同上 |

> **注意**：安装完成后，如果你的服务器有防火墙（如云服务商的安全组、本地的 UFW 或 firewalld），需要**放行 80 (HTTP) 和 443 (HTTPS) 端口**，否则无法从外网访问。

#### ⚙️ 第二步：核心配置详解

Nginx 的配置非常模块化，你只需要关注几个核心文件：

- 主配置文件

   ：/etc/nginx/nginx.conf

   ，包含全局和 http

    块设置。
- 站点配置目录

   ：
   - sites-available/

      ：存放所有站点的配置“草稿”。
   - sites-enabled/

      ：存放要“启用”的站点配置（通过软链接形式）。
   - 最佳实践

      ：在 sites-available

       里为每个项目创建独立的配置文件，确认无误后，再创建软链接到 sites-enabled

       来“激活”它。

一个典型的站点配置文件 `sites-available/my-project` 结构如下：

```nginx
server {
    # 1. 监听端口和域名
    listen 80;
    server_name example.com www.example.com; # 替换为你的域名

    # 2. 设置网站根目录和首页
    root /var/www/my-project/dist; # 指向你的前端项目构建产物（如 Vue/React 的 dist 目录）
    index index.html;

    # 3. 处理前端路由（非常重要！）
    location / {
        try_files $uri $uri/ /index.html;
        # 这行配置让 Nginx 在找不到文件（如 /about 路径）时，返回 index.html，
        # 从而让 Vue/React 这类单页应用（SPA）的前端路由可以正常工作。
    }

    # 4. 代理后端 API 请求
    location /api/ {
        proxy_pass http://127.0.0.1:8080; # 假设后端服务运行在本地的 8080 端口
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # 这些 proxy_set_header 用于将客户端的原始信息（如真实 IP）传递给后端的应用。
    }
}
```

> 配置写好后，执行 `sudo ln -s /etc/nginx/sites-available/my-project /etc/nginx/sites-enabled/` 启用站点，然后用 `sudo nginx -t` 测试语法，最后 `sudo systemctl reload nginx` 使其生效。

#### 🔒 第三步：项目 HTTPS 配置实战

要让网站支持 HTTPS，你需要经过域名解析、证书申请和 Nginx 配置三步。核心思路是：**将所有 HTTP 流量重定向到 HTTPS**，然后在 HTTPS 的 `server` 块中配置证书并复用上面的基础规则。

##### 1. 准备工作

- 域名解析

   ：确保你的域名（如 api.yourdomain.com

   ）已解析到服务器的公网 IP。
- 端口放行

   ：确认云服务商安全组和服务器防火墙已放行 443 端口。
- 申请证书

   ：强烈推荐使用 Let’s Encrypt

    的免费证书，用 certbot

    工具可以自动完成申请和配置，非常方便。你也可以从云厂商（阿里云/腾讯云）处申请免费证书。申请后你会得到两个文件：证书文件（.crt

   /.pem

   ）和私钥文件（.key

   ）。

##### 2. 最终配置：HTTP 跳转 + HTTPS 服务

将你之前在 `sites-available/my-project` 里的配置，替换为下面的完整版：

```nginx
# 第一个 server 块：监听 80 端口的 HTTP 服务
server {
    listen 80;
    server_name example.com www.example.com;  # 【替换为你的域名】

    # 核心任务：将所有 HTTP 请求，通过 301 永久重定向，转发到对应的 HTTPS 地址
    return 301 https://$host$request_uri;
}

# 第二个 server 块：监听 443 端口的 HTTPS 服务
server {
    listen 443 ssl;
    server_name example.com www.example.com;  # 【替换为你的域名】

    # --- SSL 证书配置【替换为你的证书和密钥文件的实际路径】---
    ssl_certificate     /etc/nginx/ssl/example.com.pem;   # 你的证书文件路径
    ssl_certificate_key /etc/nginx/ssl/example.com.key;   # 你的私钥文件路径

    # --- (可选但推荐) 增强 SSL 安全性 ---
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # --- 复用之前 HTTP 配置中的核心业务逻辑 ---
    root /var/www/my-project/dist;          # 【替换为你的前端项目路径】
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080;   # 【替换为你的后端服务地址】
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme; # 向后端传递原始请求协议
    }
}
```

配置完成后，再次执行 `sudo nginx -t` 和 `sudo systemctl reload nginx`。现在，访问 `http://你的域名` 应该会自动跳转到 `https://你的域名`。

#### 💡 常见问题与排查

- 浏览器地址栏显示“不安全”

   ：通常是证书问题。检查证书文件路径是否正确、证书是否过期、域名是否匹配。切勿直接用 IP 访问 HTTPS

   ，证书是为域名签发的。
- 配置修改后不生效

   ：执行 sudo nginx -t

    检查语法。如果报错，根据提示修正。成功后务必执行 sudo systemctl reload nginx

   。
- HTTPS 页面加载后，部分资源（如图片、CSS）无法显示

   ：浏览器的开发者工具（F12）控制台很可能报 “Mixed Content”

    错误。这意味着你的网页是 HTTPS，但网页里引用的某些资源（如图片、JS、CSS）还是 HTTP 地址。解决方法是将所有资源引用改为相对路径或完整的 HTTPS 地址。
- 前端刷新页面或直接访问子路径（如 /about）时 404

   ：需要检查 location /

    块中是否正确配置了 try_files $uri $uri/ /index.html;

   ，这是 SPA 应用的关键配置。

整个配置过程就像搭积木，思路清晰最重要。等你熟悉这套流程后，还可以探索负载均衡、缓存等更多高级玩法。

证书申请（无论是用 `certbot` 自动申请还是从云厂商控制台下载）通常是配置 HTTPS 时最让人紧张的环节。你是打算用 Let’s Encrypt 的免费证书，还是用云服务商提供的证书？告诉我你的选择，我可以针对性地补充具体的申请步骤。
