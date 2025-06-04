import { useContext } from "react";
import { MdDarkMode, MdLightMode, MdToggleOff, MdToggleOn } from "react-icons/md";

import { ThemeContext } from "utils/contexts/theme";

/**
 * 主题切换组件
 * 该组件使用了上下文来管理当前的主题状态，并提供了切换主题的功能
 * 使用了Material Design的图标来表示轻、暗模式以及切换的状态
 * 
 * @return {JSX.Element} 根据当前主题返回相应的切换按钮，如果无法确定主题则不返回任何内容
 */
export default function ThemeToggle() {
  // 从上下文中获取当前的主题状态以及改变主题的函数
  const { theme, setTheme } = useContext(ThemeContext);

  // 如果主题未定义，则不渲染任何内容
  if (!theme) {
    return null;
  }

  // 渲染主题切换组件
  return (
    <div id="theme" className="rounded-full flex self-end">
      {/* 显示轻模式图标 */}
      <MdLightMode className="text-theme-800 dark:text-theme-200 w-5 h-5 m-1.5" />
      {/* 根据当前主题显示不同的切换按钮 */}
      {theme === "dark" ? (
        // 如果是暗黑主题，显示开启状态的切换按钮
        <MdToggleOn
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="text-theme-800 dark:text-theme-200 w-8 h-8 cursor-pointer"
        />
      ) : (
        // 如果是轻量主题，显示关闭状态的切换按钮
        <MdToggleOff
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="text-theme-800 dark:text-theme-200 w-8 h-8 cursor-pointer"
        />
      )}
      {/* 显示暗黑模式图标 */}
      <MdDarkMode className="text-theme-800 dark:text-theme-200 w-5 h-5 m-1.5" />
    </div>
  );
}
