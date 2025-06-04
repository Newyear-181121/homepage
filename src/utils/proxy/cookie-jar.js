/* eslint-disable no-param-reassign */
import { Cookie, CookieJar } from "tough-cookie";

const cookieJar = new CookieJar();

/**
 * 设置请求头中的Cookie信息
 * 
 * 此函数负责在发起网络请求前，检查我们是否为给定的URL已经保存了Cookie
 * 如果有保存的Cookie，则将其添加到请求的头部，以便服务器可以接收并使用这些Cookie信息
 * 
 * @param {string} url - 请求的URL，用于查找对应的Cookie
 * @param {Object} params - 包含请求参数的对象，将用于发送请求
 */
export function setCookieHeader(url, params) {
  // 尝试从cookie jar中获取与给定URL对应的Cookie字符串
  const existingCookie = cookieJar.getCookieStringSync(url.toString());
  // 如果存在对应的Cookie字符串
  if (existingCookie) {
    // 确保params对象有一个headers属性，使用null合并操作符确保即使headers未定义也能正确初始化
    params.headers = params.headers ?? {};
    // 将获取到的Cookie字符串设置为请求头的'Cookie'字段值
    params.headers.Cookie = existingCookie;
  }
}

/**
 * 将服务器设置的cookie添加到本地的cookie罐中
 * 
 * 该函数主要用于从服务器响应中提取cookie，并将其存储到本地的cookie罐中，
 * 以便后续请求可以携带这些cookie。此功能对于处理需要身份验证或需要
 * 跨域存储用户状态的应用场景特别重要
 * 
 * @param {String} url 请求的URL，用于确定cookie的域名路径
 * @param {Object|Headers} headers 服务器响应的头部，应包含'set-cookie'字段
 * 
 * 注意：该函数没有返回值
 */
export function addCookieToJar(url, headers) {
  // 从headers中提取'set-cookie'字段
  let cookieHeader = headers["set-cookie"];
  // 如果headers是Headers对象，则使用get方法提取'set-cookie'
  if (headers instanceof Headers) {
    cookieHeader = headers.get("set-cookie");
  }

  // 如果没有找到'set-cookie'或其值为空，则直接返回，不进行后续操作
  if (!cookieHeader || cookieHeader.length === 0) return;

  // 初始化cookies数组，用于存储解析后的cookie对象
  let cookies = null;
  // 如果'set-cookie'是数组，则对每个cookie字符串进行解析并设置过期时间
  if (cookieHeader instanceof Array) {
    cookies = cookieHeader.map((c) => {
      const cookie = Cookie.parse(c);
      cookie.setMaxAge(60 * 60); // 设置cookie的最大生存时间为1小时
      return cookie;
    });
  } else {
    // 如果'set-cookie'不是数组，则直接解析并设置过期时间
    const cookie = Cookie.parse(cookieHeader);
    cookie.setMaxAge(60 * 60); // 设置cookie的最大生存时间为1小时
    cookies = [cookie]; // 将单个cookie转换为数组，以便后续统一处理
  }

  // 遍历所有解析后的cookie，使用同步方式添加到cookie罐中
  for (let i = 0; i < cookies.length; i += 1) {
    cookieJar.setCookieSync(cookies[i], url.toString(), { ignoreError: true });
  }
}
