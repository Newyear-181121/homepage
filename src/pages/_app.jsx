/* eslint-disable react/jsx-props-no-spreading */
import { SWRConfig } from "swr";
import { appWithTranslation } from "next-i18next";
import Head from "next/head";
import "styles/globals.css";
import "styles/theme.css";
import "styles/manrope.css";
import nextI18nextConfig from "../../next-i18next.config";

import { ColorProvider } from "utils/contexts/color";
import { ThemeProvider } from "utils/contexts/theme";
import { SettingsProvider } from "utils/contexts/settings";
import { TabProvider } from "utils/contexts/tab";

/**
 * MyApp是Next.js应用程序的顶层组件。
 * 它使用SWR进行数据获取，并配置全局的meta标签，以及提供主题和颜色管理。
 * 
 * @param {Object} props - 页面属性对象。
 * @param {React.ComponentType} props.Component - 当前页面的React组件。
 * @param {Object} props.pageProps - 传递给当前页面组件的属性。
 * @returns {React.Element} - 返回包含全局配置和主题提供者的页面组件。
 */
function MyApp({ Component, pageProps }) {
  // 使用SWRConfig组件来配置全局的数据获取设置。
  // 这里的fetcher配置用于所有由SWR发起的请求。
  return (
    <SWRConfig
      value={{
        fetcher: (resource, init) => fetch(resource, init).then((res) => res.json()),
      }}
    >
      <Head>
        {/* 设置viewport元标签以确保网站在移动设备上的显示效果。
         * 禁止用户缩放，固定设备宽度和初始缩放比例。
         * 参考：https://nextjs.org/docs/messages/no-document-viewport-meta */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />
      </Head>
      {/* 通过多个提供者组件来管理主题、颜色、设置和选项卡状态。
       * 这些提供者允许在应用的不同部分之间共享和管理状态。 */}
      <ColorProvider>
        <ThemeProvider>
          <SettingsProvider>
            <TabProvider>
              <Component {...pageProps} />
            </TabProvider>
          </SettingsProvider>
        </ThemeProvider>
      </ColorProvider>
    </SWRConfig>
  );
}

export default appWithTranslation(MyApp, nextI18nextConfig);
