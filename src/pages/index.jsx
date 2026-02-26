/* eslint-disable react/no-array-index-key */
import useSWR, { SWRConfig } from "swr";
import Head from "next/head";
import Script from "next/script";
import dynamic from "next/dynamic";
import classNames from "classnames";
import { useTranslation } from "next-i18next";
import { useEffect, useContext, useState, useMemo } from "react";
import { BiError } from "react-icons/bi";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";

import Tab, { slugifyAndEncode } from "components/tab";
import ServicesGroup from "components/services/group";
import BookmarksGroup from "components/bookmarks/group";
import Widget from "components/widgets/widget";
import Revalidate from "components/toggles/revalidate";
import createLogger from "utils/logger";
import useWindowFocus from "utils/hooks/window-focus";
import { getSettings } from "utils/config/config";
import { ColorContext } from "utils/contexts/color";
import { ThemeContext } from "utils/contexts/theme";
import { SettingsContext } from "utils/contexts/settings";
import { TabContext } from "utils/contexts/tab";
import { bookmarksResponse, servicesResponse, widgetsResponse } from "utils/config/api-response";
import ErrorBoundary from "components/errorboundry";
import themes from "utils/styles/themes";
import QuickLaunch from "components/quicklaunch";

// 引入添加书签的 按钮
import AddBookmarkButton from 'components/bookmarks/AddBookmarkButton';
import AddBookmarkModal from 'components/bookmarks/AddBookmarkModal';



/**
 * 从 components/toggles/theme 按需加载 ThemeToggle 组件。
 * 设置 ssr: false 禁用服务器端渲染。
 */
const ThemeToggle = dynamic(() => import("components/toggles/theme"), {
  ssr: false,
});

const ColorToggle = dynamic(() => import("components/toggles/color"), {
  ssr: false,
});

const Version = dynamic(() => import("components/version"), {
  ssr: false,
});

// 右侧对齐的小部件类型列表
const rightAlignedWidgets = ["weatherapi", "openweathermap", "weather", "openmeteo", "search", "datetime"];


/**
 * 获取静态页面所需的数据
 * 
 * 该函数用于 Next.js 的 getStaticProps，在构建时预取页面所需数据
 * 包括：应用设置、服务列表、书签数据和小部件数据
 * 
 * @returns {Promise<Object>} 返回包含以下属性的对象：
 *   - props.initialSettings: 应用基础设置
 *   - props.fallback: 预取的数据，包含服务、书签和小部件
 *   - props...: 国际化翻译数据
 * @throws 当数据获取失败时返回空数据并记录错误
 */
export async function getStaticProps() {
  let logger;
  try {
    logger = createLogger("index");
    // 获取应用设置
    const { providers, ...settings } = getSettings();

    // 获取服务、书签和小部件数据
    const services = await servicesResponse();
    const bookmarks = await bookmarksResponse();
    const widgets = await widgetsResponse();

    logger.debug("【003】请求内容services是：", JSON.stringify(services));
    logger.debug("【004】请求内容bookmarks是：", JSON.stringify(bookmarks));
    logger.debug("【005】请求内容widgets是：", JSON.stringify(widgets));

    return {
      // 获取应用设置
      props: {
        initialSettings: settings,
        fallback: {
          "/api/services": services,
          "/api/bookmarks": bookmarks,
          "/api/widgets": widgets,
          "/api/hash": false,
        },
        ...(await serverSideTranslations(settings.language ?? "zh")),
      },
    };
  } catch (e) {
    if (logger && e) {
      logger.error(e);
    }
    return {
      props: {
        initialSettings: {},
        fallback: {
          "/api/services": [],
          "/api/bookmarks": [],
          "/api/widgets": [],
          "/api/hash": false,
        },
        ...(await serverSideTranslations("zh")),
      },
    };
  }
}

/**
 * 应用入口组件
 * @param {Object} props - 组件属性
 * @param {Object} props.initialSettings - 初始设置
 * @param {Object} props.fallback - SWR数据回退
 */
