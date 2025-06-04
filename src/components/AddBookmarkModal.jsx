// components/AddBookmarkModal.jsx
// 添加书签的模态框组件
import React from 'react';

const AddBookmarkModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center">
      <div className="bg-white p-8 rounded shadow-md">
        <h2 className="text-xl font-bold mb-4">添加书签</h2>
        {/* 输入框和按钮等内容 */}
        <button
          className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          onClick={onClose}
        >
          取消
        </button>
      </div>
    </div>
  );
};

export default AddBookmarkModal;