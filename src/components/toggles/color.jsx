import { useContext, Fragment } from "react";
import { IoColorPalette } from "react-icons/io5";
import { Popover, Transition } from "@headlessui/react";
import classNames from "classnames";

import { ColorContext } from "utils/contexts/color";

const colors = [
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
  "red",
  "white",
];

/**
 * 颜色切换组件
 * 
 * 提供一个颜色选择器弹窗，允许用户从预设颜色列表中选择主题颜色
 * 
 * @component
 * @returns {JSX.Element|null} 返回颜色选择器UI，如果当前无激活颜色则返回null
 * 
 * @example
 * <ColorToggle />
 * 
 * @context
 * 使用ColorContext获取当前颜色和设置颜色的方法
 * 
 * @props
 * 无显式props，通过Context获取状态
 */
export default function ColorToggle() {
  const { color: active, setColor } = useContext(ColorContext);

  if (!active) {
    return null;
  }

  return (
    <div id="color" className="w-full self-center">
      <Popover className="relative flex items-center">
        <Popover.Button className="outline-none">
          <IoColorPalette
            className="h-5 w-5 text-theme-800 dark:text-theme-200 transition duration-150 ease-in-out"
            aria-hidden="true"
          />
          <span className="sr-only">Change color</span>
        </Popover.Button>
        <Transition
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
          <Popover.Panel className="absolute -top-[75px] left-0">
            <div className="rounded-md shadow-lg ring-1 ring-black ring-opacity-5 w-[85vw] sm:w-full">
              <div className="relative grid gap-2 p-2 grid-cols-11 bg-white/50 dark:bg-white/10 shadow-black/10 dark:shadow-black/20 rounded-md shadow-md">
                {colors.map((color) => (
                  <button type="button" onClick={() => setColor(color)} key={color}>
                    <div
                      title={color}
                      className={classNames(
                        active === color ? "border-2" : "border-0",
                        `rounded-md w-5 h-5 border-black/50 dark:border-white/50 theme-${color} bg-theme-400`,
                      )}
                    />
                    <span className="sr-only">{color}</span>
                  </button>
                ))}
              </div>
            </div>
          </Popover.Panel>
        </Transition>
      </Popover>
    </div>
  );
}

/**
 * 这段代码是一个 React 组件，名为 `ColorToggle`，用于提供一个颜色切换界面。下面是代码段的详细解释：

---

### 1. **导入依赖**
代码中使用了以下功能：
- `useContext`：从上下文中获取当前活动的颜色 (`active`) 和设置颜色的函数 (`setColor`)。
- `Popover`, `Popover.Button`, `Popover.Panel`, `Transition`, `Fragment`：这些是 UI 库（可能是 [Headless UI](https://headlessui.com/)）提供的组件，用于创建弹出框和过渡动画。
- `IoColorPalette`：一个图标组件（可能来自 [React Icons](https://react-icons.github.io/react-icons/)），表示颜色调色板。
- `classNames`：一个工具函数，用于动态生成 CSS 类名。
- `colors`：一个数组，包含可用的颜色选项（代码中没有显示其定义，但可以推测它是一个颜色列表）。

---

### 2. **组件逻辑**
- **获取上下文数据**：
  ```javascript
  const { color: active, setColor } = useContext(ColorContext);
  ```
  从 `ColorContext` 中获取当前活动的颜色 (`active`) 和设置颜色的函数 (`setColor`)。

- **条件渲染**：
  ```javascript
  if (!active) {
    return null;
  }
  ```
  如果当前没有活动的颜色 (`active` 为 `null` 或 `undefined`)，则组件不渲染任何内容。

---

### 3. **UI 结构**
- **外层容器**：
  ```javascript
  <div id="color" className="w-full self-center">
  ```
  一个居中对齐的容器，宽度占满父元素。

- **弹出框组件**：
  ```javascript
  <Popover className="relative flex items-center">
  ```
  使用 `Popover` 组件创建一个弹出框，用于显示颜色选项。

  - **弹出框按钮**：
    ```javascript
    <Popover.Button className="outline-none">
      <IoColorPalette ... />
      <span className="sr-only">Change color</span>
    </Popover.Button>
    ```
    按钮显示一个颜色调色板图标 (`IoColorPalette`)，并包含一个屏幕阅读器专用的文本（`Change color`）。

  - **弹出框内容**：
    ```javascript
    <Popover.Panel className="absolute -top-[75px] left-0">
    ```
    弹出框的内容部分，显示颜色选项。

    - **颜色网格**：
      ```javascript
      <div className="relative grid gap-2 p-2 grid-cols-11 bg-white/50 dark:bg-white/10 shadow-black/10 dark:shadow-black/20 rounded-md shadow-md">
      ```
      一个网格布局，用于显示颜色选项。它支持深色模式（`dark:` 前缀的类名）。

      - **颜色按钮**：
        ```javascript
        {colors.map((color) => (
          <button type="button" onClick={() => setColor(color)} key={color}>
            <div
              title={color}
              className={classNames(
                active === color ? "border-2" : "border-0",
                `rounded-md w-5 h-5 border-black/50 dark:border-white/50 theme-${color} bg-theme-400`,
              )}
            />
            <span className="sr-only">{color}</span>
          </button>
        ))}
        ```
        遍历 `colors` 数组，为每个颜色生成一个按钮：
        - 按钮的 `onClick` 事件调用 `setColor(color)`，设置当前颜色。
        - 按钮的样式根据当前活动颜色 (`active`) 动态调整：
          - 如果当前颜色是活动的，添加 `border-2` 类名。
          - 使用 `theme-${color}` 和 `bg-theme-400` 类名来应用颜色主题。
        - 每个按钮包含一个屏幕阅读器专用的文本（`{color}`）。

---

### 4. **动画和过渡**
```javascript
<Transition
  as={Fragment}
  enter="transition ease-out duration-200"
  enterFrom="opacity-0 translate-y-1"
  enterTo="opacity-100 translate-y-0"
  leave="transition ease-in duration-150"
  leaveFrom="opacity-100 translate-y-0"
  leaveTo="opacity-0 translate-y-1"
>
```
使用 `Transition` 组件为弹出框的显示和隐藏添加动画效果。

---

### 5. **总结**
- 这是一个颜色切换组件，允许用户从预定义的颜色列表中选择一个颜色。
- 它使用弹出框（`Popover`）来显示颜色选项，并通过 `setColor` 函数更新当前活动的颜色。
- 支持深色模式，并为每个颜色按钮动态应用样式。
- 使用动画和过渡效果提升用户体验。

如果你有更具体的问题或需要进一步的解释，请告诉我！
 * 
 */