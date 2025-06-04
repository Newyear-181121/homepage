// 设置Node环境为生产环境
process.env.NODE_ENV = 'production'
// 切换当前工作目录为当前文件所在的目录
process.chdir(__dirname)
// 导入Next.js的服务器模块
const NextServer = require('next/dist/server/next-server').default
// 导入HTTP模块
const http = require('http')
// 导入路径处理模块
const path = require('path')

// 优雅处理终止信号，确保命令尊重SIGTERM和SIGINT信号
// 允许手动配置终止信号处理
if (!process.env.NEXT_MANUAL_SIG_HANDLE) {
  process.on('SIGTERM', () => process.exit(0))
  process.on('SIGINT', () => process.exit(0))
}

// 定义请求处理函数，初始值为null
let handler

// 创建HTTP服务器，使用async/await处理请求
const server = http.createServer(async (req, res) => {
  try {
    // 使用Next.js的请求处理函数处理请求
    await handler(req, res)
  } catch (err) {
    // 错误处理：记录错误日志，返回500状态码和错误信息
    console.error(err);
    res.statusCode = 500
    res.end('internal server error')
  }
})
// 确定服务器监听的端口，默认为3000
const currentPort = parseInt(process.env.PORT, 10) || 3000

// 监听指定端口，启动服务器
server.listen(currentPort, (err) => {
  if (err) {
    // 如果启动失败，记录错误日志并退出进程
    console.error("Failed to start server", err)
    process.exit(1)
  }
  // 创建Next.js服务器实例
  const nextServer = new NextServer({
    hostname: 'localhost',
    port: currentPort,
    dir: path.join(__dirname),
    dev: false,
    customServer: false,
    conf: { 
      "env": {}, 
      "webpack": null, 
      "webpackDevMiddleware": null, 
      "eslint": { 
        "ignoreDuringBuilds": false 
      }, 
      "typescript": { 
        "ignoreBuildErrors": false, 
        "tsconfigPath": "tsconfig.json" 
      }, 
      "distDir": "./.next", 
      "cleanDistDir": true, 
      "assetPrefix": "", 
      "configOrigin": "next.config.js", 
      "useFileSystemPublicRoutes": true, 
      "generateEtags": true, 
      "pageExtensions": ["tsx", "ts", "jsx", "js"], 
      "target": "server", 
      "poweredByHeader": true, 
      "compress": true, 
      "analyticsId": "", 
      "images": { 
        "deviceSizes": [640, 750, 828, 1080, 1200, 1920, 2048, 3840], 
        "imageSizes": [16, 32, 48, 64, 96, 128, 256, 384], 
        "path": "/_next/image", 
        "loader": "default", 
        "domains": ["cdn.jsdelivr.net"], 
        "disableStaticImages": false, 
        "minimumCacheTTL": 60, 
        "formats": ["image/webp"], 
        "dangerouslyAllowSVG": false, 
        "contentSecurityPolicy": "script-src 'none'; frame-src 'none'; sandbox;", 
        "remotePatterns": [], 
        "unoptimized": true 
      }, 
      "devIndicators": { 
        "buildActivity": true, 
        "buildActivityPosition": "bottom-right" 
      }, 
      "onDemandEntries": { 
        "maxInactiveAge": 15000, 
        "pagesBufferLength": 2 
      },
      "amp": { "canonicalBase": "" }, 
      "basePath": "", 
      "sassOptions": {}, 
      "trailingSlash": false, 
      "i18n": { 
        "defaultLocale": "en", 
        "locales": ["en"] 
      }, 
      "productionBrowserSourceMaps": false, 
      "optimizeFonts": true, 
      "excludeDefaultMomentLocales": true, 
      "serverRuntimeConfig": {}, 
      "publicRuntimeConfig": {}, 
      "reactStrictMode": true, 
      "httpAgentOptions": { "keepAlive": true }, 
      "outputFileTracing": true, 
      "staticPageGenerationTimeout": 60, 
      "swcMinify": false, 
      "output": "standalone", 
      "experimental": { 
        "optimisticClientCache": true, 
        "manualClientBasePath": false, 
        "legacyBrowsers": true, 
        "browsersListForSwc": false, 
        "newNextLinkBehavior": false, 
        "cpus": 7, 
        "sharedPool": true, 
        "profiling": false, 
        "isrFlushToDisk": true, 
        "workerThreads": false, 
        "pageEnv": false, 
        "optimizeCss": false, 
        "nextScriptWorkers": false, 
        "scrollRestoration": false, 
        "externalDir": false, 
        "disableOptimizedLoading": false, 
        "gzipSize": true, 
        "swcFileReading": true, 
        "craCompat": false, 
        "esmExternals": true, 
        "appDir": false, 
        "isrMemoryCacheSize": 52428800, 
        "serverComponents": false, 
        "fullySpecified": false, 
        "outputFileTracingRoot": "", 
        "swcTraceProfiling": false, 
        "forceSwcTransforms": false, 
        "largePageDataBytes": 128000, 
        "adjustFontFallbacks": false, 
        "trustHostHeader": false 
      }, 
      "configFileName": "next.config.js" },
  })
  // 获取Next.js服务器的请求处理函数
  handler = nextServer.getRequestHandler()

  // 日志输出：服务器正在监听的端口
  console.log("Listening on port", currentPort)
})