// # 验证工具函数
// src/utils/validators.js
export const isValidUrl = (urlString) => {
  try {
    new URL(urlString);
    return true;
  } catch (error) {
    return false;
  }
};