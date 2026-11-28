import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router";
import {
  LayoutDashboard, FolderKanban, CheckSquare, Users, Bell,
  Settings, Menu, X, LogOut, ChevronRight, History, Search
} from "lucide-react";
import { NotificationPanel } from "./NotificationPanel";
import api from "../../service/api";
import { useAppStore } from "../data/useAppStore";
import { Notification, Project, Task, User } from "../../types";

export default function GlobalLayout() {
  const navigate = useNavigate();
  const loc = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  const setGlobalData = useAppStore((s) => s.setGlobalData);
  const globalUser = useAppStore((s) => s.user);

  const fetchInitialData = useCallback(async () => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      let projRes, taskRes, userRes, notifRes;

      try { projRes = await api.get("/projects"); } catch { projRes = { data: { data: [] } }; }
      try { taskRes = await api.get("/tasks"); } catch { taskRes = { data: { data: [] } }; }
      try { userRes = await api.get("/users"); } catch { userRes = { data: { data: [] } }; }
      try { notifRes = await api.get("/notifications"); } catch { notifRes = { data: { data: [] } }; }

      const notifData: Notification[] = notifRes.data?.data ?? [];
      setNotifications(notifData);
      setUnreadCount(notifData.filter((n) => !n.read).length);

      const allProjects: Project[] = projRes.data?.data ?? [];
      const allTasks: Task[] = taskRes.data?.data ?? [];
      const allUsers: User[] = userRes.data?.data ?? [];

      let auth: any = null;
      try {
        const raw = sessionStorage.getItem("user");
        if (raw && raw !== "undefined") auth = JSON.parse(raw);
      } catch { /* ignore */ }

      const currentUserId = auth?.userID ? String(auth.userID) : null;
      const fullUser = currentUserId ? (allUsers.find((u) => String(u.id) === currentUserId) ?? null) : null;

      const myAllTasks = currentUserId ? allTasks.filter((t) => String(t.assignedTo?.id) === currentUserId) : [];
      const myActiveTasks = myAllTasks.filter((t) => t.status !== "DONE" && t.status !== "CANCEL");
      const myProjects = currentUserId ? allProjects.filter((p) => String(p.owner?.id) === currentUserId) : [];

      setGlobalData({
        user: fullUser ?? {
          id: parseInt(auth?.userID ?? "0"),
          username: auth?.username ?? "Guest",
          role: auth?.role ?? "USER",
          avatarURL: auth?.avatarURL,
        },
        userTasks: myActiveTasks,
        allProjects: allProjects, 
        allUsers: allUsers,
        stats: {
          totalProjects: allProjects.length,
          Mytasks: myActiveTasks.length,
          MycompletedTasks: myAllTasks.filter((t) => t.status === "DONE").length,
          totalMembers: allUsers.length,
          myProjects: myProjects.length,
        },
      });
    } catch (err: any) {
      setInitError(err?.message || "Lỗi không xác định");
    } finally {
      setInitLoading(false);
    }
  }, [navigate, setGlobalData]); 

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleNotificationsChange = (updated: Notification[]) => {
    setNotifications(updated);
    setUnreadCount(updated.filter((n) => !n.read).length);
  };

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/projects", label: "Dự án", icon: FolderKanban },
    { path: "/projects/history", label: "Lịch sử", icon: History },
    ...(globalUser?.role !== "ADMIN" ? [{ path: "/tasks", label: "Công việc", icon: CheckSquare }] : []),
    ...(globalUser?.role === "ADMIN"
      ? [{ path: "/members", label: "Nhân sự", icon: Users }]
      : []),
    ...(globalUser?.role === "ADMIN"
      ? [{ path: "/user-find", label: "Tìm kiếm User", icon: Search }]
      : []),
    { path: "/settings", label: "Cài đặt", icon: Settings },
  ];

  const checkIsActive = (p: string) => {
    if (p === "/projects")
      return (loc.pathname === "/projects" || (loc.pathname.startsWith("/projects/") && !loc.pathname.startsWith("/projects/history")));
    return loc.pathname === p || (p !== "/" && loc.pathname.startsWith(p));
  };

  const getPageTitle = () => {
    const active = [...navItems].sort((a, b) => b.path.length - a.path.length).find((i) => loc.pathname.startsWith(i.path));
    return active?.label ?? "Chi tiết";
  };

  if (initError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="bg-white rounded-2xl p-8 shadow-md border border-red-100 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <X size={28} className="text-red-500" />
          </div>
          <h2 className="text-xl font-black text-slate-800 mb-2">Lỗi tải dữ liệu</h2>
          <p className="text-slate-500 text-sm mb-1 font-medium">{initError}</p>
          <div className="flex gap-3 mt-6">
            <button onClick={() => { setInitError(null); setInitLoading(true); fetchInitialData(); }} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700">Thử lại</button>
            <button onClick={() => { sessionStorage.clear(); navigate("/login"); }} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200">Đăng xuất</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden text-slate-900">
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} bg-[#0F172A] text-slate-300 transition-all duration-300 flex flex-col z-30 shadow-xl shrink-0`}>
        <div className="p-6 h-20 border-b border-slate-800 flex items-center justify-between">
          {sidebarOpen && <span className="font-black text-xl tracking-tighter text-white">TASK<span className="text-blue-500">MAN</span></span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors">
            {sidebarOpen ? <X size={18} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} title={!sidebarOpen ? item.label : ""} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${checkIsActive(item.path) ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" : "hover:bg-slate-800 hover:text-white"}`}>
              <item.icon size={20} />
              {sidebarOpen && <span className="font-semibold text-sm">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={() => { sessionStorage.clear(); navigate("/login"); }} className="flex items-center gap-3 p-3 w-full bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-500/20 shadow-sm">
            <LogOut size={20} />
            {sidebarOpen && <span className="font-bold text-sm">Đăng xuất</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between z-20 shrink-0">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <span>Hệ thống</span><ChevronRight size={14} /><span className="text-slate-900 font-bold">{getPageTitle()}</span>
          </div>

          <div className="flex items-center gap-5">
            <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2.5 bg-slate-50 border border-slate-200 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all">
              <Bell size={20} />
              {unreadCount > 0 && <span className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] px-1.5 flex items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
            </button>

            <div className="h-8 w-px bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-none text-slate-800">{globalUser?.fullName || globalUser?.username || "..."}</p>
                <p className="text-[10px] font-black text-blue-600 uppercase mt-1 tracking-wider">{globalUser?.role}</p>
              </div>
              <img src={globalUser?.avatarURL || `https://ui-avatars.com/api/?name=${globalUser?.username || "?"}&background=0D8ABC&color=fff`} className="w-10 h-10 rounded-xl border border-slate-200 object-cover shadow-sm" alt="avatar" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto relative bg-[#F8FAFC]">
          {initLoading ? (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest animate-pulse">Đồng bộ dữ liệu...</span>
              </div>
            </div>
          ) : <Outlet />}
        </main>
      </div>

      <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} notifications={notifications} onNotificationsChange={handleNotificationsChange} />
    </div>
  );
}