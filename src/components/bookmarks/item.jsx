import { useContext } from "react";
import classNames from "classnames";

import { SettingsContext } from "utils/contexts/settings";
import ResolvedIcon from "components/resolvedicon";

/**
 * Item 组件渲染书签项。
 * 
 * @param {Object} bookmark - 书签对象，包含书签的各种信息。
 * @returns 返回一个书签列表项的 JSX 元素。
 */
export default function Item({ bookmark }) {
  // 使用 bookmark 的 description 或者根据 href 解析的主机名作为描述。
  const description = bookmark.description ?? new URL(bookmark.href).hostname;
  // 从 SettingsContext 中获取设置对象。
  const { settings } = useContext(SettingsContext);

  return (
    // 创建一个书签列表项，包含书签的链接和描述。
    <li key={bookmark.name} id={bookmark.id} className="bookmark" data-name={bookmark.name}>
      <a
        href={bookmark.href}
        title={bookmark.name}
        target={bookmark.target ?? settings.target ?? "_blank"}
        className={classNames(
          // 根据设置决定是否应用模糊效果和对应的模糊程度。
          settings.cardBlur !== undefined && `backdrop-blur${settings.cardBlur.length ? "-" : ""}${settings.cardBlur}`,
          "block w-full text-left cursor-pointer transition-all h-15 mb-3 rounded-md font-medium text-theme-700 dark:text-theme-200 dark:hover:text-theme-300 shadow-md shadow-theme-900/10 dark:shadow-theme-900/20 bg-theme-100/20 hover:bg-theme-300/20 dark:bg-white/5 dark:hover:bg-white/10",
        )}
      >
        <div className="flex">
          <div className="flex-shrink-0 flex items-center justify-center w-11 bg-theme-500/10 dark:bg-theme-900/50 text-theme-700 hover:text-theme-700 dark:text-theme-200 text-sm font-medium rounded-l-md bookmark-icon">
            {bookmark.icon && (
              // 如果书签有图标，则显示图标。
              <div className="flex-shrink-0 w-5 h-5">
                <ResolvedIcon icon={bookmark.icon} alt={bookmark.abbr} />
              </div>
            )}
            {/* 如果书签没有图标，则显示缩写 */}
            {!bookmark.icon && bookmark.abbr}
          </div>
          <div className="flex-1 flex items-center justify-between rounded-r-md bookmark-text">
            <div className="flex-1 grow pl-3 py-2 text-xs bookmark-name">{bookmark.name}</div>
            <div className="px-2 py-2 truncate text-theme-500 dark:text-theme-300 text-xs bookmark-description">
              {description}
            </div>
          </div>
        </div>
      </a>
    </li>
  );
}
