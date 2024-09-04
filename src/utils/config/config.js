/* eslint-disable no-console */
import { join } from "path";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "fs";

import cache from "memory-cache";
import yaml from "js-yaml";

const cacheKey = "homepageEnvironmentVariables";
const homepageVarPrefix = "HOMEPAGE_VAR_";
const homepageFilePrefix = "HOMEPAGE_FILE_";

/**
 * 定义配置文件目录的常量。
 * 
 * 该常量用于确定应用程序的配置文件存储位置。它首先尝试从环境变量
 * HOMEPAGE_CONFIG_DIR 中获取配置目录路径。如果环境变量未设置或为空，
 * 则默认将配置文件放在当前工作目录下的 config 子目录中。
 * 
 * 使用这个常量可以确保应用程序在不同环境中都能找到正确的配置文件，
 * 同时也允许用户通过设置环境变量来自定义配置文件的位置，提高了应用的灵活性。
 */
export const CONF_DIR = process.env.HOMEPAGE_CONFIG_DIR
  ? process.env.HOMEPAGE_CONFIG_DIR
  : join(process.cwd(), "config");

/**
 * 检查并复制配置文件。
 * 
 * 该函数首先检查配置目录是否存在，如果不存在，则创建该目录。然后，它检查指定的配置文件是否存在于配置目录中。
 * 如果配置文件不存在，函数会尝试从预定的源目录复制配置文件模板到配置目录。如果复制成功，函数会返回true。
 * 如果配置文件已存在，函数会尝试读取并解析该配置文件。如果解析成功，同样返回true。如果解析失败，
 * 函数会返回一个对象，包含错误信息和配置名称。
 * 
 * @param {string} config - 配置文件名。
 * @returns {boolean | object} 如果操作成功，返回true；如果复制或解析配置文件失败，返回包含错误信息的对象。
 */
export default function checkAndCopyConfig(config) {
  // 检查配置目录是否存在，不存在则递归创建
  if (!existsSync(CONF_DIR)) {
    mkdirSync(CONF_DIR, { recursive: true });
  }

  // 构建配置文件的完整路径
  const configYaml = join(CONF_DIR, config);
  
  // 检查配置文件是否存在，如果不存在，则尝试复制配置文件模板到配置目录
  if (!existsSync(configYaml)) {
    const configSkeleton = join(process.cwd(), "src", "skeleton", config);
    try {
      // 复制配置文件模板
      copyFileSync(configSkeleton, configYaml);
      // 输出复制成功的提示信息
      console.info("%s was copied to the config folder", config);
    } catch (err) {
      // 输出复制错误信息，并抛出异常
      console.error("error copying config", err);
      throw err;
    }

    return true;
  }

  try {
    // 尝试读取并解析配置文件，如果成功则返回true
    yaml.load(readFileSync(configYaml, "utf8"));
    return true;
  } catch (e) {
    // 如果解析失败，返回一个包含错误信息和配置名称的对象
    return { ...e, config };
  }
}

/**
 * 获取已缓存的环境变量。如未缓存，则先进行缓存后再获取。
 * 此函数旨在通过缓存相关操作优化主页环境变量的读取过程，
 * 避免重复从process.env读取数据，提高效率。
 * 
 * @returns {Array} 返回已缓存的环境变量键值对数组。
 */
function getCachedEnvironmentVars() {
  // 尝试使用缓存键从缓存中获取环境变量。
  let cachedVars = cache.get(cacheKey);
  
  // 若缓存数据不存在，则初始化cachedVars，从process.env中筛选出
  // 包含主页变量前缀或主页文件前缀的环境变量，并进行缓存以备后续使用。
  if (!cachedVars) {
    // 初始化缓存
    cachedVars = Object.entries(process.env).filter(
      ([key]) => key.includes(homepageVarPrefix) || key.includes(homepageFilePrefix),
    );
    // 缓存筛选出的环境变量以供后续快速访问。
    cache.put(cacheKey, cachedVars);
  }
  
  // 返回已缓存的环境变量。
  return cachedVars;
}

/**
 * 替换字符串中的环境变量。
 * 
 * 此函数用于处理含有特定占位符（形如`{{变量}}`）的字符串，
 * 将这些占位符替换为相应的环境变量值。
 * 若占位符指向一个文件，则该文件的内容将作为替换值。
 * 
 * @param {string} str 可能包含环境变量占位符的输入字符串。
 * @returns {string} 替换环境变量后的处理过的字符串。
 */
export function substituteEnvironmentVars(str) {
  let result = str;
  // 检查字符串是否包含环境变量占位符
  if (result.includes("{{")) {
    // 获取缓存的环境变量
    // 粗略检查是否存在需要替换的变量
    const cachedVars = getCachedEnvironmentVars();
    // 遍历缓存的环境变量
    cachedVars.forEach(([key, value]) => {
      // 替换主页环境变量的占位符
      if (key.startsWith(homepageVarPrefix)) {
        result = result.replaceAll(`{{${key}}}`, value);
      // 替换文件内容的占位符
      } else if (key.startsWith(homepageFilePrefix)) {
        const filename = value;
        // 读取文件内容并替换相应的占位符
        const fileContents = readFileSync(filename, "utf8");
        result = result.replaceAll(`{{${key}}}`, fileContents);
      }
    });
  }
  return result;
}

export function getSettings() {
  checkAndCopyConfig("settings.yaml");

  const settingsYaml = join(CONF_DIR, "settings.yaml");
  const rawFileContents = readFileSync(settingsYaml, "utf8");
  const fileContents = substituteEnvironmentVars(rawFileContents);
  const initialSettings = yaml.load(fileContents) ?? {};

  if (initialSettings.layout) {
    // support yaml list but old spec was object so convert to that
    // see https://github.com/gethomepage/homepage/issues/1546
    if (Array.isArray(initialSettings.layout)) {
      const layoutItems = initialSettings.layout;
      initialSettings.layout = {};
      layoutItems.forEach((i) => {
        const name = Object.keys(i)[0];
        initialSettings.layout[name] = i[name];
      });
    }
  }
  return initialSettings;
}
