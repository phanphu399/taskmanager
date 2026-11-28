import { useState, useEffect, useRef } from "react";
import {
  X,
  Bell,
  Check,
  Trash2,
  CheckCheck,
  BriefcaseBusiness,
  ListTodo,
  Clock,
  Info,
  AlertTriangle,
} from "lucide-react";
import { Notification } from "../../types";
import { useNavigate } from "react-router";
import api from "../../service/api";
import toast from "react-hot-toast";

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onNotificationsChange?: (notifications: Notification[]) => void;
}

const TYPE_CONFIG: Record<
  string,
  {
    icon: React.ReactNode;
    label: string;
    accent: string;
    iconBg: string;
    iconColor: string;
  }
> = {
  PROJECT: {
    icon: <BriefcaseBusiness size={15} />,
    label: "Dự án",
    accent: "border-blue-500",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  TASK: {
    icon: <ListTodo size={15} />,
    label: "Công việc",
    accent: "border-violet-500",
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
  },
  DEADLINE: {
    icon: <AlertTriangle size={15} />,
    label: "Nhắc hạn",
    accent: "border-red-500",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
  },
  SYSTEM: {
    icon: <Info size={15} />,
    label: "Hệ thống",
    accent: "border-slate-400",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-500",
  },
};

const getConfig = (type?: string) =>
  TYPE_CONFIG[type ?? ""] ?? TYPE_CONFIG.SYSTEM;

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} ngày trước`;
  return new Date(dateStr).toLocaleDateString("vi-VN");
};

const parseMessage = (message: string, referenceName?: string) => {
  return message.replace(/^[\p{Emoji}\s]+/u, "").trim();
};

export function NotificationPanel({
  isOpen,
  onClose,
  notifications,
  onNotificationsChange,
}: NotificationPanelProps) {
  const navigate = useNavigate();
  const [items, setItems] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");
  const [timeFilter, setTimeFilter] = useState<"ALL" | "DAY" | "WEEK" | "MONTH">("ALL");
  const [hoverId, setHoverId] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setItems(notifications);
  }, [notifications]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const syncUp = (next: Notification[]) => {
    setItems(next);
    onNotificationsChange?.(next);
  };

  const handleRead = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      syncUp(items.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch { /* silent */ }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      syncUp(items.filter((n) => n.id !== id));
    } catch {
      toast.error("Lỗi khi xóa thông báo");
    }
  };

  const handleReadAll = async () => {
    const hasUnread = items.some((n) => !n.read);
    if (!hasUnread) return;
    try {
      await api.put("/notifications/read-all");
      syncUp(items.map((n) => ({ ...n, read: true })));
      toast.success("Đã đánh dấu tất cả đã đọc");
    } catch {
      toast.error("Lỗi cập nhật");
    }
  };

  const handleClick = async (notif: Notification) => {
    if (!notif.read) {
      try {
        await api.put(`/notifications/${notif.id}/read`);
        syncUp(items.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
      } catch { /* silent */ }
    }
    onClose();
    
    if (notif.type === "PROJECT" && notif.referenceId) {
      navigate(`/projects/${notif.referenceId}`);
    } else if ((notif.type === "TASK" || notif.type === "DEADLINE") && notif.referenceId) {
      navigate(`/tasks`, { state: { openTaskId: notif.referenceId } });
    }
  };

  const isThisWeek = (date: Date) => {
    const now = new Date();
    const diff = now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1);
    const startOfWeek = new Date(now.setDate(diff));
    startOfWeek.setHours(0,0,0,0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23,59,59,999);
    return date >= startOfWeek && date <= endOfWeek;
  };

  const displayed = items.filter((n) => {
    if (filter === "UNREAD" && n.read) return false;
    
    if (timeFilter !== "ALL" && n.createdAt) {
      const date = new Date(n.createdAt);
      const now = new Date();
      if (timeFilter === "DAY" && date.toDateString() !== now.toDateString()) return false;
      if (timeFilter === "WEEK" && !isThisWeek(date)) return false;
      if (timeFilter === "MONTH" && (date.getMonth() !== now.getMonth() || date.getFullYear() !== now.getFullYear())) return false;
    }
    return true;
  });

  const unreadCount = items.filter((n) => !n.read).length;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[60]" onClick={onClose} />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed right-4 top-[84px] w-[420px] max-h-[calc(100vh-100px)] bg-white rounded-2xl shadow-2xl border border-slate-200 z-[70] flex flex-col overflow-hidden animate-in slide-in-from-top-2 duration-200"
        style={{
          boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
        }}
      >
        {/* HEADER */}
        <div className="px-5 pt-5 pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center">
                <Bell size={15} className="text-white" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 leading-none">
                  Thông báo
                </h3>
                {unreadCount > 0 && (
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {unreadCount} chưa đọc
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleReadAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Đánh dấu tất cả đã đọc"
                >
                  <CheckCheck size={14} /> Đọc hết
                </button>
              )}
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Filter pills & Time Select */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(["ALL", "UNREAD"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    filter === f
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {f === "ALL"
                    ? `Tất cả`
                    : `Chưa đọc${unreadCount > 0 ? ` (${unreadCount})` : ""}`}
                </button>
              ))}
            </div>
            
            {/* Bộ lọc thời gian */}
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
            >
              <option value="ALL">Mọi lúc</option>
              <option value="DAY">Hôm nay</option>
              <option value="WEEK">Tuần này</option>
              <option value="MONTH">Tháng này</option>
            </select>
          </div>
        </div>

        {/* LIST */}
        <div className="flex-1 overflow-y-auto">
          {displayed.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                <Bell size={22} className="text-slate-300" />
              </div>
              <p className="text-sm font-bold text-slate-500">
                Không tìm thấy thông báo nào
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Vui lòng thay đổi bộ lọc để xem thêm.
              </p>
            </div>
          ) : (
            <div className="py-2">
              {displayed.map((notif, idx) => {
                const cfg = getConfig(notif.type);
                const isHover = hoverId === notif.id;
                const isFirst = idx === 0;

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleClick(notif)}
                    onMouseEnter={() => setHoverId(notif.id)}
                    onMouseLeave={() => setHoverId(null)}
                    className={`relative flex gap-3 px-5 py-4 cursor-pointer transition-all border-l-2 ${
                      !notif.read
                        ? `${cfg.accent} bg-blue-50/30 hover:bg-blue-50/60`
                        : "border-transparent hover:bg-slate-50"
                    } ${!isFirst ? "border-t border-t-slate-50" : ""}`}
                  >
                    {/* Icon */}
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${cfg.iconBg} ${cfg.iconColor}`}
                    >
                      {cfg.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 mb-1">
                        {/* Type badge */}
                        <span
                          className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${cfg.iconBg} ${cfg.iconColor}`}
                        >
                          {cfg.label}
                        </span>
                        {/* Unread dot */}
                        {!notif.read && (
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                        )}
                      </div>

                      {/* Message – highlight referenceName */}
                      <p
                        className={`text-[13px] leading-snug mb-1.5 ${!notif.read ? "font-semibold text-slate-900" : "text-slate-600"}`}
                      >
                        {parseMessage(notif.message, notif.referenceName)}
                      </p>

                      {/* Reference name highlight */}
                      {notif.referenceName && (
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <div
                            className={`w-1 h-1 rounded-full ${cfg.iconColor.replace("text-", "bg-")}`}
                          />
                          <span
                            className={`text-[11px] font-bold truncate max-w-[220px] ${cfg.iconColor}`}
                          >
                            {notif.referenceName}
                          </span>
                        </div>
                      )}

                      {/* Time */}
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock size={10} />
                        <span>
                          {notif.createdAt
                            ? timeAgo(notif.createdAt)
                            : "Vừa xong"}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons – hiện khi hover */}
                    <div
                      className={`flex flex-col gap-1 shrink-0 transition-opacity ${isHover ? "opacity-100" : "opacity-0"}`}
                    >
                      {!notif.read && (
                        <button
                          onClick={(e) => handleRead(e, notif.id)}
                          className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 text-slate-400 rounded-lg transition-colors"
                          title="Đánh dấu đã đọc"
                        >
                          <Check size={13} strokeWidth={2.5} />
                        </button>
                      )}
                      <button
                        onClick={(e) => handleDelete(e, notif.id)}
                        className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-500 text-slate-400 rounded-lg transition-colors"
                        title="Xóa thông báo"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}
        {items.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 shrink-0">
            <button
              onClick={() => {
                onClose();
                navigate("/notifications");
              }}
              className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors py-1"
            >
              Xem tất cả trong trang Thông báo →
            </button>
          </div>
        )}
      </div>
    </>
  );
}