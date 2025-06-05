// 从 react-i18next 库中导入 useTranslation 钩子，用于实现国际化翻译功能
import { useTranslation } from "react-i18next";
// 从 react 库中导入多个钩子，useEffect 用于处理副作用，useState 用于管理组件状态，
// useRef 用于创建可变的 ref 对象，useCallback 用于缓存函数，useContext 用于获取上下文的值
import { useEffect, useState, useRef, useCallback, useContext } from "react";
// 导入 classNames 库，用于动态组合 CSS 类名
import classNames from "classnames";
// 导入 SWR 库的 useSWR 钩子，用于数据的请求和缓存
import useSWR from "swr";

// 导入 ResolvedIcon 组件，用于解析并显示图标
import ResolvedIcon from "./resolvedicon";
// 从 widgets/search/search 文件中导入 getStoredProvider 和 searchProviders 函数
import { getStoredProvider, searchProviders } from "./widgets/search/search";

// 从 utils/contexts/settings 文件中导入 SettingsContext 上下文
import { SettingsContext } from "utils/contexts/settings";

// 从 utils/logger 文件中导入 createLogger 函数，用于创建日志记录器
// 这个文件中不能直接调用这个log函数，使用的 fs模块不能再前端使用。
// import createLogger from "utils/logger";

/**
 * QuickLaunch 组件，用于实现快速搜索和启动功能
 * @param {Array} servicesAndBookmarks - 服务和书签的列表
 * @param {string} searchString - 当前的搜索字符串
 * @param {Function} setSearchString - 用于更新搜索字符串的函数
 * @param {boolean} isOpen - 表示快速启动框是否打开的布尔值
 * @param {Function} close - 用于关闭快速启动框的函数
 */
