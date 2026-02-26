import { MdRefresh } from "react-icons/md";

/**
 * 重新验证组件
 * 
 * 提供一个刷新按钮，点击后会调用 `/api/revalidate` 接口
 * 如果接口返回成功状态，则自动刷新当前页面
 * 
 * @returns {JSX.Element} 返回一个包含刷新图标的可点击元素
 */
export default function Revalidate() {
  const revalidate = () => {
    fetch("/api/revalidate").then((res) => {
      if (res.ok) {
        window.location.reload();
      }
    });
  };

  return (
    <div id="revalidate" className="rounded-full flex align-middle self-center mr-3">
      <MdRefresh onClick={() => revalidate()} className="text-theme-800 dark:text-theme-200 w-6 h-6 cursor-pointer" />
    </div>
  );
}
