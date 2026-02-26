/* eslint-disable no-console */
import { promises as fs } from "fs";
import path from "path";
import createLogger from "utils/logger";

import yaml from "js-yaml";

import checkAndCopyConfig, { getSettings, substituteEnvironmentVars, CONF_DIR } from "utils/config/config";
import {
  servicesFromConfig,
  servicesFromDocker,
  cleanServiceGroups,
  servicesFromKubernetes,
} from "utils/config/service-helpers";
import { cleanWidgetGroups, widgetsFromConfig } from "utils/config/widget-helpers";

/**
 * Compares services by weight then by name.
 */
function compareServices(service1, service2) {
  const comp = service1.weight - service2.weight;
  if (comp !== 0) {
    return comp;
  }
  return service1.name.localeCompare(service2.name);
}

/**
 * 异步获取书签响应
 * 此函数负责从bookmarks.yaml文件中加载书签信息，并根据配置文件中的布局设置对书签进行排序和返回
 * 
 * @returns {Promise<Array>} 返回一个Promise，解析为包含书签信息的数组如果bookmarks.yaml不存在或为空，则返回空数组
 */
export async function bookmarksResponse() {
  // 创建一个名为"bookmarks"的日志记录器，用于记录书签加载过程中的调试信息
  let logger;
  logger = createLogger("bookmarks");
  logger.debug("【002】Loading bookmarks.yaml -- 开始加载书签信息");

  // 检查并复制bookmarks.yaml配置文件
  checkAndCopyConfig("bookmarks.yaml");

  // 构建bookmarks.yaml文件的完整路径
  const bookmarksYaml = path.join(CONF_DIR, "bookmarks.yaml");

  // 异步读取文件内容，并处理环境变量替换
  const rawFileContents = await fs.readFile(bookmarksYaml, "utf8");
  const fileContents = substituteEnvironmentVars(rawFileContents);

  // 解析YAML文件内容为JavaScript对象
  const bookmarks = yaml.load(fileContents);

  // 如果bookmarks为空或解析失败，则返回空数组
  if (!bookmarks) return [];

  let initialSettings;

  try {
    // 尝试异步获取配置信息
    initialSettings = await getSettings();
  } catch (e) {
    // 如果加载settings.yaml失败，则记录错误并使用空对象作为初始设置
    console.error("Failed to load settings.yaml, please check for errors");
    if (e) console.error(e.toString());
    initialSettings = {};
  }
  logger.debug("【003】配置文件信息是：", initialSettings);

  // 将YAML对象转换为易于处理的JavaScript数组结构
  const bookmarksArray = bookmarks.map((group) => ({
    name: Object.keys(group)[0],
    bookmarks: group[Object.keys(group)[0]].map((entries) => ({
      name: Object.keys(entries)[0],
      ...entries[Object.keys(entries)[0]][0],
    })),
  }));

  // 分别存储已排序和未排序的书签组
  const sortedGroups = [];
  const unsortedGroups = [];

  // 获取配置文件中定义的布局名称列表，如果存在的话
  const definedLayouts = initialSettings.layout ? Object.keys(initialSettings.layout) : null;

  // 根据布局设置对书签组进行排序
  bookmarksArray.forEach((group) => {
    if (definedLayouts) {
      const layoutIndex = definedLayouts.findIndex((layout) => layout === group.name);
      if (layoutIndex > -1) sortedGroups[layoutIndex] = group;
      else unsortedGroups.push(group);
    } else {
      unsortedGroups.push(group);
    }
  });

  // 合并已排序和未排序的书签组，并返回
  return [...sortedGroups.filter((g) => g), ...unsortedGroups];
}

/**
 * 获取并处理配置中的小部件组数据
 * @async
 * @returns {Promise<Array>} 返回处理后的有效小部件组数组，若出错则返回空数组
 * @throws 当widgets.yaml配置读取失败时会打印错误日志
 */
export async function widgetsResponse() {
  let configuredWidgets;

  try {
    configuredWidgets = cleanWidgetGroups(await widgetsFromConfig());
  } catch (e) {
    console.error("Failed to load widgets, please check widgets.yaml for errors or remove example entries.");
    if (e) console.error(e);
    configuredWidgets = [];
  }

  return configuredWidgets;
}

