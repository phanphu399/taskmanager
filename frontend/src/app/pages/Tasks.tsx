import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Search,
  Clock,
  CheckCircle2,
  Calendar,
  LayoutList,
  FolderKanban,
  SlidersHorizontal,
} from "lucide-react";
import api from "../../service/api";
import { useAppStore } from "../data/useAppStore";
import { TaskDetailsModal } from "../components/TaskDetailsModal";
import toast from "react-hot-toast";
import { Task, TaskStatus } from "../../types";

type FilterStatus = "ALL" | TaskStatus;

const getDeadlineStatus = (
  deadline: string | null | undefined,
  status: string,
) => {
  if (!deadline || status === "DONE" || status === "CANCEL") return "SAFE";
  const timeDiff = new Date(deadline).getTime() - new Date().getTime();
  if (timeDiff < 0) return "OVERDUE";
  if (timeDiff <= 24 * 60 * 60 * 1000) return "CRITICAL";
  if (timeDiff <= 48 * 60 * 60 * 1000) return "WARNING";
  return "SAFE";
};

// Trọng số độ ưu tiên
const priorityWeight: Record<string, number> = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

// Trọng số trạng thái (Ép task đang làm/cần làm lên đầu, hoàn thành xuống cuối)
const statusWeight: Record<string, number> = {
  IN_PROGRESS: 4,
  TO_DO: 3,
  IN_REVIEW: 2,
  DONE: 1,
  CANCEL: 0,
};

