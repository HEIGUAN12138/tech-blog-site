

# Vue3 组合式 API 核心语法体系总结（超全整理）

> 本文基于黑马程序员 Vue3 课程（Day01）内容整理，带你从零梳理 Vue3 的语法体系、核心 API 以及实战最佳实践。内容全面，可直接复制使用。

## 一、 为什么选择 Vue3？

Vue3 现已成为官方默认版本，且在招聘市场上需求旺盛（如高级开发工程师 20-24K·14薪）。

**Vue3 的核心优势：**
1. **更容易维护**：组合式 API（Composition API），更好的 TypeScript 支持。
2. **更快的速度**：重写 diff 算法，模板编译优化，更高效的组件初始化。
3. **更小的体积**：良好的 TreeShaking，支持按需引入。
4. **更优的数据响应式**：基于 Proxy 实现。

**开发体验对比（组合式 API vs 选项式 API）：**
*   选项式 API（Vue2）：逻辑分散（data, methods, computed 各管各的）。
*   组合式 API（Vue3）：逻辑集中，代码量更少，更易于维护和复用。

---

## 二、 环境搭建与项目创建

### 1. 认识 create-vue
`create-vue` 是 Vue 官方新的脚手架工具，底层基于 `Vite`（下一代前端工具链），启动极速。

### 2. 创建项目
*   **前提**：已安装 16.0 或更高版本的 Node.js。
*   **命令**：
    ```bash
    npm init vue@latest
    ```
*   **交互式配置（建议选择）**：
    *   Add ESLint for code quality? -> **Yes**
    *   Add Prettier for code formatting? -> **Yes**
    *   (其他根据项目需求选择，如 TypeScript、Pinia、Router 等)

*   **启动项目**：
    ```bash
    cd vue3-project
    npm install
    npm run dev
    ```

### 3. 项目目录与关键文件
*   `vite.config.js`：基于 Vite 的配置文件。
*   `package.json`：核心依赖变更为 Vue3.x 和 Vite。
*   `main.js`：入口文件，使用 `createApp` 创建应用实例。
*   `App.vue`：根组件（SFC 单文件组件）。

**Vue3 单文件组件的变化：**
1. `script` 和 `template` 的顺序可以调整（不再强求 template 在顶部）。
2. `template` 不再要求唯一根元素（支持多根节点）。
3. `script` 添加 `setup` 标识支持组合式 API。
4. `index.html`：提供 `id="app"` 的挂载点。

---

## 三、 组合式 API 核心语法

### 1. setup 选项
`setup` 是组合式 API 的入口。

*   **执行时机**：在 `beforeCreate` 钩子之前自动执行。
*   **特点**：定义数据 + 函数，然后以对象方式 `return`。
*   **注意**：`setup` 中的 `this` 指向 `undefined`（不再指向组件实例）。

**语法糖 `<script setup>`：**
更简单的使用组合式 API，无需手动 `return`，顶层变量和函数自动暴露给模板。
```html
<script setup>
  // 数据
  const message = 'this is message'
  // 函数
  const logMessage = () => {
    console.log(message)
  }
</script>

<template>
  {{ message }}
  <button @click="logMessage">log message</button>
</template>
```

### 2. 响应式数据：reactive 与 ref
*   **`reactive()`**：接受**对象类型**数据的参数传入并返回一个响应式对象。
*   **`ref()`**：接收**简单类型或对象类型**的数据，返回一个响应式对象（通过 `.value` 访问/修改）。

**对比与最佳实践：**
1. `reactive` 不能处理简单类型数据；`ref` 参数类型支持更好，但必须通过 `.value` 访问。
2. `ref` 内部实现依赖于 `reactive`。
3. **推荐使用 `ref`**，更加灵活（小兔鲜项目主用 `ref`）。

```javascript
import { ref, reactive } from 'vue'

// reactive 用法
const state = reactive({ count: 0 })

// ref 用法
const count = ref(0)
console.log(count.value) // 访问
count.value++ // 修改
```

### 3. 计算属性：computed
*   **作用**：基于响应式数据做计算，并缓存计算结果。
*   **核心步骤**：导入 `computed`，执行函数，在回调参数中 `return` 计算值。
*   **最佳实践**：
    1. 计算属性中不应该有“副作用”（如异步请求、修改 DOM）。
    2. 避免直接修改计算属性的值（默认只读）。

