import { Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Bell,
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  History,
  Search // Thêm icon Search
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "../data/useAppStore";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user: globalUser } = useAppStore();
  const isAdmin = globalUser?.role === "ADMIN";

  const menuItems = [
    { name: "Dự án", path: "/projects", icon: <FolderKanban size={20} /> },
    {
      name: "Lịch sử dự án",
      path: "/projects/history",
      icon: <History size={20} />,
    },
    ...(isAdmin ? [] : [{ name: "Công việc", path: "/tasks", icon: <CheckSquare size={20} /> }]),
    ...(isAdmin ? [{ name: "Tìm kiếm User", path: "/user-find", icon: <Search size={20} /> }] : []),
    { name: "Thông báo", path: "/notifications", icon: <Bell size={20} /> },
  ];

  const handleLogout = () => {
    sessionStorage.clear();
    toast.success("Đã đăng xuất");
    navigate("/login");
  };

  const checkIsActive = (path: string) => {
    if (path === "/projects") {
      return (
        location.pathname === "/projects" ||
        (location.pathname.startsWith("/projects/") &&
          !location.pathname.startsWith("/projects/history"))
      );
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`bg-white border-r border-gray-100 flex flex-col transition-all duration-300 relative ${isCollapsed ? "w-20" : "w-64"}`}
    >
      {/* Nút thu gọn */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-10 bg-white border border-gray-100 rounded-full p-1 shadow-md hover:text-[#3182CE] transition-colors z-10"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Logo Area */}
      <div className="p-6 mb-4">
        <div
          className={`flex items-center gap-3 text-[#3182CE] ${isCollapsed ? "justify-center" : ""}`}
        >
          <div className="bg-[#3182CE] text-white p-2 rounded-xl shadow-lg shadow-blue-200">
            <LayoutDashboard size={24} />
          </div>
          {!isCollapsed && (
            <span className="font-black text-xl tracking-tight text-gray-800">
              GEMINI<span className="text-[#3182CE]">TASKS</span>
            </span>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = checkIsActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                isActive
                  ? "bg-blue-50 text-[#3182CE]"
                  : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              } ${isCollapsed ? "justify-center" : ""}`}
              title={isCollapsed ? item.name : ""}
            >
              {item.icon}
              {!isCollapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile & Logout */}
      <div className="p-4 border-t border-gray-50 space-y-2">
        <div
          className={`flex items-center gap-3 px-4 py-2 ${isCollapsed ? "justify-center" : ""}`}
        >
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <User size={18} />
          </div>
          {!isCollapsed && (
            <span className="text-sm font-bold text-gray-700 truncate">
              Hồ sơ của tôi
            </span>
          )}
        </div>
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all bg-red-50 text-red-600 border border-red-100 shadow-sm hover:bg-red-500 hover:text-white ${isCollapsed ? "justify-center" : ""}`}
          title={isCollapsed ? "Đăng xuất" : ""}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </aside>
  );
}