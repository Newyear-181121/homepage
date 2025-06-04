import { createContext, useState, useMemo } from "react";

export const TabContext = createContext();

/**
 * TabProvider 组件是一个上下文提供者，用于管理当前活跃的标签页并为消费者提供切换标签页的功能。
 * 它接收初始标签页作为参数，并在组件树中传递标签页切换的能力。
 * 
 * @param {Object} props - 组件接受的属性对象。
 * @param {string} props.initialTab - 初始活跃的标签页标识符。如果提供，该值将用于设置初始活跃标签页。
 * @param {React.ReactNode} props.children - 子组件节点，通常为需要访问标签页状态和切换功能的组件。
 * @returns {React.Component} 返回一个 TabContext.Provider 组件，为子组件提供标签页状态和切换功能。
 */
export function TabProvider({ initialTab, children }) {
  // 初始化状态，用于存储当前活跃的标签页标识符。默认值为 false，表示没有初始活跃标签页。
  const [activeTab, setActiveTab] = useState(false);

  // 如果提供了 initialTab 属性，将其设置为当前活跃的标签页。
  if (initialTab) {
    setActiveTab(initialTab);
  }

  // 使用 useMemo 钩子计算要传递给 TabContext 的值，包括当前活跃的标签页标识符和切换标签页的函数。
  // 这样可以确保只有在 activeTab 变化时，value 才会被重新计算，提高性能。
  const value = useMemo(() => ({ activeTab, setActiveTab }), [activeTab]);

  // 返回 TabContext.Provider 组件，将 value 作为上下文值传递给子组件。
  // 这样子组件就可以访问到当前活跃的标签页和切换标签页的功能。
  return <TabContext.Provider value={value}>{children}</TabContext.Provider>;
}