```javascript
import { computed } from 'vue'
// 筛选出大于2的项
const computedState = computed(() => {
  return list.value.filter(item => item > 2)
})
```

### 4. 侦听器：watch
*   **作用**：侦听一个或多个数据的变化，变化时执行回调。
*   **额外参数**：`immediate`（立即执行）、`deep`（深度侦听）。

**基础用法：**
```javascript
import { ref, watch } from 'vue'
const count = ref(0)

// 侦听单个数据
watch(count, (newValue, oldValue) => {
  console.log(`count变化了，老值${oldValue}，新值${newValue}`)
})

// 侦听多个数据
watch([count, name], ([newCount, newName], [oldCount, oldName]) => {
  // ...
}, { immediate: true }) // 立即执行
```

**深层侦听与精确侦听：**
```javascript
const state = ref({ count: 0 })
// 默认浅层侦听，修改嵌套属性不会触发。需开启 deep
watch(state, () => console.log('变化了'), { deep: true })

// 精确侦听对象的某个属性（不开启 deep）
watch(() => info.value.age, () => console.log('age变化了'))
```

### 5. 生命周期函数
在组合式 API 中，生命周期函数需要导入，并以 `on` 开头。

| 选项式 API | 组合式 API |
| :--- | :--- |
| beforeCreate / created | **setup** |
| beforeMount | onBeforeMount |
| mounted | onMounted |
| beforeUpdate | onBeforeUpdate |
| updated | onUpdated |
| beforeUnmount | onBeforeUnmount |
| unmounted | onUnmounted |

*   **注意**：组合式 API 中没有 `onCreated`，直接写到 `setup` 中即可。
*   生命周期函数可以执行多次，多次执行时传入的回调会在时机成熟时依次执行。

---

## 四、 组件通信

### 1. 父传子：defineProps
*   父组件中给子组件绑定属性。
*   子组件内部通过 `defineProps` 接收。

```html
<!-- 子组件 -->
<script setup>
  const props = defineProps({
    message: String
  })
</script>
<template>
  {{ message }}
</template>
```

### 2. 子传父：defineEmits
*   父组件中给子组件标签通过 `@` 绑定事件。
*   子组件内部通过 `defineEmits` 生成 `emit` 方法触发事件。

```html
<!-- 子组件 -->
<script setup>
  const emit = defineEmits(['get-message'])
  const sendMsg = () => {
    emit('get-message', 'this is son msg')
  }
</script>
<template>
  <button @click="sendMsg">sendMsg</button>
</template>
```

### 3. 模板引用：ref 与 defineExpose
*   **获取 DOM 或组件实例**：调用 `ref` 函数生成 ref 对象，通过 `ref` 标识绑定到标签。
*   **获取时机**：组件挂载完毕（`onMounted`）后。
*   **`defineExpose`**：`<script setup>` 语法下组件内部属性和方法默认不开放给父组件，需通过此编译宏显式暴露。

```javascript
// 子组件
const testMessage = ref('this is test msg')
defineExpose({ testMessage })
```

### 4. 跨层通信：provide 与 inject
*   **作用**：顶层组件向任意的底层组件传递数据和方法。
*   **传递普通数据**：`provide('key', 数据)` -> 底层 `inject('key')`。
*   **保持响应式**：`provide('key', ref对象)`。
*   **传递方法**：顶层提供修改数据的方法，底层调用该方法来修改顶层组件的数据。

```javascript
// 顶层组件
const count = ref(0)
const setCount = () => { count.value++ }
provide('setCount-key', setCount)

// 底层组件
const setCount = inject('setCount-key')
```

---

## 五、 总结与最佳实践

1. **数据响应式**：优先使用 `ref`，记得通过 `.value` 访问。
2. **计算属性**：保持纯净，不要产生副作用（如异步、DOM 操作），不要直接修改。
3. **侦听器**：`watch` 默认浅层侦听，复杂对象需开启 `deep` 或使用函数返回具体属性。
4. **组件通信**：
   *   父子：`defineProps` / `defineEmits`。
   *   模板引用：`ref` + `defineExpose`。
   *   跨层：`provide` / `inject`（传递响应式数据用 `ref`，传递方法让底层修改顶层数据）。
5. **生命周期**：`setup` 替代了 `beforeCreate` 和 `created`，其余钩子加 `on` 前缀。