export default function QuickLaunch({ servicesAndBookmarks, searchString, setSearchString, isOpen, close }) {
  // 创建一个名为 "index" 的日志记录器
  // const logger = createLogger("QuickLaunch");
  // 记录调试信息，包含 QuickLaunch 组件的参数
  // logger.debug("QuickLaunch 参数是：{servicesAndBookmarks, searchString, isOpen, close}", servicesAndBookmarks, searchString, setSearchString);
  // 使用 useTranslation 钩子获取翻译函数 t
  const { t } = useTranslation();

  // 从 SettingsContext 上下文中获取 settings 对象
  const { settings } = useContext(SettingsContext);
  // 从 settings 对象中获取 quicklaunch 配置，如果不存在则使用默认值
  const { searchDescriptions = false, hideVisitURL = false } = settings?.quicklaunch ?? {};

  // 创建一个 ref 对象，用于引用搜索输入框元素
  const searchField = useRef();

  // 定义多个状态变量
  // results 用于存储搜索结果
  const [results, setResults] = useState([]);
  // currentItemIndex 用于存储当前选中的结果项的索引
  const [currentItemIndex, setCurrentItemIndex] = useState(null);
  // url 用于存储用户输入的可能的 URL
  const [url, setUrl] = useState(null);
  // searchSuggestions 用于存储搜索建议
  const [searchSuggestions, setSearchSuggestions] = useState([]);

  // 使用 useSWR 钩子请求 /api/widgets 接口的数据
  const { data: widgets } = useSWR("/api/widgets");
  // 从 widgets 数据中查找类型为 "search" 的小部件
  const searchWidget = Object.values(widgets).find((w) => w.type === "search");

  // 定义搜索提供者变量
  let searchProvider;

  // 根据不同的配置情况确定搜索提供者
  if (settings?.quicklaunch?.provider === "custom" && settings?.quicklaunch?.url?.length > 0) {
    // 如果 quicklaunch 配置的提供者为自定义，且 URL 存在，则使用 quicklaunch 配置作为搜索提供者
    searchProvider = settings.quicklaunch;
  } else if (settings?.quicklaunch?.provider && settings?.quicklaunch?.provider !== "custom") {
    // 如果 quicklaunch 配置的提供者不是自定义，则从 searchProviders 中获取对应的搜索提供者
    searchProvider = searchProviders[settings.quicklaunch.provider];
  } else if (searchWidget) {
    // 如果 quicklaunch 配置中没有搜索提供者，尝试从搜索小部件中获取
    if (Array.isArray(searchWidget.options?.provider)) {
      // 如果搜索提供者是一个列表，尝试从本地存储中获取，若没有则使用列表中的第一个
      searchProvider = getStoredProvider() ?? searchProviders[searchWidget.options.provider[0]];
    } else if (searchWidget.options?.provider === "custom") {
      // 如果搜索小部件的提供者为自定义，则使用小部件的配置作为搜索提供者
      searchProvider = searchWidget.options;
    } else {
      // 否则，从 searchProviders 中获取对应的搜索提供者
      searchProvider = searchProviders[searchWidget.options?.provider];
    }
  }

  // 如果存在搜索提供者，设置是否显示搜索建议的属性
  if (searchProvider) {
    searchProvider.showSearchSuggestions = !!(
      settings?.quicklaunch?.showSearchSuggestions ??
      searchWidget?.options?.showSearchSuggestions ??
      false
    );
  }

  /**
   * 打开当前选中的结果项
   * @param {boolean} newWindow - 是否在新窗口中打开
   */
  function openCurrentItem(newWindow) {
    // 获取当前选中的结果项
    const result = results[currentItemIndex];
    // 使用 window.open 方法打开结果项的链接
    window.open(
      result.href,
      newWindow ? "_blank" : result.target ?? searchProvider?.target ?? settings.target ?? "_blank",
      "noreferrer",
    );
  }

  /**
   * 关闭快速启动框并重置相关状态
   */
  const closeAndReset = useCallback(() => {
    // 调用 close 函数关闭快速启动框
    close(false);
    // 延迟 200 毫秒后重置搜索字符串、当前选中项索引和搜索建议
    setTimeout(() => {
      setSearchString("");
      setCurrentItemIndex(null);
      setSearchSuggestions([]);
    }, 200); 
  }, [close, setSearchString, setCurrentItemIndex, setSearchSuggestions]);

  /**
   * 处理搜索输入框内容变化的事件
   * @param {Event} event - 输入框内容变化的事件对象
   */
  function handleSearchChange(event) {
    // 获取输入框的原始值
    const rawSearchString = event.target.value;
    try {
      // 简单判断输入是否可能是一个 URL
      if (!/.+[.:].+/g.test(rawSearchString)) throw new Error(); 
      let urlString = rawSearchString;
      // 如果 URL 没有以 "http" 开头，则添加 "https://"
      if (urlString.toLowerCase().indexOf("http") !== 0) urlString = `https://${rawSearchString}`;
      // 使用 URL 构造函数进行基本的 URL 验证
      setUrl(new URL(urlString)); 
      // 更新搜索字符串
      setSearchString(rawSearchString);
      return;
    } catch (e) {
      // 如果验证失败，将 url 状态设置为 null
      setUrl(null);
    }
    // 将搜索字符串转换为小写并更新
    setSearchString(rawSearchString.toLowerCase());
  }

  /**
   * 处理搜索输入框按键按下的事件
   * @param {Event} event - 按键按下的事件对象
   */
  function handleSearchKeyDown(event) {
    // 如果快速启动框未打开，则不处理事件
    if (!isOpen) return;

    if (event.key === "Escape") {
      // 如果按下的是 ESC 键，调用 closeAndReset 函数关闭并重置
      closeAndReset();
      event.preventDefault();
    } else if (event.key === "Enter" && results.length) {
      // 如果按下的是 Enter 键且有搜索结果，调用 closeAndReset 函数关闭并重置，然后打开当前选中项
      closeAndReset();
      openCurrentItem(event.metaKey);
    } else if (event.key === "ArrowDown" && results[currentItemIndex + 1]) {
      // 如果按下的是向下箭头键且存在下一个结果项，更新当前选中项索引
      setCurrentItemIndex(currentItemIndex + 1);
      event.preventDefault();
    } else if (event.key === "ArrowUp" && currentItemIndex > 0) {
      // 如果按下的是向上箭头键且当前选中项索引大于 0，更新当前选中项索引
      setCurrentItemIndex(currentItemIndex - 1);
      event.preventDefault();
    }
  }

  /**
   * 处理结果项鼠标悬停的事件
   * @param {Event} event - 鼠标悬停的事件对象
   */
  function handleItemHover(event) {
    // 将鼠标悬停的结果项的索引转换为数字并更新当前选中项索引
    setCurrentItemIndex(parseInt(event.target?.dataset?.index, 10));
  }

  /**
   * 处理结果项点击的事件
   * @param {Event} event - 点击的事件对象
   */
  function handleItemClick(event) {
    // 调用 closeAndReset 函数关闭并重置，然后打开当前选中项
    closeAndReset();
    openCurrentItem(event.metaKey);
  }

  /**
   * 处理结果项按键按下的事件
   * @param {Event} event - 按键按下的事件对象
   */
  function handleItemKeyDown(event) {
    // 如果快速启动框未打开，则不处理事件
    if (!isOpen) return;

    // 原生按钮会处理其他按键
    if (event.key === "Escape") {
      // 如果按下的是 ESC 键，调用 closeAndReset 函数关闭并重置
      closeAndReset();
      event.preventDefault();
    }
  }

  /**
   * 当搜索字符串、服务和书签列表、搜索配置等相关状态变化时，更新搜索结果
   */
  useEffect(() => {
    // 创建一个 AbortController 对象，用于取消请求
    const abortController = new AbortController();

    if (searchString.length === 0) {
      // 如果搜索字符串为空，清空搜索结果
      setResults([]);
    } else {
      // 过滤出与搜索字符串匹配的服务和书签
      let newResults = servicesAndBookmarks.filter((r) => {
        // 判断名称是否包含搜索字符串
        const nameMatch = r.name.toLowerCase().includes(searchString);
        let descriptionMatch;
        if (searchDescriptions) {
          // 如果允许搜索描述，判断描述是否包含搜索字符串
          descriptionMatch = r.description?.toLowerCase().includes(searchString);
          // 根据匹配情况设置优先级
          r.priority = nameMatch ? 2 * +nameMatch : +descriptionMatch; 
        }
        return nameMatch || descriptionMatch;
      });

      if (searchDescriptions) {
        // 如果允许搜索描述，按优先级对结果进行排序
        newResults = newResults.sort((a, b) => b.priority - a.priority);
      }

      if (searchProvider) {
        // 如果存在搜索提供者，添加搜索结果项
        newResults.push({
          href: searchProvider.url + encodeURIComponent(searchString),
          name: `${searchProvider.name ?? t("quicklaunch.custom")} ${t("quicklaunch.search")}`,
          type: "search",
        });

        if (searchProvider.showSearchSuggestions && searchProvider.suggestionUrl) {
          // 如果允许显示搜索建议且搜索提供者有建议 URL
          if (searchString.trim() !== searchSuggestions[0]?.trim()) {
            // 如果搜索字符串与当前搜索建议的第一个不同，发起搜索建议请求
            fetch(
              `/api/search/searchSuggestion?query=${encodeURIComponent(searchString)}&providerName=${
                searchProvider.name ?? "Custom"
              }`,
              { signal: abortController.signal },
            )
              .then(async (searchSuggestionResult) => {
                // 将响应结果转换为 JSON 格式
                const newSearchSuggestions = await searchSuggestionResult.json();

                if (newSearchSuggestions) {
                  // 如果有搜索建议，最多取前 4 条
                  if (newSearchSuggestions[1].length > 4) {
                    newSearchSuggestions[1] = newSearchSuggestions[1].splice(0, 4);
                  }
                  // 更新搜索建议状态
                  setSearchSuggestions(newSearchSuggestions);
                }
              })
              .catch(() => {
                // 如果请求出错，忽略错误，不显示搜索建议
              });
          }

          if (searchSuggestions[1]) {
            // 如果有搜索建议，将其添加到搜索结果中
            newResults = newResults.concat(
              searchSuggestions[1].map((suggestion) => ({
                href: searchProvider.url + encodeURIComponent(suggestion),
                name: suggestion,
                type: "searchSuggestion",
              })),
            );
          }
        }
      }

      if (!hideVisitURL && url) {
        // 如果不隐藏访问 URL 且存在有效的 URL，将其添加到搜索结果的开头
        newResults.unshift({
          href: url.toString(),
          name: `${t("quicklaunch.visit")} URL`,
          type: "url",
        });
      }

      // 更新搜索结果状态
      setResults(newResults);

      if (newResults.length) {
        // 如果有搜索结果，将当前选中项索引设置为 0
        setCurrentItemIndex(0);
      }
    }

    return () => {
      // 清理函数，取消未完成的请求
      abortController.abort();
    };
    // 依赖项数组，当这些状态变化时，重新执行 useEffect
  }, [searchString, servicesAndBookmarks, searchDescriptions, hideVisitURL, searchSuggestions, searchProvider, url, t]);

  // 定义一个状态变量，用于控制快速启动框的显示与隐藏
  const [hidden, setHidden] = useState(true);
  /**
   * 当快速启动框的打开状态或 closeAndReset 函数变化时，处理相关操作
   */
  useEffect(() => {
    /**
     * 处理背景点击事件，当点击背景时关闭快速启动框
     * @param {Event} event - 点击事件对象
     */
    function handleBackdropClick(event) {
      if (event.target?.tagName === "DIV") {
        closeAndReset();
      }
    }

    if (isOpen) {
      // 如果快速启动框打开，将焦点设置到搜索输入框
      searchField.current.focus();
      // 为文档的点击事件添加监听器
      document.body.addEventListener("click", handleBackdropClick);
      // 显示快速启动框
      setHidden(false);
    } else {
      // 如果快速启动框关闭，移除文档的点击事件监听器
      document.body.removeEventListener("click", handleBackdropClick);
      // 移除搜索输入框的焦点
      searchField.current.blur();
      // 延迟 300 毫秒后隐藏快速启动框
      setTimeout(() => {
        setHidden(true);
      }, 300); 
    }
  }, [isOpen, closeAndReset]);

  /**
   * 高亮显示文本中与搜索字符串匹配的部分
   * @param {string} text - 要处理的文本
   * @returns {JSX.Element} - 包含高亮部分的 JSX 元素
   */
  function highlightText(text) {
    // 使用正则表达式将文本按搜索字符串分割成多个部分
    const parts = text.split(new RegExp(`(${searchString})`, "gi"));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === searchString.toLowerCase() ? (
            // 如果部分文本与搜索字符串匹配，添加高亮样式
            <span key={`${searchString}_${i}`} className="bg-theme-300/10">
              {part}
            </span>
          ) : (
            // 否则，直接显示文本
            part
          )
        )}
      </span>
    );
  }

  // 渲染快速启动框的 UI
  return (
    <div
      className={classNames(
        "relative z-40 ease-in-out duration-300 transition-opacity",
        hidden && !isOpen && "hidden",
        !hidden && isOpen && "opacity-100",
        !isOpen && "opacity-0",
      )}
      role="dialog"
      aria-modal="true"
    >
      {/* 背景遮罩层 */}
      <div className="fixed inset-0 bg-gray-500 bg-opacity-50" />
      <div className="fixed inset-0 z-20 overflow-y-auto">
        <div className="flex min-h-full min-w-full items-start justify-center text-center">
          <dialog className="mt-[10%] min-w-[90%] max-w-[90%] md:min-w-[40%] md:max-w-[40%] rounded-md p-0 block font-medium text-theme-700 dark:text-theme-200 dark:hover:text-theme-300 shadow-md shadow-theme-900/10 dark:shadow-theme-900/20 bg-theme-50 dark:bg-theme-800">
            {/* 搜索输入框 */}
            <input
              placeholder="Search"
              className={classNames(
                results.length > 0 && "rounded-t-md",
                results.length === 0 && "rounded-md",
                "w-full p-4 m-0 border-0 border-b border-slate-700 focus:border-slate-700 focus:outline-0 focus:ring-0 text-sm md:text-xl text-theme-700 dark:text-theme-200 bg-theme-60 dark:bg-theme-800",
              )}
              type="text"
              autoCorrect="false"
              ref={searchField}
              value={searchString}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
            />
            {results.length > 0 && (
              // 如果有搜索结果，渲染结果列表
              <ul className="max-h-[60vh] overflow-y-auto m-2">
                {results.map((r, i) => (
                  <li key={[r.name, r.container, r.app, r.href].filter((s) => s).join("-")}>
                    <button
                      type="button"
                      data-index={i}
                      onMouseEnter={handleItemHover}
                      onClick={handleItemClick}
                      onKeyDown={handleItemKeyDown}
                      className={classNames(
                        "flex flex-row w-full items-center justify-between rounded-md text-sm md:text-xl py-2 px-4 cursor-pointer text-theme-700 dark:text-theme-200",
                        i === currentItemIndex && "bg-theme-300/50 dark:bg-theme-700/50",
                      )}
                    >
                      <div className="flex flex-row items-center mr-4 pointer-events-none">
                        {(r.icon || r.abbr) && (
                          <div className="w-5 text-xs mr-4">
                            {r.icon && <ResolvedIcon icon={r.icon} />}
                            {r.abbr && r.abbr}
                          </div>
                        )}
                        <div className="flex flex-col md:flex-row text-left items-baseline mr-4 pointer-events-none">
                          {r.type !== "searchSuggestion" && <span className="mr-4">{r.name}</span>}
                          {r.type === "searchSuggestion" && (
                            <div className="flex-nowrap">
                              <span className="whitespace-pre">
                                {r.name.indexOf(searchString) === 0 ? searchString : ""}
                              </span>
                              <span className="whitespace-pre opacity-50">
                                {r.name.indexOf(searchString) === 0 ? r.name.substring(searchString.length) : r.name}
                              </span>
                            </div>
                          )}
                          {r.description && (
                            <span className="text-xs text-theme-600 text-light">
                              {searchDescriptions && r.priority < 2 ? highlightText(r.description) : r.description}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-theme-600 font-bold pointer-events-none">
                        {t(`quicklaunch.${r.type ? r.type.toLowerCase() : "bookmark"}`)}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </dialog>
        </div>
      </div>
    </div>
  );
}