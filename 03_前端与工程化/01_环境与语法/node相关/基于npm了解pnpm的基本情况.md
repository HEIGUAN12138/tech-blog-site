# 基于npm了解pnpm的基本情况

> 来源：https://blog.csdn.net/safsdfooo/article/details/165725258  
> 发布：2026-09-17 10:53:14  
> 标签：前端  
> 阅读：204

我们参考这个npm来了解这个pnpm

npm本质上，是一个包管理和打包工具

我们总结一下对npm实际全流程的操作和认识

首先要下再nodejs这个软件

这个其实可以在一定程度理解成maven

在npm配置这一层，配置镜像源

在npm使用这一层

install

run

还有就是打包成dist

基于此，对pnpm有同等范式的理解：

---

### 第 1 步：下载 Node.js 软件

和 npm 完全一样。pnpm 的运行前提也是系统已安装 Node.js（至少 v18.12）。你可以把 Node.js 继续理解为 Java 场景中的 JDK——它提供了运行时环境和底层能力，npm 和 pnpm 都是构建在它之上的包管理工具。

**pnpm 的特殊之处**：Node.js v16.13 起内置了 Corepack，它专门用于管理包管理器版本。启用方式：

```bash
corepack enable pnpm
```

这会在系统上自动安装 pnpm，并允许你在项目 `package.json` 中通过 `packageManager` 字段锁定 pnpm 版本，确保团队所有人使用完全相同的包管理器版本。

当然，也可以用传统方式安装：

```bash
npm install -g pnpm
```

### 第 2 步：配置镜像源

**和 npm 完全共用 `.npmrc` 配置文件**。pnpm 读取 registry 配置的方式与 npm 一致，配置格式完全相同。

如果你之前已经用 npm 配置过淘宝镜像，pnpm 会自动继承：

```bash
# npm 配置过的镜像，pnpm 直接生效
pnpm config get registry
# 输出：https://registry.npmmirror.com
```

如果没有配置过，也可以单独为 pnpm 设置：

```bash
pnpm config set registry https://registry.npmmirror.com
```

在项目根目录的 `.npmrc` 文件中直接写 `registry=https://registry.npmmirror.com` 同样有效，pnpm 和 npm 都会读取这个文件。

### 第 3 步：install —— 依赖安装

这是**两者差异最大的环节**。

**npm 的做法**：从 v3 开始使用“平铺的依赖结构”，所有依赖都被“提升”到 `node_modules` 根目录下，导致目录混乱，且可能产生“幻影依赖”（即代码中可以引用未在 `package.json` 中声明的包）。

**pnpm 的做法**：使用**硬链接 + 符号链接**的双层机制：

- 全局内容寻址存储

   ：所有包的实际文件在磁盘上只存一份，位于全局 store 中。
- 硬链接

   ：项目 node_modules/.pnpm

    目录下的包文件，硬链接到全局 store，文件内容不重复占用磁盘空间。
- 符号链接

   ：项目 node_modules

    根目录下的包，是指向 .pnpm

    目录中对应位置的符号链接，形成嵌套的依赖结构。

这种结构带来的核心收益：

| 维度 | npm | pnpm |
|---|---|---|
| 磁盘空间 | 每个项目独立存储 | 跨项目共享，大幅节省 |
| 依赖隔离 | 平铺，存在幻影依赖 | 严格隔离，只能用声明的包 |
| 安装速度 | 较慢 | 显著更快 |

pnpm 的严格性体现在：**不允许安装 `package.json` 中没有包含的包**，从根源上杜绝了幻影依赖问题。

安装命令的对应关系：

```bash
npm install              →  pnpm install
npm install <pkg>        →  pnpm add <pkg>
npm install -D <pkg>     →  pnpm add -D <pkg>
```

### 第 4 步：run —— 运行脚本

**几乎完全一致**，但 pnpm 提供了更简洁的写法。

```bash
npm run build            →  pnpm build
npm run dev              →  pnpm dev
npm run test             →  pnpm test
```

pnpm 会先查找 `package.json` 中同名脚本并执行，因此 **`pnpm run lint` 和 `pnpm lint` 完全等价**。如果不存在该脚本，pnpm 会将其作为 shell 命令执行，类似 `npx` 的效果。

对于执行临时包（无需安装）：

```bash
npx <pkg>                →  pnpm dlx <pkg>
```

### 第 5 步：打包成 dist

**这一层与包管理器无关**。`dist` 目录是由项目自身的构建工具（Vite、Webpack、Rollup 等）生成的，pnpm 和 npm 在这方面的角色完全相同——都只是负责在构建前把依赖装好。

但有一个需要注意的点：**不要混用 npm 和 pnpm 安装依赖后再用另一方运行构建**。由于两者生成的 `node_modules` 结构完全不同（npm 是平铺，pnpm 是 `.pnpm` 嵌套 + 符号链接），混用会导致 Node.js 的模块解析失败。选定 pnpm 后，从安装到构建应全程使用 pnpm。

### 总体对照总结

| npm 范式环节 | pnpm 对应 | 核心差异 |
|---|---|---|
| 安装 Node.js | 相同，额外推荐 Corepack 管理 pnpm 版本 | Corepack 可锁定版本 |
| 配置镜像源 | 共用 `.npmrc`，配置格式完全一致 | 无差异 |
| install | `pnpm install` / `pnpm add` | 硬链接 + 符号链接，磁盘节省、严格隔离 |
| run | `pnpm` |  |
