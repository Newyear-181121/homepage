// src/components/bookmarks/AddBookmarkModal.jsx
import { useState } from 'react';
import Modal from 'components/modal';
import { isValidUrl } from 'utils/validators'; // 引入URL验证工具

/**
 * 添加书签模态框组件
 * 
 * @param {Object} props - 组件属性
 * @param {boolean} props.isOpen - 控制模态框是否显示
 * @param {Function} props.onClose - 关闭模态框的回调函数
 * @param {Function} props.onSubmit - 提交书签数据的回调函数
 * @param {Object} props.initialValues - 初始表单值
 * @param {string} props.initialValues.group - 初始分组名称
 * @param {string} props.initialValues.name - 初始书签名称
 * @param {string} props.initialValues.abbr - 初始缩写
 * @param {string} props.initialValues.href - 初始链接URL
 * @param {Array<string>} props.existingGroups - 已有的分组名称数组
 */
const AddBookmarkModal = ({ isOpen, onClose, onSubmit, initialValues = {}, existingGroups = [] }) => {
  // 管理表单数据的状态
  const [bookmark, setBookmark] = useState(initialValues);
  // 管理表单验证错误信息的状态
  const [error, setError] = useState('');
  // 管理是否选择新分组的状态
  const [isNewGroup, setIsNewGroup] = useState(false);

  /**
   * 处理表单输入变化
   * @param {Event} e - 输入事件对象
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookmark((prev) => ({ ...prev, [name]: value }));
    if (name === 'group' && !existingGroups.includes(value)) {
      setIsNewGroup(true);
    } else {
      setIsNewGroup(false);
    }
  };

  /**
   * 处理表单提交
   * 1. 验证表单数据
   * 2. 调用外部提交回调
   * 3. 处理提交结果和错误
   */
  const handleSubmit = async () => {
    // 前端验证：检查必填字段
    if (!bookmark.group) {
      return setError('请输入分组名称');
    }
    if (!bookmark.name) {
      return setError('请输入书签名称');
    }
    if (!bookmark.href) {
      return setError('请输入链接');
    }
    // 验证URL格式
    if (!isValidUrl(bookmark.href)) {
      return setError('无效的URL格式');
    }

    try {
      // 清除之前的错误信息
      setError('');
      // 调用外部提交函数，传递表单数据
      await onSubmit(bookmark);
      // 提交成功后关闭模态框
      onClose();
    } catch (error) {
      // 处理提交过程中发生的错误
      setError(error.message || '添加书签失败');
    }
  };

  return (
    <Modal 
      isOpen={isOpen}
      onClose={onClose}
      title="添加新书签"
    >
      <div className="p-6">
        {/* 错误信息显示区域 */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        {/* 分组选择/输入字段 */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" for="group">
            分组名称
          </label>
          <select
            id="group"
            name="group"
            value={bookmark.group}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          >
            <option value="">请选择或输入新分组</option>
            {existingGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
            {isNewGroup && (
              <option value={bookmark.group}>
                {bookmark.group} (新分组)
              </option>
            )}
          </select>
          {isNewGroup && (
            <input
              type="text"
              id="group"
              name="group"
              placeholder="请输入新分组名称"
              value={bookmark.group}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary mt-2"
            />
          )}
        </div>
        
        {/* 书签名称输入字段 */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" for="name">
            书签名称
          </label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="请输入书签名称"
            value={bookmark.name}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          />
        </div>
        
        {/* 缩写输入字段 */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" for="abbr">
            缩写
          </label>
          <input
            type="text"
            id="abbr"
            name="abbr"
            placeholder="请输入缩写"
            value={bookmark.abbr}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          />
        </div>
        
        {/* URL链接输入字段 */}
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" for="href">
            链接
          </label>
          <input
            type="text"
            id="href"
            name="href"
            placeholder="请输入URL链接"
            value={bookmark.href}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          />
        </div>
        
        {/* 操作按钮区域 */}
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/80 transition-colors flex items-center"
          >
            <i className="fa fa-check mr-2" /> 保存
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AddBookmarkModal;