/**
 * 异步获取服务响应
 * 本函数旨在汇总并整理来自不同来源的服务信息，包括Docker、Kubernetes和配置文件中的服务
 * 它会处理和合并这些信息，并根据需要对合并后的服务组进行排序
 * 最终返回一个排序后的服务数组，数组中的每个元素代表一个服务组
 * @returns {Promise<Array>} 合并并排序后的服务组数组
 */
export async function servicesResponse() {
  let discoveredDockerServices; // 用于存储发现的Docker服务
  let discoveredKubernetesServices; // 用于存储发现的Kubernetes服务
  let configuredServices; // 用于存储配置文件中的服务
  let initialSettings; // 用于存储初始设置

  // 尝试从Docker发现服务
  try {
    discoveredDockerServices = cleanServiceGroups(await servicesFromDocker());
    if (discoveredDockerServices?.length === 0) {
      console.debug("No containers were found with homepage labels.");
    }
  } catch (e) {
    console.error("Failed to discover services, please check docker.yaml for errors or remove example entries.");
    if (e) console.error(e.toString());
    discoveredDockerServices = [];
  }

  // 尝试从Kubernetes发现服务
  try {
    discoveredKubernetesServices = cleanServiceGroups(await servicesFromKubernetes());
  } catch (e) {
    console.error("Failed to discover services, please check kubernetes.yaml for errors or remove example entries.");
    if (e) console.error(e.toString());
    discoveredKubernetesServices = [];
  }

  // 尝试从配置文件中加载服务
  try {
    configuredServices = cleanServiceGroups(await servicesFromConfig());
  } catch (e) {
    console.error("Failed to load services.yaml, please check for errors");
    if (e) console.error(e.toString());
    configuredServices = [];
  }

  // 尝试加载设置
  try {
    initialSettings = await getSettings();
  } catch (e) {
    console.error("Failed to load settings.yaml, please check for errors");
    if (e) console.error(e.toString());
    initialSettings = {};
  }

  // 合并所有服务组的名称，并去除重复
  const mergedGroupsNames = [
    ...new Set(
      [
        discoveredDockerServices.map((group) => group.name),
        discoveredKubernetesServices.map((group) => group.name),
        configuredServices.map((group) => group.name),
      ].flat(),
    ),
  ];

  // 用于存储排序后的服务组
  const sortedGroups = [];
  // 用于存储未排序的或无法排序的服务组
  const unsortedGroups = [];
  // 获取已定义的布局，如果有的话
  const definedLayouts = initialSettings.layout ? Object.keys(initialSettings.layout) : null;

  // 遍历合并后的服务组名称列表
  mergedGroupsNames.forEach((groupName) => {
    // 从Docker、Kubernetes和配置文件中找到对应的服务组
    const discoveredDockerGroup = discoveredDockerServices.find((group) => group.name === groupName) || {
      services: [],
    };
    const discoveredKubernetesGroup = discoveredKubernetesServices.find((group) => group.name === groupName) || {
      services: [],
    };
    const configuredGroup = configuredServices.find((group) => group.name === groupName) || { services: [] };

    // 合并这些服务组，并按服务名称排序
    const mergedGroup = {
      name: groupName,
      services: [...discoveredDockerGroup.services, ...discoveredKubernetesGroup.services, ...configuredGroup.services]
        .filter((service) => service)
        .sort(compareServices),
    };

    // 如果有定义的布局，根据布局对服务组进行排序
    if (definedLayouts) {
      const layoutIndex = definedLayouts.findIndex((layout) => layout === mergedGroup.name);
      if (layoutIndex > -1) sortedGroups[layoutIndex] = mergedGroup;
      else unsortedGroups.push(mergedGroup);
    } else {
      unsortedGroups.push(mergedGroup);
    }
  });

  // 返回排序后的服务组数组
  return [...sortedGroups.filter((g) => g), ...unsortedGroups];
}
