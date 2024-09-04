import { useContext } from "react";
import classNames from "classnames";

import { TabContext } from "utils/contexts/tab";

/**
 * 将给定的标签名转换为slug格式。
 * 
 * slug是一个用于URL中的字符串，它将复杂的文本转换为简单的、可读的、URL友好的格式。
 * 本函数的目的是将标签名标准化，使其适合在URL中使用，同时保持一定的可读性。
 * 
 * @param {string} tabName - 要转换的标签名。
 * @return {string} 返回转换后的slug字符串。
 */
function slugify(tabName) {
  // 使用正则表达式替换所有空白字符为连字符，并将字符串转换为小写。
  // 这样做是为了确保slug的格式一致性和可预测性。
  return tabName.toString().replace(/\s+/g, "-").toLowerCase();
}

export function slugifyAndEncode(tabName) {
  return tabName !== undefined ? encodeURIComponent(slugify(tabName)) : "";
}

export default function Tab({ tab }) {
  const { activeTab, setActiveTab } = useContext(TabContext);

  const matchesTab = decodeURIComponent(activeTab) === slugify(tab);

  return (
    <li
      key={tab}
      role="presentation"
      className={classNames("text-theme-700 dark:text-theme-200 relative h-10 w-full rounded-md flex")}
    >
      <button
        id={`${tab}-tab`}
        type="button"
        role="tab"
        aria-controls={`#${tab}`}
        aria-selected={matchesTab ? "true" : "false"}
        className={classNames(
          "w-full rounded-md m-1",
          matchesTab ? "bg-theme-300/20 dark:bg-white/10" : "hover:bg-theme-100/20 dark:hover:bg-white/5",
        )}
        onClick={() => {
          setActiveTab(slugifyAndEncode(tab));
          window.location.hash = `#${slugifyAndEncode(tab)}`;
        }}
      >
        {tab}
      </button>
    </li>
  );
}
