# syntax = docker/dockerfile:latest

# Install dependencies only when needed
FROM docker.io/node:18 AS deps

WORKDIR /app

COPY --link package.json pnpm-lock.yaml* ./

#  设置腾讯镜像源
RUN npm config set registry http://mirrors.cloud.tencent.com/npm/ && npm install -g pnpm

# 使用pnpm包管理器获取依赖包，利用缓存机制加速构建过程
# 同时，忽略一些非关键性错误信息，如跨设备链接不被允许或从缓存复制包的回退操作
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store pnpm fetch | grep -v "cross-device link not permitted\|Falling back to copying packages from store"

# 使用pnpm包管理器在离线模式下安装所有依赖项
# 此指令首先挂载了一个缓存类型的卷，该卷指向pnpm的存储目录
# 这样做可以加速依赖安装，特别是在重新构建Docker镜像时
# 同时，通过指定--offline参数，pnpm会在安装时优先使用本地缓存的包
# 这有助于在没有互联网连接或网络不稳定的情况下进行依赖管理
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store pnpm install -r --offline


# -----------------------------------------------------------
# Rebuild the source code only when needed
FROM docker.io/node:18 AS builder
WORKDIR /app

ARG BUILDTIME
ARG VERSION
ARG REVISION

COPY --link --from=deps /app/node_modules ./node_modules/
COPY . .

RUN npm run telemetry \
 && mkdir config \
 && NEXT_PUBLIC_BUILDTIME=$BUILDTIME NEXT_PUBLIC_VERSION=$VERSION NEXT_PUBLIC_REVISION=$REVISION npm run build


# -----------------------------------------------------------

# Production image, copy all the files and run next
FROM docker.io/node:18-alpine AS runner
# LABEL org.opencontainers.image.title "Homepage"
# LABEL org.opencontainers.image.description "A self-hosted services landing page, with docker and service integrations."
# LABEL org.opencontainers.image.url="https://github.com/gethomepage/homepage"
# LABEL org.opencontainers.image.documentation='https://github.com/gethomepage/homepage/wiki'
# LABEL org.opencontainers.image.source='https://github.com/gethomepage/homepage'
# LABEL org.opencontainers.image.licenses='Apache-2.0'

ENV NODE_ENV=production

WORKDIR /app

# Copy files from context (this allows the files to copy before the builder stage is done).
COPY --link --chown=1000:1000 package.json next.config.js ./
COPY --link --chown=1000:1000 /public ./public/

# Copy files from builder
COPY --link --from=builder --chown=1000:1000 /app/.next/standalone ./
COPY --link --from=builder --chown=1000:1000 /app/.next/static/ ./.next/static/
COPY --link --chmod=755 docker-entrypoint.sh /usr/local/bin/

RUN sed -i 's#https\?://dl-cdn.alpinelinux.org/alpine#https://mirrors.tuna.tsinghua.edu.cn/alpine#g' /etc/apk/repositories && \
    apk add --no-cache su-exec

ENV PORT=3000
EXPOSE $PORT  

# 健康检查
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s \
  CMD wget --no-verbose --tries=1 --spider --no-check-certificate http://localhost:$PORT/api/healthcheck || exit 1

# 可以将cmd作为参数接受后执行
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]

