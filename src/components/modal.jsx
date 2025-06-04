// src/components/modal.jsx
import { useEffect } from 'react';

/**
 * 通用模态框组件，用于显示弹窗内容并阻止背景交互
 * 
 * @param {Object} props - 组件属性
 * @param {boolean} props.isOpen - 控制模态框是否显示的状态
 * @param {Function} props.onClose - 关闭模态框的回调函数
 * @param {string} props.title - 模态框标题
 * @param {ReactNode} props.children - 模态框内容
 */
const Modal = ({ isOpen, onClose, title, children }) => {
  // 监听模态框显示状态，控制背景滚动
  useEffect(() => {
    // 模态框显示时阻止背景滚动
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } 
    // 模态框隐藏时恢复背景滚动
    else {
      document.body.style.overflow = '';
    }
    
    // 组件卸载时恢复背景滚动，防止内存泄漏
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]); // 仅在isOpen状态变化时执行副作用

  // 模态框未激活时不渲染任何内容
  if (!isOpen) return null;

  return (
    // 模态框背景层：覆盖整个视口，点击可关闭
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* 模态框内容容器：居中显示，带过渡动画和阴影 */}
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4 transform transition-all duration-300 scale-100 opacity-100"
        onClick={(e) => e.stopPropagation()} // 阻止点击内容区域时关闭模态框
      >
        {/* 模态框头部：包含标题和关闭按钮 */}
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <i className="fa fa-times" /> {/* Font Awesome关闭图标 */}
          </button>
        </div>
        
        {/* 模态框主体内容：通过children属性传递 */}
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

export default Modal;