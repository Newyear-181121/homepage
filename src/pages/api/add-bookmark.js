// homepage/src/pages/api/add-bookmark.js
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import createLogger from "utils/logger";
import {substituteEnvironmentVars} from "utils/config/config";

const CONF_DIR = path.join(process.cwd(), 'config');

// 工具函数：验证URL格式
function isValidUrl(urlString) {
  try {
    new URL(urlString);
    return true;
  } catch (error) {
    return false;
  }
}

export default async function handler(req, res) {
  let logger;
  logger = createLogger("add-bookmark");
  const { group, name, abbr, href } = req.body;
  logger.debug('添加书签请求:', { group, name, abbr, href });
    
  if (req.method === 'POST') {
    
    // 验证URL格式
    if (!isValidUrl(href)) {
      return res.status(400).json({ message: '无效的URL格式，请检查输入' });
    }
    
    try {
      
      const bookmarksYaml = path.join(CONF_DIR, 'bookmarks.yaml');
      const rawFileContents = await fs.promises.readFile(bookmarksYaml, 'utf8');
      const fileContents = substituteEnvironmentVars(rawFileContents);
      const bookmarks = yaml.load(fileContents);

      // 查找分组
      let groupIndex = bookmarks.findIndex((g) => Object.keys(g)[0] === group);

      if (groupIndex === -1) {
        // 分组不存在，创建新分组
        bookmarks.push({
          [group]: [
            {
              [name]: [
                {
                  abbr,
                  href
                }
              ]
            }
          ]
        });
      } else {
        // 分组存在，添加新书签
        const groupObj = bookmarks[groupIndex][group];
        groupObj.push({
          [name]: [
            {
              abbr,
              href
            }
          ]
        });
      }

      // 将更新后的书签数据写入文件
      const newBookmarksYaml = yaml.dump(bookmarks);
      await fs.promises.writeFile(bookmarksYaml, newBookmarksYaml, 'utf8');

      res.status(200).json({ message: '书签添加成功' });
    } catch (error) {
      console.error('添加书签失败:', error);
      res.status(500).json({ message: '添加书签失败' });
    }
  } else {
    res.status(405).json({ message: '方法不允许' });
  }
}