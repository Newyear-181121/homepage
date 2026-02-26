// 导入i18n配置对象，用于国际化支持
const { i18n } = require("./next-i18next.config");

// 定义Next.js的配置对象，用于配置应用的行为
// 该配置对象使用了Next.js的配置类型，确保了类型安全
const nextConfig = {
  // 启用React严格模式，以便在开发过程中发现潜在的问题
  reactStrictMode: true,
  // 指定输出模式为独立模式，适用于不与其他Next.js应用共享代码的场景
  output: "standalone",
  // 配置图片域名和禁用优化，以便在本地开发环境中正确加载图片
  images: {
    domains: ["cdn.jsdelivr.net"],
    unoptimized: true,
  },
  // 引入i18n配置，为应用提供多语言支持
  i18n,
  webpackHotMiddleware: {
    client: {
      host: '0.0.0.0', // 确保允许外部访问
      port: 3000,      // 确保端口正确
    },
  },
};

// 导出Next.js配置对象，供其他模块或Next.js框架使用
module.exports = nextConfig;
