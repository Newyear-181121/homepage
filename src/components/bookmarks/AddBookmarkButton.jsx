// 添加书签按钮组件
// src/components/bookmarks/AddBookmarkButton.jsx
import { useCallback } from 'react';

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