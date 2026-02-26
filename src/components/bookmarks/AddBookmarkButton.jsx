// 添加书签按钮组件
// src/components/bookmarks/AddBookmarkButton.jsx
import { useCallback } from 'react';



/**
 * 添加书签按钮组件
 * @param {Function} onAddBookmark - 点击按钮时触发的回调函数
 * @returns {JSX.Element} 返回一个带有添加图标和"添加书签"文字的按钮
 * 这段代码定义了一个名为 `AddBookmarkButton` 的 React 函数组件，用于实现一个添加书签的按钮功能。具体解释如下：

    1. **组件定义**：  
      - 组件接收一个 `onAddBookmark` 的函数作为 props，用于处理点击按钮时的逻辑。

    2. **`handleClick` 函数**：  
      - 使用 `useCallback` 包装，避免不必要的重新创建函数，依赖项为 `onAddBookmark`。
      - 点击按钮时调用传入的 `onAddBookmark` 函数。

    3. **按钮的 JSX 结构**：  
      - 按钮的 `onClick` 事件绑定到 `handleClick` 函数。
      - 按钮的样式通过 `className` 设置，包括背景色、悬停效果、字体样式、圆角、阴影等。
      - 按钮内部包含一个图标（`<i className="fa fa-plus mr-2" />`）和文本“添加书签”。

    4. **图标**：  
      - 使用了 Font Awesome 的图标（`fa fa-plus`），表示“添加”操作。

    5. **功能总结**：  
      - 这是一个可复用的按钮组件，点击时会触发传入的 `onAddBookmark` 函数，用于添加书签操作。
 * 
 */
const AddBookmarkButton = ({ onAddBookmark }) => {
  const handleClick = useCallback(() => {
    onAddBookmark();
  }, [onAddBookmark]);

  return (
    <button 
      onClick={handleClick}
      className="bg-primary hover:bg-primary/80 text-white font-bold py-2 px-4 rounded-md transition-all duration-300 flex items-center shadow-md hover:shadow-lg"
    >
      <i className="fa fa-plus mr-2" /> 添加书签
    </button>
  );
};

export default AddBookmarkButton;