export default function Tasks() {
  const { user } = useAppStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  const location = useLocation();
  const navigate = useNavigate();

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tasks");
      const allTasks: Task[] = res.data?.data || [];

      const currentUserId = String(user?.id || user?.userID);
      const myTasks = allTasks.filter(
        (t) => String(t.assignedTo?.id) === currentUserId,
      );

      setTasks(myTasks);
    } catch (error) {
      console.error("Lỗi khi tải danh sách công việc:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, [user]);

  useEffect(() => {
    const openTaskId = location.state?.openTaskId;
    if (openTaskId && !loading) {
      const target = tasks.find((t) => String(t.id) === String(openTaskId));
      if (target) {
        setSelectedTask(target);
        navigate(location.pathname, { replace: true, state: {} });
      } else {
        api.get(`/tasks/${openTaskId}`).then((res) => {
          if (res.data?.data) {
            setSelectedTask(res.data.data);
          } else if (res.data && res.data.id) {
             setSelectedTask(res.data);
          }
        }).catch((err) => {
          console.error(err);
          toast.error("Không thể xem chi tiết công việc này (Có thể do quyền truy cập).");
        }).finally(() => {
           navigate(location.pathname, { replace: true, state: {} });
        });
      }
    }
  }, [location.state?.openTaskId, tasks, loading, navigate, location.pathname]);


  const filteredTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "ALL" || task.status === statusFilter;
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.project?.name &&
          task.project.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesStatus && matchesSearch;
    });

    return filtered.sort((a, b) => {
      // Ưu tiên xét theo TRẠNG THÁI (Đang làm > Cần làm > Chờ duyệt > Hoàn thành > Hủy)
      const sWeightA = statusWeight[a.status] || 0;
      const sWeightB = statusWeight[b.status] || 0;
      if (sWeightA !== sWeightB) {
        return sWeightB - sWeightA; // Sắp xếp giảm dần
      }

      // NẾU CÙNG TRẠNG THÁI: xét đến Priority và Deadline
      const weightA = priorityWeight[a.priority] || 0;
      const weightB = priorityWeight[b.priority] || 0;

      if (a.deadline && b.deadline) {
        const dateA = new Date(a.deadline);
        const dateB = new Date(b.deadline);
        const timeA = dateA.getTime();
        const timeB = dateB.getTime();

        const isSameDay =
          dateA.getFullYear() === dateB.getFullYear() &&
          dateA.getMonth() === dateB.getMonth() &&
          dateA.getDate() === dateB.getDate();

        const isWithin4Hours = Math.abs(timeA - timeB) <= 4 * 60 * 60 * 1000;

        if (isSameDay && isWithin4Hours) {
          if (weightA !== weightB) {
            return weightB - weightA; 
          }
          return timeA - timeB;
        }
        return timeA - timeB;
      } 
      if (a.deadline && !b.deadline) return -1;
      if (!a.deadline && b.deadline) return 1;
      return weightB - weightA;
    });
  }, [tasks, statusFilter, searchQuery]);

  const renderPriority = (priority: string) => {
    const configs: any = {
      URGENT: {
        color: "text-red-700 bg-red-50 border-red-200",
        label: "Khẩn cấp",
      },
      HIGH: {
        color: "text-orange-700 bg-orange-50 border-orange-200",
        label: "Cao",
      },
      MEDIUM: {
        color: "text-blue-700 bg-blue-50 border-blue-200",
        label: "Trung bình",
      },
      LOW: {
        color: "text-green-700 bg-green-50 border-green-200",
        label: "Thấp",
      },
    };
    const conf = configs[priority] || configs["MEDIUM"];
    return (
      <span
        className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-widest ${conf.color}`}
      >
        {conf.label}
      </span>
    );
  };

  const renderStatus = (status: string) => {
    const configs: any = {
      DONE: {
        color: "bg-green-100 text-green-700 border-green-200",
        text: "Hoàn thành",
        icon: <CheckCircle2 size={12} />,
      },
      IN_REVIEW: {
        color: "bg-orange-100 text-orange-700 border-orange-200",
        text: "Chờ duyệt",
        icon: <Clock size={12} />,
      },
      IN_PROGRESS: {
        color: "bg-blue-100 text-blue-700 border-blue-200",
        text: "Đang làm",
        icon: <Clock size={12} />,
      },
      TO_DO: {
        color: "bg-slate-100 text-slate-700 border-slate-300",
        text: "Cần làm",
        icon: null,
      },
    };
    const config = configs[status] || configs["TO_DO"];
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border uppercase tracking-wider ${config.color}`}
      >
        {config.icon} {config.text}
      </div>
    );
  };

  const filterOptions: { value: FilterStatus; label: string; count: number }[] =
    [
      { value: "ALL", label: "Tất cả", count: tasks.length },
      {
        value: "TO_DO",
        label: "Cần làm",
        count: tasks.filter((t) => t.status === "TO_DO").length,
      },
      {
        value: "IN_PROGRESS",
        label: "Đang làm",
        count: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      },
      {
        value: "IN_REVIEW",
        label: "Chờ duyệt",
        count: tasks.filter((t) => t.status === "IN_REVIEW").length,
      },
      {
        value: "DONE",
        label: "Đã hoàn thành",
        count: tasks.filter((t) => t.status === "DONE").length,
      },
    ];

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 text-slate-900 flex flex-col h-full min-h-[85vh]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-slate-200 pb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
            Công việc của tôi
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Quản lý và theo dõi các nhiệm vụ được giao
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search
            className="absolute left-3 top-2.5 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Tìm theo tên công việc hoặc dự án..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 shadow-sm transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6 overflow-x-auto pb-2 shrink-0">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-widest">
          <SlidersHorizontal size={16} /> Bộ lọc:
        </div>
        <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shrink-0">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${statusFilter === opt.value ? "bg-white text-blue-700 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"}`}
            >
              {opt.label}
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] ${statusFilter === opt.value ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500"}`}
              >
                {opt.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 opacity-50">
              <div className="w-8 h-8 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin" />
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
                Đang tải dữ liệu...
              </span>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-slate-200 p-10">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <LayoutList size={32} className="text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 mb-2">
              Không tìm thấy công việc nào
            </h3>
            <p className="text-sm font-medium text-slate-400 text-center max-w-sm">
              Không có công việc nào khớp với bộ lọc hoặc bạn chưa được giao
              nhiệm vụ nào trong trạng thái này.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 shadow-sm">
                  <tr>
                    <th className="p-4 pl-6 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Tên công việc
                    </th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Thuộc Dự án
                    </th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right pr-6">
                      Hạn chót
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      className="hover:bg-slate-50 transition-colors cursor-pointer group"
                      onClick={() => setSelectedTask(task)}
                    >
                      <td className="p-4 pl-6 w-2/5">
                        <div className="flex flex-col items-start gap-2">
                          <span className="font-bold text-slate-900 text-[14px] group-hover:text-blue-600 transition-colors line-clamp-1">
                            {task.title}
                          </span>
                          {renderPriority(task.priority)}
                        </div>
                      </td>
                      <td className="p-4 w-1/4">
                        {task.project ? (
                          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 w-fit">
                            <FolderKanban
                              size={14}
                              className="text-slate-400"
                            />
                            <span className="text-xs font-bold truncate max-w-[150px]">
                              {task.project.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Công việc độc lập
                          </span>
                        )}
                      </td>
                      <td className="p-4">{renderStatus(task.status)}</td>

                      <td className="p-4 text-sm font-semibold text-slate-600">
                        <div className="flex items-center justify-end gap-3">
                          {task.deadline ? (
                            <>
                              {(() => {
                                const dlState = getDeadlineStatus(
                                  task.deadline,
                                  task.status,
                                );
                                if (dlState === "OVERDUE")
                                  return (
                                    <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest animate-pulse border border-red-200">
                                      Quá hạn
                                    </span>
                                  );
                                if (dlState === "CRITICAL")
                                  return (
                                    <span className="bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest animate-pulse border border-orange-200">
                                      &lt; 24h
                                    </span>
                                  );
                                if (dlState === "WARNING")
                                  return (
                                    <span className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-amber-200">
                                      Sắp hết
                                    </span>
                                  );
                                return (
                                  <Calendar
                                    size={14}
                                    className="text-orange-500"
                                  />
                                );
                              })()}
                              <span
                                className={
                                  getDeadlineStatus(
                                    task.deadline,
                                    task.status,
                                  ) === "OVERDUE"
                                    ? "text-red-600 font-bold"
                                    : ""
                                }
                              >
                                {new Date(task.deadline).toLocaleTimeString("vi-VN", {
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}{" "}
                                -{" "}
                                {new Date(task.deadline).toLocaleDateString("vi-VN", {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric"
                                })}
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-400 italic mr-2">
                              Vô thời hạn
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <TaskDetailsModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onTaskUpdated={fetchMyTasks}
      />
    </div>
  );
}