function Index({ initialSettings, fallback }) {
  // 检测窗口焦点状态
  const windowFocused = useWindowFocus();
  // 标记数据是否过期
  const [stale, setStale] = useState(false);
  // 获取配置验证错误数据
  const { data: errorsData } = useSWR("/api/validate");
  // 获取配置哈希值，用于检测配置更新
  const { data: hashData, mutate: mutateHash } = useSWR("/api/hash");

  // 窗口获得焦点时，重新获取配置哈希值
  useEffect(() => {
    if (windowFocused) {
      mutateHash();
    }
  }, [windowFocused, mutateHash]);

  // 配置哈希值变化时，检测是否需要重新加载
  useEffect(() => {
    if (hashData) {
      if (typeof window !== "undefined") {
        const previousHash = localStorage.getItem("hash");

        if (!previousHash) {
          localStorage.setItem("hash", hashData.hash);
        }

        if (previousHash && previousHash !== hashData.hash) {
          setStale(true);
          localStorage.setItem("hash", hashData.hash);

          // 请求重新验证并刷新页面
          fetch("/api/revalidate").then((res) => {
            if (res.ok) {
              window.location.reload();
            }
          });
        }
      }
    }
  }, [hashData]);

  // 数据过期时显示加载动画
  if (stale) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-24 h-24 border-2 border-theme-400 border-solid rounded-full animate-spin border-t-transparent" />
      </div>
    );
  }

  // 配置验证出错时显示错误信息
  if (errorsData && errorsData.length > 0) {
    return (
      <div className="w-full h-screen container m-auto justify-center p-10 pointer-events-none">
        <div className="flex flex-col">
          {errorsData.map((error, i) => (
            <div
              className="basis-1/2 bg-theme-500 dark:bg-theme-600 text-theme-600 dark:text-theme-300 m-2 rounded-md font-mono shadow-md border-4 border-transparent"
              key={i}
            >
              <div className="bg-amber-200 text-amber-800 dark:text-amber-200 dark:bg-amber-800 p-2 rounded-md font-bold">
                <BiError className="float-right w-6 h-6" />
                {error.config}
              </div>
              <div className="p-2 text-theme-100 dark:text-theme-200">
                <pre className="opacity-50 font-bold pb-2">{error.reason}</pre>
                <pre className="text-sm">{error.mark.snippet}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 这段代码是一个 React 组件的渲染部分，主要使用了三个关键库或组件：  
  // 1. **`SWRConfig`**  
  //    - 来自 `swr` 库，用于全局配置数据获取行为（如缓存策略、错误重试等）。  
  //    - `value` 中设置了：  
  //      - `fallback`：预定义的缓存数据，用于首次加载时显示。  
  //      - `fetcher`：自定义的数据获取函数，使用原生 `fetch` 请求资源并解析为 JSON。  

  // 2. **`ErrorBoundary`**  
  //    - 用于捕获子组件（如 `Home`）中的 JavaScript 错误，防止整个应用崩溃。  

  // 3. **`Home` 组件**  
  //    - 接收 `initialSettings` 作为初始配置参数，可能是页面的核心内容组件。  

  // 整体逻辑：  
  // - 通过 `SWRConfig` 配置全局数据获取方式，  
  // - 用 `ErrorBoundary` 包裹 `Home` 以增强容错性，  
  // - 最终渲染 `Home` 组件并传入初始设置。
  return (
    <SWRConfig value={{ fallback, fetcher: (resource, init) => fetch(resource, init).then((res) => res.json()) }}>
      <ErrorBoundary>
        <Home initialSettings={initialSettings} />
      </ErrorBoundary>
    </SWRConfig>
  );
}

// 头部样式配置
const headerStyles = {
  boxed:
    "m-5 mb-0 sm:m-9 sm:mb-0 rounded-md shadow-md shadow-theme-900/10 dark:shadow-theme-900/20 bg-theme-100/20 dark:bg-white/5 p-3",
  underlined: "m-5 mb-0 sm:m-9 sm:mb-1 border-b-2 pb-4 border-theme-800 dark:border-theme-200/50",
  clean: "m-5 mb-0 sm:m-9 sm:mb-0",
  boxedWidgets: "m-5 mb-0 sm:m-9 sm:mb-0 sm:mt-1",
};

/**
 * 首页组件 - 渲染个人主页的核心布局和功能
 * 
 * @component
 * @param {Object} props - 组件属性
 * @param {Object} props.initialSettings - 初始化设置对象
 * 
 * @description
 * 该组件实现以下核心功能：
 * 1. 管理主题、颜色、语言等多上下文状态
 * 2. 加载并展示服务、书签和小部件数据
 * 3. 处理书签添加功能（包含模态框交互）
 * 4. 实现快速启动搜索功能（键盘快捷键触发）
 * 5. 动态渲染选项卡式导航
 * 6. 根据布局设置分类展示服务和书签分组
 * 7. 响应式设计适配不同屏幕尺寸
 * 
 * 数据依赖：
 * - 通过SWR hooks获取/services、/bookmarks、/widgets接口数据
 * - 通过上下文获取主题/颜色/设置等全局状态
 * 
 * 交互功能：
 * - 快捷键触发搜索框（任意字符键打开，ESC关闭）
 * - 书签添加表单提交
 * - 选项卡切换
 * 
 * @example
 * <Home initialSettings={userSettings} />
 */
function Home({ initialSettings }) {
  const { i18n } = useTranslation();
  const { theme, setTheme } = useContext(ThemeContext);
  const { color, setColor } = useContext(ColorContext);
  const { settings, setSettings } = useContext(SettingsContext);
  const { activeTab, setActiveTab } = useContext(TabContext);
  const { asPath } = useRouter();

  // 获取服务、书签和小部件数据
  const { data: services } = useSWR("/api/services");
  const { data: bookmarks } = useSWR("/api/bookmarks");
  const { data: widgets } = useSWR("/api/widgets");

  // 控制 添加书签 模态框的显示状态
  const [showAddBookmark, setShowAddBookmark] = useState(false);
  // 获取所有书签分组名称
  const existingGroups = bookmarks ? bookmarks.map((group) => group.name) : [];

  /**
   * 处理添加书签提交
   * @param {Object} bookmarkData - 书签数据
   */
  const handleAddBookmark = async (bookmarkData) => {
    try {
      // 发送请求到后端
      const response = await fetch('/api/add-bookmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookmarkData)
      });
      
      if (response.ok) {
        // 重新加载书签数据
        mutateBookmarks();
      } else {
        // 添加失败，处理错误
        console.error('添加书签失败:', response.statusText);
        throw new Error((await response.json()).message || '添加失败');
      }
    } catch (error) {
      console.error('添加书签失败:', error);
      throw error; // 抛给模态框处理错误显示
    }
  };

  // 初始化设置
  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings, setSettings]);

  // 合并服务和书签数据，用于快速启动搜索
  const servicesAndBookmarks = [
    ...services.map((sg) => sg.services).flat(),
    ...bookmarks.map((bg) => bg.bookmarks).flat(),
  ].filter((i) => i?.href);

  // 根据设置更新语言、主题和颜色
  useEffect(() => {
    if (settings.language) {
      i18n.changeLanguage(settings.language);
    }

    if (settings.theme && theme !== settings.theme) {
      setTheme(settings.theme);
    }

    if (settings.color && color !== settings.color) {
      setColor(settings.color);
    }
  }, [i18n, settings, color, setColor, theme, setTheme]);

  // 控制快速启动搜索框的显示和状态
  const [searching, setSearching] = useState(false);
  const [searchString, setSearchString] = useState("");
  const headerStyle = settings?.headerStyle || "underlined";

  // 监听键盘事件，控制搜索框的显示
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.tagName === "BODY" || e.target.id === "inner_wrapper") {
        if (
          (e.key.length === 1 &&
            e.key.match(/(\w|\s|[à-ü]|[À-Ü]|[\w\u0430-\u044f])/gi) &&
            !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)) ||
          // 带重音的字符和感叹号可能需要修饰键
          e.key.match(/([à-ü]|[À-Ü]|!)/g) ||
          (e.key === "v" && (e.ctrlKey || e.metaKey))
        ) {
          setSearching(true);
        } else if (e.key === "Escape") {
          setSearchString("");
          setSearching(false);
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return function cleanup() {
      document.removeEventListener("keydown", handleKeyDown);
    };
  });

  // 从布局设置中提取所有标签页
  const tabs = useMemo(
    () => [
      ...new Set(
        Object.keys(settings.layout ?? {})
          .map((groupName) => settings.layout[groupName]?.tab?.toString())
          .filter((group) => group),
      ),
    ],
    [settings.layout],
  );

  // 初始化活动标签页
  useEffect(() => {
    if (!activeTab) {
      const initialTab = asPath.substring(asPath.indexOf("#") + 1);
      setActiveTab(initialTab === "/" ? slugifyAndEncode(tabs["0"]) : initialTab);
    }
  });

  // ---------------------------------------------------- 处理书签 ---------------------
  // 处理并渲染服务和书签分组
  /**
   * 计算并返回服务和书签的分组数据，用于渲染页面布局
   * 
   * @returns {JSX.Element} 返回包含以下内容的React片段：
   *   1. 选项卡导航（如果存在tabs）
   *   2. 布局定义的分组（layoutGroups）
   *   3. 未定义布局的服务分组（serviceGroups）
   *   4. 未定义布局的书签分组（bookmarkGroups）
   * 
   * @description 该hook通过以下步骤处理分组数据：
   *   - 从settings.layout提取已定义的分组，并过滤匹配当前活动标签的项
   *   - 筛选出未在布局中定义的服务和书签分组
   *   - 根据分组类型（服务/书签）渲染对应的组件
   * 
   * @dependencies 依赖项包括：
   *   - tabs: 选项卡数据
   *   - activeTab: 当前活动标签
   *   - services/bookmarks: 服务和书签原始数据
   *   - settings相关配置项
   *   - initialSettings.layout: 初始布局设置
   */
  const servicesAndBookmarksGroups = useMemo(() => {
  // 过滤属于当前标签页的分组
    /**
     * 过滤标签组函数
     * @param {Object} g - 标签组对象
     * @returns {boolean} 返回布尔值，判断标签组是否匹配当前活动标签或空值
     * @description 检查标签组对象是否存在，并判断其名称经过处理后是否匹配当前活动标签或空字符串
     *  tabGroupFilter 是一个函数，接收参数 g（通常代表一个标签组对象）。
          g &&：首先检查 g 是否存在（非 null/undefined），避免后续访问属性时报错。
          [activeTab, ""]：这是一个数组，包含当前活跃的标签（activeTab）和一个空字符串。
          .includes(...)：检查数组中是否包含某个值。
          slugifyAndEncode(settings.layout?.[g.name]?.tab)：
          settings.layout?.[g.name]?.tab：从 settings.layout 中获取当前标签组 g.name 对应的 tab 值（使用可选链操作符 ?. 避免中间属性为 null/undefined 时报错）。
          slugifyAndEncode：一个函数，将 tab 值进行 slug 化（通常是将字符串转换为 URL 友好的格式）和编码处理。
        整体逻辑：只有当 g 存在，并且经过 slugifyAndEncode 处理后的 tab 值等于 activeTab 或空字符串时，tabGroupFilter 返回 true，否则返回 false。
    */
    const tabGroupFilter = (g) => g && [activeTab, ""].includes(slugifyAndEncode(settings.layout?.[g.name]?.tab));
    /**
     * 过滤未在布局设置中定义的组
     * @param {Object} g - 待检查的组对象
     * @returns {boolean} 如果组未在布局设置中定义则返回true
     */
    const undefinedGroupFilter = (g) => settings.layout?.[g.name] === undefined;

    // 从布局设置中获取分组
    /**
     * 根据 settings.layout 的键名从 services 或 bookmarks 中查找匹配的分组
     * 并过滤掉不符合 tabGroupFilter 条件的分组
     * @returns {Array} 过滤后的分组数组
     *  1. Object.keys(settings.layout ?? {})：
          从settings.layout对象中提取所有键（即分组名），如果settings.layout为null或undefined，则使用空对象{}。

          2. .map((groupName) => ...)：
          对每个分组名groupName，尝试在services数组中找到一个名称匹配的元素，如果没找到，则在bookmarks数组中查找。

          services?.find((g) => g.name === groupName)：安全访问services数组，并查找名称匹配的元素（如果services为null或undefined，返回undefined）。
          bookmarks?.find((b) => b.name === groupName)：同理，在bookmarks数组中查找。
          ??（空值合并运算符）：如果前面的结果为null或undefined，则返回后面的值。
          3. .filter(tabGroupFilter)：

          对上一步的结果应用tabGroupFilter函数进行过滤，只保留符合条件的元素。

          最终，layoutGroups是一个数组，包含从services或bookmarks中找到的、且通过tabGroupFilter过滤的分组元素。
     * 
     */
    const layoutGroups = Object.keys(settings.layout ?? {})
      .map((groupName) => services?.find((g) => g.name === groupName) ?? bookmarks?.find((b) => b.name === groupName))
      .filter(tabGroupFilter);

    // 如果布局设置尚未加载完成，返回空
    if (!settings.layout && JSON.stringify(settings.layout) !== JSON.stringify(initialSettings.layout)) {
      return <div />;
    }

    // 获取未在布局中定义的服务和书签分组
    const serviceGroups = services?.filter(tabGroupFilter).filter(undefinedGroupFilter);
    const bookmarkGroups = bookmarks.filter(tabGroupFilter).filter(undefinedGroupFilter);

    return (
      <>
        {/* 这段代码是一个 React JSX 组件片段，功能是根据 `tabs` 数组动态渲染一个选项卡（Tab）列表，并根据设置应用样式。下面是逐行解释：

          1. **条件渲染**：  
            `{tabs.length > 0 && (...)}`  
            只有当 `tabs` 数组长度大于 0 时，才会渲染内部的选项卡组件。

          2. **外层容器**：  
            `<div key="tabs" id="tabs" className="m-5 sm:m-9 sm:mt-4 sm:mb-0">`  
            - `key="tabs"`：为列表项提供唯一标识（React 需要）。  
            - `id="tabs"`：为容器设置 ID，可能与外部交互（如 JavaScript 或 CSS）。  
            - `className`：应用 Tailwind CSS 样式，如 `m-5`（外边距）、响应式样式（`sm:` 前缀表示小屏幕以上生效）。

          3. **选项卡列表**：  
            `<ul ...>`  
            - `className`：使用 `classNames` 函数动态组合样式：  
              - 基础样式：`sm:flex`（小屏幕以上变为 Flex 布局）、`rounded-md`（圆角）、`bg-theme-100/20`（半透明背景色）、`dark:bg-white/5`（暗黑模式下的半透明白色背景）。  
              - 动态样式：根据 `settings.cardBlur` 是否存在，添加 `backdrop-blur`（毛玻璃效果），并拼接模糊强度值（如 `backdrop-blur-5`）。  
            - `id="myTab"` 和 `data-tabs-toggle="#myTabContent"`：用于选项卡交互逻辑（如切换内容区域）。  
            - `role="tablist"`：ARIA 角色，提升可访问性。

          4. **动态渲染选项卡**：  
            `{tabs.map((tab) => (<Tab key={tab} tab={tab} />))}`  
            - 遍历 `tabs` 数组，为每个 `tab` 渲染一个 `<Tab>` 组件。  
            - `key={tab}`：为每个选项卡提供唯一标识（假设 `tab` 是唯一值，否则需用更稳定的 key）。  
            - `tab={tab}`：将当前选项卡数据传递给 `<Tab>` 组件。

          **总结**：这段代码是一个响应式的选项卡列表容器，支持暗黑模式、毛玻璃效果，并根据配置动态调整样式。 
        */}
        {tabs.length > 0 && (
          <div key="tabs" id="tabs" className="m-5 sm:m-9 sm:mt-4 sm:mb-0">
            <ul
              className={classNames(
                "sm:flex rounded-md bg-theme-100/20 dark:bg-white/5",
                settings.cardBlur !== undefined &&
                  `backdrop-blur${settings.cardBlur.length ? "-" : ""}${settings.cardBlur}`,
              )}
              id="myTab"
              data-tabs-toggle="#myTabContent"
              role="tablist"
            >
              {tabs.map((tab) => (
                <Tab key={tab} tab={tab} />
              ))}
            </ul>
          </div>
        )}
        {/* 这段代码是一个条件渲染的 React JSX 代码片段，用于根据 `layoutGroups` 数组的内容动态生成 UI 组件。以下是逐部分解释：

            1. **条件渲染**:
              ```javascript
              {layoutGroups.length > 0 && ( ... )}
              ```
              - 只有当 `layoutGroups` 数组长度大于 0 时，才会渲染其内部的内容。

            2. **外层容器**:
              ```javascript
              <div key="layoutGroups" id="layout-groups" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
              ```
              - 创建一个 `div` 容器，用于包裹内部的组件。
              - `key="layoutGroups"`：为 React 的列表渲染提供唯一的 key（虽然这里可能不需要，因为外层 div 通常不需要 key）。
              - `className` 使用了一些 CSS 类（可能是 Tailwind CSS），用于设置布局样式，如弹性布局、换行、边距等。

            3. **映射 `layoutGroups` 数组**:
              ```javascript
              {layoutGroups.map((group) => ( ... ))}
              ```
              - 遍历 `layoutGroups` 数组，对每个 `group` 生成对应的 UI 组件。

            4. **条件渲染子组件**:
              ```javascript
              group.services ? (
                <ServicesGroup ... />
              ) : (
                <BookmarksGroup ... />
              )
              ```
              - 如果当前 `group` 有 `services` 属性，则渲染 `ServicesGroup` 组件。
              - 否则，渲染 `BookmarksGroup` 组件。

            5. **`ServicesGroup` 组件的 props**:
              - `key={group.name}`：为每个 `ServicesGroup` 提供唯一的 key。
              - `group={group.name}`：传递 `group` 的名称。
              - `services={group}`：传递整个 `group` 对象。
              - 其他 props（如 `layout`、`fiveColumns` 等）是从 `settings` 对象中获取的配置项，用于控制组件的行为和布局。

            6. **`BookmarksGroup` 组件的 props**:
              - `key={group.name}`：为每个 `BookmarksGroup` 提供唯一的 key。
              - `bookmarks={group}`：传递整个 `group` 对象。
              - 其他 props（如 `layout`、`disableCollapse` 等）也是从 `settings` 对象中获取的配置项。

            ### 总结：
            这段代码根据 `layoutGroups` 数组的内容，动态渲染 `ServicesGroup` 或 `BookmarksGroup` 组件，并通过 `settings` 对象传递配置参数来控制组件的行为和布局。 */}
        {layoutGroups.length > 0 && (
          <div key="layoutGroups" id="layout-groups" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
            {layoutGroups.map((group) =>
              group.services ? (
                <ServicesGroup
                  key={group.name}
                  group={group.name}
                  services={group}
                  layout={settings.layout?.[group.name]}
                  fiveColumns={settings.fiveColumns}
                  disableCollapse={settings.disableCollapse}
                  useEqualHeights={settings.useEqualHeights}
                  groupsInitiallyCollapsed={settings.groupsInitiallyCollapsed}
                />
              ) : (
                <BookmarksGroup
                  key={group.name}
                  bookmarks={group}
                  layout={settings.layout?.[group.name]}
                  disableCollapse={settings.disableCollapse}
                  groupsInitiallyCollapsed={settings.groupsInitiallyCollapsed}
                />
              ),
            )}
          </div>
        )}
        {serviceGroups?.length > 0 && (
          <div key="services" id="services" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
            {serviceGroups.map((group) => (
              <ServicesGroup
                key={group.name}
                group={group.name}
                services={group}
                layout={settings.layout?.[group.name]}
                fiveColumns={settings.fiveColumns}
                disableCollapse={settings.disableCollapse}
                groupsInitiallyCollapsed={settings.groupsInitiallyCollapsed}
              />
            ))}
          </div>
        )}
        {bookmarkGroups?.length > 0 && (
          <div key="bookmarks" id="bookmarks" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
            {bookmarkGroups.map((group) => (
              <BookmarksGroup
                key={group.name}
                bookmarks={group}
                layout={settings.layout?.[group.name]}
                disableCollapse={settings.disableCollapse}
                groupsInitiallyCollapsed={settings.groupsInitiallyCollapsed}
              />
            ))}
          </div>
        )}
      </>
    );
  }, [
    tabs,
    activeTab,
    services,
    bookmarks,
    settings.layout,
    settings.fiveColumns,
    settings.disableCollapse,
    settings.useEqualHeights,
    settings.cardBlur,
    settings.groupsInitiallyCollapsed,
    initialSettings.layout,
  ]);

  return (
    <>
      {/* 设置页面头部信息 */}
      <Head>
        <title>{settings.title || "Homepage"}</title>
        {settings.base && <base href={settings.base} />}
        {/* 设置网站图标 */}
        {settings.favicon ? (
          <>
            <link rel="icon" href={settings.favicon} />
            <link rel="apple-touch-icon" sizes="180x180" href={settings.favicon} />
          </>
        ) : (
          <>
            <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4" />
            <link rel="shortcut icon" href="/homepage.ico" />
            <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=4" />
            <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=4" />
            <link rel="mask-icon" href="/safari-pinned-tab.svg?v=4" color="#1e9cd7" />
          </>
        )}
        {/* 设置浏览器主题颜色 */}
        <meta name="msapplication-TileColor" content={themes[settings.color || "slate"][settings.theme || "dark"]} />
        <meta name="theme-color" content={themes[settings.color || "slate"][settings.theme || "dark"]} />
        {/* 预加载和应用自定义样式 */}
        <link rel="preload" href="/api/config/custom.css" as="style" />
        <link rel="stylesheet" href="/api/config/custom.css" /> {/* eslint-disable-line @next/next/no-css-tags */}
      </Head>

      {/* 加载自定义脚本 */}
      <Script src="/api/config/custom.js" />

      {/* 主容器 */}
      <div className="relative container m-auto flex flex-col justify-start z-10 h-full">
        {/* 快速启动搜索组件 */}
        <QuickLaunch
          servicesAndBookmarks={servicesAndBookmarks}
          searchString={searchString}
          setSearchString={setSearchString}
          isOpen={searching}
          close={setSearching}
        />
             
        {/* 添加书签按钮 */}
        <AddBookmarkButton onAddBookmark={() => setShowAddBookmark(true)} />
        
        {/* 添加书签模态框 */}
        <AddBookmarkModal 
          isOpen={showAddBookmark}
          onClose={() => setShowAddBookmark(false)}
          onSubmit={handleAddBookmark}
          existingGroups={existingGroups}
        />
        
        {/* 信息小部件区域 */}
        <div
          id="information-widgets"
          className={classNames(
            "flex flex-row flex-wrap justify-between z-20",
            headerStyles[headerStyle],
            settings.cardBlur !== undefined &&
              headerStyle === "boxed" &&
              `backdrop-blur${settings.cardBlur.length ? "-" : ""}${settings.cardBlur}`,
          )}
        >
          <div id="widgets-wrap" className={classNames("flex flex-row w-full flex-wrap justify-between gap-x-2")}>
            {widgets && (
              <>
                {/* 左侧小部件 */}
                {widgets
                  .filter((widget) => !rightAlignedWidgets.includes(widget.type))
                  .map((widget, i) => (
                    <Widget
                      key={i}
                      widget={widget}
                      style={{ header: headerStyle, isRightAligned: false, cardBlur: settings.cardBlur }}
                    />
                  ))}

                {/* 右侧小部件 */}
                <div
                  id="information-widgets-right"
                  className={classNames(
                    "m-auto flex flex-wrap grow sm:basis-auto justify-between md:justify-end",
                    "m-auto flex flex-wrap grow sm:basis-auto justify-between md:justify-end gap-x-2",
                  )}
                >
                  {widgets
                    .filter((widget) => rightAlignedWidgets.includes(widget.type))
                    .map((widget, i) => (
                      <Widget
                        key={i}
                        widget={widget}
                        style={{ header: headerStyle, isRightAligned: true, cardBlur: settings.cardBlur }}
                      />
                    ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 服务和书签分组区域 */}
        {servicesAndBookmarksGroups}

        {/* 页脚区域 */}
        <div id="footer" className="flex flex-col mt-auto p-8 w-full">
          <div id="style" className="flex w-full justify-end">
            {/* 颜色切换器 */}
            {!settings?.color && <ColorToggle />}
            {/* 重新验证按钮 */}
            <Revalidate />
            {/* 主题切换器 */}
            {!settings.theme && <ThemeToggle />}
          </div>

          <div id="version" className="flex mt-4 w-full justify-end">
            {/* 版本信息 */}
            {!settings.hideVersion && <Version />}
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * 包装组件，处理背景设置和整体样式
 * @param {Object} props - 组件属性
 * @param {Object} props.initialSettings - 初始设置
 * @param {Object} props.fallback - SWR数据回退
 */
export default function Wrapper({ initialSettings, fallback }) {
  const wrappedStyle = {};
  let backgroundBlur = false;
  let backgroundSaturate = false;
  let backgroundBrightness = false;
  
  // 设置背景样式
  if (initialSettings && initialSettings.background) {
    let opacity = initialSettings.backgroundOpacity ?? 1;
    let backgroundImage = initialSettings.background;
    
    // 处理复杂的背景设置
    if (typeof initialSettings.background === "object") {
      backgroundImage = initialSettings.background.image;
      backgroundBlur = initialSettings.background.blur !== undefined;
      backgroundSaturate = initialSettings.background.saturate !== undefined;
      backgroundBrightness = initialSettings.background.brightness !== undefined;
      if (initialSettings.background.opacity !== undefined) opacity = initialSettings.background.opacity / 100;
    }
    
    // 计算透明度值
    const opacityValue = 1 - opacity;
    
    // 设置背景图片和渐变叠加
    wrappedStyle.backgroundImage = `
      linear-gradient(
        rgb(var(--bg-color) / ${opacityValue}),
        rgb(var(--bg-color) / ${opacityValue})
      ),
      url('${backgroundImage}')`;
    wrappedStyle.backgroundPosition = "center";
    wrappedStyle.backgroundSize = "cover";
  }

  return (
    <div
      id="page_wrapper"
      className={classNames(
        "relative",
        initialSettings.theme && initialSettings.theme,
        initialSettings.color && `theme-${initialSettings.color}`,
      )}
    >
      <div
        id="page_container"
        className="fixed overflow-auto w-full h-full bg-theme-50 dark:bg-theme-800 transition-all"
        style={wrappedStyle}
      >
        <div
          id="inner_wrapper"
          tabIndex="-1"
          className={classNames(
            "fixed overflow-auto w-full h-full",
            backgroundBlur &&
              `backdrop-blur${initialSettings.background.blur.length ? "-" : ""}${initialSettings.background.blur}`,
            backgroundSaturate && `backdrop-saturate-${initialSettings.background.saturate}`,
            backgroundBrightness && `backdrop-brightness-${initialSettings.background.brightness}`,
          )}
        >
          <Index initialSettings={initialSettings} fallback={fallback} />
        </div>
      </div>
    </div>
  );
}