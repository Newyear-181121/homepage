/* eslint-disable no-console */
import { format as utilFormat } from "node:util";

import winston from "winston";

import checkAndCopyConfig, { CONF_DIR, getSettings } from "utils/config/config";

let winstonLogger;

function combineMessageAndSplat() {
  return {
    // eslint-disable-next-line no-unused-vars
    transform: (info, opts) => {
      // combine message and args if any
      // eslint-disable-next-line no-param-reassign
      info.message = utilFormat(info.message, ...(info[Symbol.for("splat")] || []));
      return info;
    },
  };
}

function messageFormatter(logInfo) {
  if (logInfo.label) {
    if (logInfo.stack) {
      return `[${logInfo.timestamp}] ${logInfo.level}: <${logInfo.label}> ${logInfo.stack}`;
    }
    return `[${logInfo.timestamp}] ${logInfo.level}: <${logInfo.label}> ${logInfo.message}`;
  }

  if (logInfo.stack) {
    return `[${logInfo.timestamp}] ${logInfo.level}: ${logInfo.stack}`;
  }
  return `[${logInfo.timestamp}] ${logInfo.level}: ${logInfo.message}`;
}

function getConsoleLogger() {
  return new winston.transports.Console({
    format: winston.format.combine(
      winston.format.errors({ stack: true }),
      combineMessageAndSplat(),
      winston.format.timestamp(),
      winston.format.colorize(),
      winston.format.printf(messageFormatter),
    ),
    handleExceptions: true,
    handleRejections: true,
  });
}

function getFileLogger() {
  const settings = getSettings();
  const logpath = settings.logpath || CONF_DIR;

  return new winston.transports.File({
    format: winston.format.combine(
      winston.format.errors({ stack: true }),
      combineMessageAndSplat(),
      winston.format.timestamp(),
      winston.format.printf(messageFormatter),
    ),
    filename: `${logpath}/logs/homepage.log`,
    handleExceptions: true,
    handleRejections: true,
  });
}

/**
 * 初始化日志系统
 * 该函数首先检查并复制配置文件，然后根据环境变量设置日志目标
 * 最后，它创建一个winston日志记录器，并配置它以使用适当的日志传输
 */
function init() {
  // 检查并复制配置文件，初始化配置过程
  checkAndCopyConfig("settings.yaml");
  // 从环境变量中获取日志目标设置，如果没有设置，则默认为"both"
  const configuredTargets = process.env.LOG_TARGETS || "both";
  // 初始化日志传输数组
  const loggingTransports = [];

  // 根据配置的目标类型，添加相应的日志传输
  switch (configuredTargets) {
    case "both":
      // 如果目标是"both"，则同时添加控制台日志和文件日志
      loggingTransports.push(getConsoleLogger(), getFileLogger());
      break;
    case "stdout":
      // 如果目标是"stdout"，则只添加控制台日志
      loggingTransports.push(getConsoleLogger());
      break;
    case "file":
      // 如果目标是"file"，则只添加文件日志
      loggingTransports.push(getFileLogger());
      break;
    default:
      // 如果目标类型不明确，默认行为是同时添加控制台日志和文件日志
      loggingTransports.push(getConsoleLogger(), getFileLogger());
  }

  // 创建winston日志记录器，使用适当的日志级别和之前配置的日志传输
  // 设置默认日志等级。
  winstonLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || "debug",
    transports: loggingTransports,
  });

  // 修改控制台日志机制，使其使用我们定义的日志记录器
  const consoleMethods = ["log", "debug", "info", "warn", "error"];
  consoleMethods.forEach((method) => {
    // 根据方法名，将控制台日志方法重定向到winston日志记录器
    switch (method) {
      case "log":
        // 特别处理"log"方法，使其调用winston的"info"级别
        console[method] = winstonLogger.info.bind(winstonLogger);
        break;
      default:
        // 对于其他方法，直接绑定到winston的相应方法
        console[method] = winstonLogger[method].bind(winstonLogger);
        break;
    }
  });

  winstonLogger.child('init').info('Logger initialized ------- 日志初始化完成！！');
}

const loggers = {};

/**
 * 创建一个带有特定标签的logger实例
 * 
 * 本函数旨在提供一种方式，来根据提供的标签创建并返回一个logger实例
 * 它首先检查是否已经初始化了winstonLogger，如果没有，则调用init函数进行初始化
 * 接着，它检查loggers对象中是否已经存在相同标签的logger实例
 * 如果不存在，则通过winstonLogger的child方法创建一个新的logger实例，并将其存储在loggers对象中
 * 最后，返回对应的logger实例
 * 
 * @param {string} label - 用于标识logger实例的标签
 * @returns {Object} - 返回一个带有特定标签的logger实例
 */
export default function createLogger(label) {
  if (!winstonLogger) {
    init();
  }

  if (!loggers[label]) {
    loggers[label] = winstonLogger.child({ label });
  }

  loggers[label].debug(`创建日志标签: ${label}成功`);
  return loggers[label];
}
