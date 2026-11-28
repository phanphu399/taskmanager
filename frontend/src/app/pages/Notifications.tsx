import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import api from "../../service/api";
import {
  Bell,
  Check,
  Trash2,
  Clock,
  Inbox,
  Briefcase,
  ListTodo,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Notification } from "../../types";

const timeAgo = (dateString: string | undefined | null) => {
  if (!dateString) return "Vừa xong";
  const diffMs = new Date().getTime() - new Date(dateString).getTime();
  const diffMins = Math.round(diffMs / 60000);
  const diffHrs = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHrs / 24);
  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHrs < 24) return `${diffHrs} giờ trước`;
  return `${diffDays} ngày trước`;
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "PROJECT" | "TASK">(
    "ALL",
  );
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      const data = res.data?.data || [];
      setNotifications(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Không thể tải thông báo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      toast.success("Đã đánh dấu đọc");
    } catch {
      toast.error("Lỗi cập nhật.");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Đã xóa thông báo");
    } catch {
      toast.error("Lỗi khi xóa.");
    }
  };

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.read) {
      try {
        await api.put(`/notifications/${notif.id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
        );
      } catch (e) {
        console.error(e);
      }
    }
    
    if (notif.type === "PROJECT" && notif.referenceId) {
      navigate(`/projects/${notif.referenceId}`);
    } else if ((notif.type === "TASK" || notif.type === "DEADLINE") && notif.referenceId) {
      // QUAN TRỌNG: Truyền ID task qua state để trang Tasks nhận biết
      navigate("/tasks", { state: { openTaskId: notif.referenceId } });
    } else {
      toast("Thông báo này không có dữ liệu đính kèm.", { icon: "ℹ️" });
    }
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "UNREAD") return !n.read;
      if (filter === "PROJECT") return n.type === "PROJECT";
      if (filter === "TASK") return n.type === "TASK" || n.type === "DEADLINE";
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderIcon = (type: string | undefined) => {
    switch (type) {
      case "PROJECT":
        return <Briefcase size={18} className="text-blue-500" />;
      case "TASK":
        return <ListTodo size={18} className="text-orange-500" />;
      case "DEADLINE":
        return <AlertCircle size={18} className="text-red-500" />;
      default:
        return <Bell size={18} className="text-slate-400" />;
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-[1000px] mx-auto animate-in fade-in duration-500 text-slate-900 min-h-[85vh]">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Bell className="text-blue-600" /> Thông báo
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-2">
            Cập nhật những hoạt động mới nhất từ các dự án của bạn
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100 shrink-0 overflow-x-auto">
          {(["ALL", "UNREAD", "PROJECT", "TASK"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                filter === f
                  ? f === "UNREAD"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {
                {
                  ALL: "Tất cả",
                  UNREAD: "Chưa đọc",
                  PROJECT: "Dự án",
                  TASK: "Công việc",
                }[f]
              }
              {f === "UNREAD" && unreadCount > 0 && (
                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-bold animate-pulse uppercase tracking-widest text-sm">
            Đang tải dữ liệu...
          </div>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`relative flex flex-col sm:flex-row gap-4 p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                !n.read
                  ? "bg-blue-50/40 border-blue-200 hover:bg-blue-50/80 shadow-sm"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              {!n.read && (
                <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm" />
              )}

              <div className="shrink-0 mt-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm border ${!n.read ? "bg-white border-blue-100" : "bg-slate-50 border-slate-100"}`}
                >
                  {renderIcon(n.type)}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
                  <h3
                    className={`text-[15px] leading-snug ${!n.read ? "font-black text-slate-900" : "font-semibold text-slate-700"}`}
                  >
                    {n.message}
                  </h3>
                  <span className="text-xs font-bold text-slate-400 shrink-0 flex items-center gap-1">
                    <Clock size={12} /> {timeAgo(n.createdAt)}
                  </span>
                </div>
                {n.referenceName && (
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-2 bg-white px-2 py-1 rounded-md border border-slate-100 w-fit shadow-sm">
                    Nguồn: {n.referenceName}
                  </p>
                )}
              </div>

              <div className="shrink-0 flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-4 mt-2 sm:mt-0">
                {!n.read && (
                  <button
                    onClick={(e) => handleMarkAsRead(e, n.id)}
                    className="flex-1 sm:flex-none flex justify-center p-2 bg-white text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl transition-colors shadow-sm"
                    title="Đánh dấu đã đọc"
                  >
                    <CheckCircle2 size={18} />
                  </button>
                )}
                <button
                  onClick={(e) => handleDelete(e, n.id)}
                  className="flex-1 sm:flex-none flex justify-center p-2 bg-white text-red-500 hover:bg-red-600 hover:text-white border border-red-100 rounded-xl transition-colors shadow-sm"
                  title="Xóa thông báo"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-24 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200 shadow-sm flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Inbox size={32} className="text-slate-300" />
            </div>
            <p className="text-slate-800 font-black text-lg mb-1">
              Hộp thư trống
            </p>
            <p className="text-slate-500 text-sm font-medium">
              Bạn đã xem hết tất cả các thông báo.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}