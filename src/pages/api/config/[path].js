import path from "path";
import fs from "fs";

import { CONF_DIR } from "utils/config/config";
import createLogger from "utils/logger";

const logger = createLogger("configFileService");

/**
 * @param {import("next").NextApiRequest} req
 * @param {import("next").NextApiResponse} res
 */
/**
 * 导出默认的异步处理器函数，用于处理文件请求。
 * 
 * 此函数主要负责处理特定自定义文件（如 custom.css 和 custom.js）的请求。
 * 首先验证请求的文件是否支持，然后读取并返回文件内容。
 * 如果文件不被支持或读取过程中发生错误，将返回相应的错误响应。
 * 
 * @param {Object} req - 请求对象，包含查询参数等信息。
 * @param {Object} res - 响应对象，用于设置响应状态和发送数据。
 * 
 * @return {Promise<void>} 不直接返回值，通过res对象结束响应。
 */
export default async function handler(req, res) {
  // 从请求中提取相对路径
  const { path: relativePath } = req.query;

  // 当前仅支持两种文件类型
  if (!["custom.css", "custom.js"].includes(relativePath)) {
    // 文件不支持，返回422状态码
    return res.status(422).end("不支持的文件类型");
  }

  // 拼接完整的文件路径
  const filePath = path.join(CONF_DIR, relativePath);

  try {
    // 尝试读取文件内容，若文件不存在则返回空字符串
    const fileContent = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "";
    
    // 根据文件类型硬编码设定MIME类型
    const mimeType = relativePath === "custom.css" ? "text/css" : "text/javascript";
    // 设置响应头的Content-Type
    res.setHeader("Content-Type", mimeType);
    
    // 成功时，返回200状态码及文件内容
    return res.status(200).send(fileContent);
  } catch (error) {
    // 发生错误时记录日志并返回500状态码
    if (error) logger.error(error);
    return res.status(500).end("服务器内部错误");
  }
}
