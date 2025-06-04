/* eslint-disable prefer-promise-reject-errors */
/* eslint-disable no-param-reassign */
import { createUnzip, constants as zlibConstants } from "node:zlib";

import { http, https } from "follow-redirects";

import { addCookieToJar, setCookieHeader } from "./cookie-jar";
import { sanitizeErrorURL } from "./api-helpers";

import createLogger from "utils/logger";

const logger = createLogger("httpProxy");

/**
 * 添加cookie处理函数
 * 
 * 该函数旨在对给定的URL和参数进行cookie处理首先，它会根据提供的URL和参数设置cookie头信息
 * 其次，它定义了一个处理重定向期间cookie的机制，通过在重定向前钩子中添加新的cookie到cookie罐中，
 * 并为重定向请求设置正确的cookie头信息
 * 
 * @param {string} url - 目标URL
 * @param {object} params - 请求参数，包括可能的cookie信息
 */
function addCookieHandler(url, params) {
  // 设置初始请求的cookie头信息
  setCookieHeader(url, params);

  // 处理重定向期间的cookie
  params.beforeRedirect = (options, responseInfo) => {
    // 将重定向URL的cookie添加到cookie罐中
    addCookieToJar(options.href, responseInfo.headers);
    // 为重定向请求设置cookie头信息
    setCookieHeader(options.href, options);
  };
}

/**
 * 处理HTTP请求的函数
 * @param {Object} requestor - 包含请求功能的对象，如 axios 或 request
 * @param {string} url - 请求的URL
 * @param {Object} params - 请求参数，包括headers、body等
 * @returns {Promise} 返回一个Promise对象，该对象在请求完成后解析或拒绝
 */
function handleRequest(requestor, url, params) {
  // 返回一个新的Promise对象，用于处理异步请求操作
  return new Promise((resolve, reject) => {
    // 添加cookie处理逻辑
    addCookieHandler(url, params);
    // 如果请求有body，则计算body的字节长度，并更新headers
    if (params?.body) {
      params.headers = params.headers ?? {};
      params.headers["content-length"] = Buffer.byteLength(params.body);
    }

    // 发起请求
    const request = requestor.request(url, params, (response) => {
      const data = [];
      // 获取响应的内容编码方式
      const contentEncoding = response.headers["content-encoding"]?.trim().toLowerCase();

      let responseContent = response;
      // 如果内容编码为gzip或deflate，则进行解压处理
      if (contentEncoding === "gzip" || contentEncoding === "deflate") {
        responseContent = createUnzip({
          flush: zlibConstants.Z_SYNC_FLUSH,
          finishFlush: zlibConstants.Z_SYNC_FLUSH,
        });

        // 处理解压过程中的错误
        responseContent.on("error", (e) => {
          if (e) logger.error(e);
          responseContent = response; // 出错时回退到原始响应
        });
        response.pipe(responseContent);
      }

      // 处理响应数据
      responseContent.on("data", (chunk) => {
        data.push(chunk);
      });

      // 在响应数据接收完毕后处理
      responseContent.on("end", () => {
        // 添加响应中的cookie到cookie罐子中
        addCookieToJar(url, response.headers);
        // 解析完成，返回状态码、内容类型、响应数据和头部信息
        resolve([response.statusCode, response.headers["content-type"], Buffer.concat(data), response.headers]);
      });
    });

    // 处理请求过程中的错误
    request.on("error", (error) => {
      reject([500, error]);
    });

    // 如果请求有body，则写入请求body
    if (params?.body) {
      request.write(params.body);
    }

    // 完成请求
    request.end();
  });
}

export function httpsRequest(url, params) {
  return handleRequest(https, url, params);
}

export function httpRequest(url, params) {
  return handleRequest(http, url, params);
}

/**
 * 该函数用作一个简单的HTTP代理，以异步方式请求指定的URL，并返回请求的结果。
 * 它支持处理不同的协议（HTTP和HTTPS），并可以根据URL的协议使用不同的请求方式。
 * 此外，该函数还处理了错误情况，如果请求失败，它将记录错误并返回一个默认的错误响应。
 * 
 * @param {string} url - 要代理的URL。
 * @param {Object} params - 可选参数对象，允许传入额外的请求参数。
 * @returns {Promise<Array>} - 一个包含请求结果的数组，包括状态码、内容类型、数据和响应头。
 */
export async function httpProxy(url, params = {}) {
  // 构建URL对象，以便后续操作
  const constructedUrl = new URL(url);

  // 定义请求对象，初始值为null
  let request = null;

  // 根据URL的协议选择合适的请求方式
  if (constructedUrl.protocol === "https:") {
    // 对于HTTPS请求，创建一个HTTPS请求对象
    request = httpsRequest(constructedUrl, {
      agent: new https.Agent({
        rejectUnauthorized: false, // 不拒绝未经授权的证书
        autoSelectFamily: true, // 自动选择IP地址类型（IPv4或IPv6）
      }),
      ...params, // 合并传入的额外参数
    });
  } else {
    // 对于HTTP请求，创建一个HTTP请求对象
    request = httpRequest(constructedUrl, {
      agent: new http.Agent({
        autoSelectFamily: true, // 自动选择IP地址类型（IPv4或IPv6）
      }),
      ...params, // 合并传入的额外参数
    });
  }

  try {
    // 发送请求并获取响应，然后返回包含请求结果的数组
    const [status, contentType, data, responseHeaders] = await request;
    return [status, contentType, data, responseHeaders, params];
  } catch (err) {
    // 如果请求失败，记录错误信息
    logger.error(
      "Error calling %s//%s%s%s...",
      constructedUrl.protocol,
      constructedUrl.hostname,
      constructedUrl.port ? `:${constructedUrl.port}` : "",
      constructedUrl.pathname,
    );
    if (err) logger.error(err);

    // 返回一个包含错误信息的默认错误响应
    return [
      500,
      "application/json",
      { error: { message: err?.message ?? "Unknown error", url: sanitizeErrorURL(url), rawError: err } },
      null,
    ];
  }
}
