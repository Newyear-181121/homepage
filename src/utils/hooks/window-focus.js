import { useState, useEffect } from "react";

/**
 * 检查当前文档是否拥有焦点
 * @returns {boolean} 如果当前环境有document且文档获得焦点则返回true，否则返回false
 */
const hasFocus = () => typeof document !== "undefined" && document.hasFocus();

/**
 * 自定义 Hook，用于检测窗口是否处于聚焦状态
 * @returns {boolean} 返回当前窗口是否获得焦点
 */
const useWindowFocus = () => {
  const [focused, setFocused] = useState(hasFocus);

  useEffect(() => {
    setFocused(hasFocus());

    const onFocus = () => setFocused(true);
    const onBlur = () => setFocused(false);

    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return focused;
};

export default useWindowFocus;
