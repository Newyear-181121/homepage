import classNames from "classnames";

import { columnMap } from "../../utils/layout/columns";

import Item from "components/bookmarks/item";

/**
 * 渲染书签列表的组件
 * 
 * 该组件接收书签数据和布局配置作为属性，渲染出相应的书签列表
 * 主要功能包括根据布局配置调整列表的显示方式，以及渲染每个书签项
 * 
 * @param {Object} props - 组件接收的属性对象
 * @param {Array} props.bookmarks - 书签数据数组，每个书签包含名称和链接等信息
 * @param {Object} props.layout - 列表的布局配置对象，包含样式和列数等信息
 * @returns {JSX.Element} - 返回渲染的书签列表组件
 */
export default function List({ bookmarks, layout }) {
  // 根据布局配置动态生成列表的CSS类名，决定列表是行式布局还是列式布局
  // 如果布局配置为行式，则生成相应的网格类名和列数相关的类名；否则默认为列式布局
  // 添加书签列表的公共类名，用于共享样式
  const listClassName = classNames(
    layout?.style === "row" ? `grid ${columnMap[layout?.columns]} gap-x-2` : "flex flex-col",
    "mt-3 bookmark-list",
  );

  // 映射并渲染每个书签项，为每个书签创建一个Item组件实例
  // 使用书签的名称和链接作为React关键键，以优化渲染性能
  const renderedBookmarks = bookmarks.map((bookmark) => (
    <Item key={`${bookmark.name}-${bookmark.href}`} bookmark={bookmark} />
  ));

  // 返回渲染的书签列表，包含动态生成的类名和渲染后的书签项
  return (
    <ul className={listClassName}>
      {renderedBookmarks}
    </ul>
  );
}
