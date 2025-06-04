
/**
 * 获取调用堆栈跟踪信息
 * 
 * 该函数通过创建一个错误对象并捕获当前的堆栈跟踪信息，然后返回这些信息
 * 主要用于调试目的，当被调用时，它能够捕获到调用序列的信息，并以字符串形式返回
 * 
 * @returns {string} 堆栈跟踪信息的字符串表示
 */
export default function getStackTrace() {
    // 创建一个空对象，用于存储错误堆栈跟踪信息
    var obj = {};
    
    // 使用Error.captureStackTrace方法捕获当前堆栈跟踪信息
    // 第一个参数是用于存储堆栈跟踪信息的对象，第二个参数是当前函数，以便捕获到正确的调用信息
    Error.captureStackTrace(obj, getStackTrace);
    
    // 返回堆栈跟踪信息，该信息提供了关于调用序列的详细数据
    return obj.stack;
  };