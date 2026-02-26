import { useRef, useEffect } from "react";
import classNames from "classnames";
import { Disclosure, Transition } from "@headlessui/react";
import { MdKeyboardArrowDown } from "react-icons/md";

import ErrorBoundary from "components/errorboundry";
import List from "components/bookmarks/list";
import ResolvedIcon from "components/resolvedicon";


/**
 * 书签分组组件，用于显示和管理一组书签
 * 
 * @param {Object} props - 组件属性
 * @param {Object} props.bookmarks - 书签数据对象，包含name和bookmarks数组
 * @param {Object} [props.layout] - 布局配置对象，可设置initiallyCollapsed、style、header等
 * @param {boolean} [props.disableCollapse] - 是否禁用折叠功能
 * @param {boolean} [props.groupsInitiallyCollapsed] - 组是否初始折叠状态
 * @returns {JSX.Element} 返回书签分组组件的JSX元素
 */
export default function BookmarksGroup({ bookmarks, layout, disableCollapse, groupsInitiallyCollapsed }) {
// 创建一个React ref，用于直接访问书签组面板的DOM元素
  const panel = useRef();


  /*
  这段代码使用了 React 的 `useEffect` Hook 来监听布局配置或分组初始折叠状态的变化，并在变化时调整面板的高度。具体解释如下：

  ```javascript
  // 使用EffectHook，在布局或初始折叠状态改变时更新面板的高度
  useEffect(() => {
    // 根据布局设置或初始折叠状态，设置面板高度为0，即折叠状态
    if (layout?.initiallyCollapsed ?? groupsInitiallyCollapsed) panel.current.style.height = `0`;
  }, [layout, groupsInitiallyCollapsed]);
  ```

  **详细解释：**

  1. **`useEffect` Hook 的作用：**
    - `useEffect` 是 React 提供的一个 Hook，用于在组件渲染后执行副作用操作（如数据获取、订阅、手动修改 DOM 等）。
    - 在这个例子中，`useEffect` 用于在 `layout` 或 `groupsInitiallyCollapsed` 发生变化时，调整面板的高度。

  2. **依赖数组 `[layout, groupsInitiallyCollapsed]`：**
    - `useEffect` 的第二个参数是一个依赖数组，包含 `layout` 和 `groupsInitiallyCollapsed`。
    - 当 `layout` 或 `groupsInitiallyCollapsed` 发生变化时，`useEffect` 中的回调函数会重新执行。

  3. **回调函数的内容：**
    - `if (layout?.initiallyCollapsed ?? groupsInitiallyCollapsed) panel.current.style.height = `0`;`
      - **`layout?.initiallyCollapsed ?? groupsInitiallyCollapsed`：**
        - `layout?.initiallyCollapsed` 使用了可选链操作符 `?.`，如果 `layout` 存在且具有 `initiallyCollapsed` 属性，则使用该属性的值；否则，使用 `groupsInitiallyCollapsed` 的值。
        - `??` 是空值合并操作符，如果左侧的表达式为 `null` 或 `undefined`，则使用右侧的值。在这里，它进一步确保当 `layout?.initiallyCollapsed` 为 `null` 或 `undefined` 时，使用 `groupsInitiallyCollapsed`。
      - **`panel.current.style.height = `0`;`：**
        - 如果上述条件为 `true`（即布局设置为初始折叠或 `groupsInitiallyCollapsed` 为 `true`），则将面板的当前 DOM 元素的高度设置为 `0`，即实现折叠状态。

  **总结：**
  这段代码的作用是根据组件的布局配置或分组初始折叠状态，在状态变化时自动将面板的高度设置为 `0`，从而实现面板的折叠效果。这通常用于需要根据用户设置或应用状态动态调整界面布局的场景。
  */
  // 使用EffectHook，在布局或初始折叠状态改变时更新面板的高度
  useEffect(() => {
    // 根据布局设置或初始折叠状态，设置面板高度为0，即折叠状态
    if (layout?.initiallyCollapsed ?? groupsInitiallyCollapsed) panel.current.style.height = `0`;
  }, [layout, groupsInitiallyCollapsed]);

  // 渲染书签组组件
  return (
    <div
      key={bookmarks.name}
      className={classNames(
        "bookmark-group",
        // 根据布局设置，动态决定书签组的基础样式
        layout?.style === "row" ? "basis-full" : "basis-full md:basis-1/4 lg:basis-1/5 xl:basis-1/6",
        layout?.header === false ? "flex-1 px-1 -my-1" : "flex-1 p-1",
      )}
    >
      <Disclosure defaultOpen={!(layout?.initiallyCollapsed ?? groupsInitiallyCollapsed) ?? true}>
        {({ open }) => (
          <>
            {layout?.header !== false && (
              <Disclosure.Button disabled={disableCollapse} className="flex w-full select-none items-center group">
                {layout?.icon && (
                  <div className="flex-shrink-0 mr-2 w-7 h-7 bookmark-group-icon">
                    <ResolvedIcon icon={layout.icon} />
                  </div>
                )}
                <h2 className="text-theme-800 dark:text-theme-300 text-xl font-medium bookmark-group-name">
                  {bookmarks.name}
                </h2>
                <MdKeyboardArrowDown
                  className={classNames(
                    disableCollapse ? "hidden" : "",
                    "transition-all opacity-0 group-hover:opacity-100 ml-auto text-theme-800 dark:text-theme-300 text-xl",
                    open ? "" : "rotate-180",
                  )}
                />
              </Disclosure.Button>
            )}
            <Transition
              // 保证过渡效果正常显示，不被display:none取消
              className="!block"
              unmount={false}
              beforeLeave={() => {
                panel.current.style.height = `${panel.current.scrollHeight}px`;
                setTimeout(() => {
                  panel.current.style.height = `0`;
                }, 1);
              }}
              beforeEnter={() => {
                panel.current.style.height = `0px`;
                setTimeout(() => {
                  panel.current.style.height = `${panel.current.scrollHeight}px`;
                }, 1);
              }}
            >
              <Disclosure.Panel className="transition-all overflow-hidden duration-300 ease-out" ref={panel} static>
                <ErrorBoundary>
                  <List bookmarks={bookmarks.bookmarks} layout={layout} />
                </ErrorBoundary>
              </Disclosure.Panel>
            </Transition>
          </>
        )}
      </Disclosure>
    </div>
  );
}
