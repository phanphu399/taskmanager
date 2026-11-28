import { Link } from "react-router";
import {
  FolderKanban, Clock, ArrowRight, AlertCircle,
  CheckCircle2, ListTodo, TrendingUp, CalendarDays, Target, Users, PieChart
} from "lucide-react";
import { Card } from "../components/ui/card";
import { useAppStore } from "../data/useAppStore";
import { Task } from "../../types";

export default function Dashboard() {
  const { user, userTasks, stats, allProjects, allUsers } = useAppStore(); 
  const isAdmin = user?.role === "ADMIN";
  
  const myTotalProjects = allProjects?.filter((p: any) => {
    const isOwner = String(p.owner?.id) === String(user?.id);
    const isMember = p.projectMembers?.some((pm: any) => String(pm.user?.id) === String(user?.id));
    return isOwner || isMember;
  }).length || 0;

  const myCompletedProjects = allProjects?.filter((p: any) => {
    const isCompleted = p.status === "DONE" || p.status === "COMPLETED";
    const isOwner = String(p.owner?.id) === String(user?.id);
    const isMember = p.projectMembers?.some((pm: any) => String(pm.user?.id) === String(user?.id));
    return isCompleted && (isOwner || isMember);
  }).length || 0;

  const totalTasks = stats.Mytasks + stats.MycompletedTasks;
  const todoCount = userTasks?.filter((t: Task) => t.status === "TO_DO").length || 0;
  const inProgressCount = userTasks?.filter((t: Task) => t.status === "IN_PROGRESS").length || 0;
  const reviewCount = userTasks?.filter((t: Task) => t.status === "IN_REVIEW").length || 0;

  const urgentTasks = userTasks?.filter((t: Task) => {
    if (!t.deadline || t.status === "DONE" || t.status === "CANCEL") return false;
    const diff = new Date(t.deadline).getTime() - Date.now();
    return diff <= 3 * 24 * 60 * 60 * 1000;
  }) ?? [];

  // --- ADMIN ---
  const totalSysProjects = allProjects?.length || 0;
  const completedSysProjects = allProjects?.filter((p: any) => p.status === "DONE" || p.status === "COMPLETED").length || 0;
  const activeSysProjects = allProjects?.filter((p: any) => p.status === "ACTIVE").length || 0;
  const onHoldSysProjects = allProjects?.filter((p: any) => p.status === "ON_HOLD").length || 0;
  const canceledSysProjects = allProjects?.filter((p: any) => p.status === "CANCELED").length || 0;
  const adminCompletionRate = totalSysProjects > 0 ? Math.round((completedSysProjects / totalSysProjects) * 100) : 0;

  const today = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const statCards = isAdmin 
    ? [
        { label: "Tổng số dự án", value: totalSysProjects, icon: FolderKanban, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
        { label: "Dự án hoàn thành", value: completedSysProjects, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
        { label: "Tỷ lệ HT dự án", value: `${adminCompletionRate}%`, icon: Target, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-100" },
        { label: "Tổng số User", value: allUsers?.length || stats.totalMembers, icon: Users, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100" },
      ]
    : [
        { label: "Dự án tham gia", value: myTotalProjects, icon: FolderKanban, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
        { label: "Dự án hoàn thành", value: myCompletedProjects, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
        { label: "Công việc đang xử lý", value: stats.Mytasks, icon: Clock, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
        { label: "Công việc đã xong", value: stats.MycompletedTasks, icon: Target, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-100" },
      ];

  // Tính phần trăm cho biểu đồ Admin
  const percentCompleted = totalSysProjects ? (completedSysProjects / totalSysProjects) * 100 : 0;
  const percentActive = totalSysProjects ? (activeSysProjects / totalSysProjects) * 100 : 0;
  const percentOnHold = totalSysProjects ? (onHoldSysProjects / totalSysProjects) * 100 : 0;
  const percentCanceled = totalSysProjects ? (canceledSysProjects / totalSysProjects) * 100 : 0;
  
  const conicGradient = `conic-gradient(
    #10B981 0% ${percentCompleted}%, 
    #3B82F6 ${percentCompleted}% ${percentCompleted + percentActive}%, 
    #F59E0B ${percentCompleted + percentActive}% ${percentCompleted + percentActive + percentOnHold}%,
    #94A3B8 ${percentCompleted + percentActive + percentOnHold}% 100%
  )`;

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500 bg-[#F8FAFC] min-h-[85vh]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-slate-500 font-medium mb-2 text-sm">
            <CalendarDays size={16} /> {today}
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
            Chào buổi {new Date().getHours() >= 12 ? "chiều" : "sáng"}, {user?.fullName || user?.username}! 👋
            {isAdmin && <span className="text-sm font-bold text-purple-600 bg-purple-100 px-3 py-1 rounded-full whitespace-nowrap">(Tài khoản quản trị viên)</span>}
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm">
            {isAdmin ? "Dưới đây là tổng quan tình trạng các dự án trên hệ thống." : "Dưới đây là tổng quan hiệu suất và các đầu việc cần ưu tiên của bạn."}
          </p>
        </div>
        {!isAdmin && (
          <Link to="/tasks" className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md active:scale-95 text-sm shrink-0">
            Đến không gian làm việc <ArrowRight size={16} />
          </Link>
        )}
      </div>

      {!isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {statCards.map((stat, i) => (
            <Card key={i} className={`p-6 border ${stat.border} shadow-sm hover:shadow-md transition-shadow bg-white rounded-2xl`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-black text-slate-800 tracking-tight">{stat.value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                  <stat.icon size={22} strokeWidth={2.5} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {isAdmin ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
             <Card className="p-8 border border-slate-200 shadow-sm rounded-3xl bg-white relative overflow-hidden flex flex-col md:flex-row items-center gap-10">
                <div className="flex-1">
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                    <PieChart size={20} className="text-purple-600" /> Biểu đồ trạng thái dự án
                  </h3>
                  <div className="flex items-center justify-center">
                    {totalSysProjects > 0 ? (
                      <div className="relative w-48 h-48 rounded-full shadow-inner" style={{ background: conicGradient }}>
                        <div className="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                          <span className="text-3xl font-black text-slate-800">{totalSysProjects}</span>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Dự án</span>
                        </div>
                      </div>
                    ) : (
                       <div className="w-48 h-48 rounded-full border-4 border-dashed border-slate-200 flex items-center justify-center">
                         <span className="text-sm font-bold text-slate-400">Trống</span>
                       </div>
                    )}
                  </div>
                </div>
                <div className="flex-1 w-full space-y-4">
                  {[
                    { color: "bg-emerald-500", label: "Hoàn thành", value: completedSysProjects, percent: percentCompleted },
                    { color: "bg-blue-500", label: "Đang chạy", value: activeSysProjects, percent: percentActive },
                    { color: "bg-amber-400", label: "Tạm dừng", value: onHoldSysProjects, percent: percentOnHold },
                    { color: "bg-slate-400", label: "Đã hủy", value: canceledSysProjects, percent: percentCanceled },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${item.color} shadow-sm`} />
                        <span className="text-sm font-bold text-slate-700">{item.label}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-slate-900 block">{item.value}</span>
                        <span className="text-[10px] font-bold text-slate-400">{item.percent.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
             </Card>
          </div>
          <div className="space-y-6 flex flex-col gap-4">
            {statCards.map((stat, i) => (
              <Card key={i} className={`p-6 border ${stat.border} shadow-sm bg-white rounded-2xl`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight">{stat.value}</h3>
                  </div>
                  <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={26} strokeWidth={2.5} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            <Card className="p-8 border border-slate-200 shadow-sm rounded-3xl bg-white relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                    <TrendingUp size={20} className="text-blue-600" /> Phân bổ trạng thái công việc
                  </h3>
                  <span className="text-sm font-bold text-slate-500 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                    Tổng số: {totalTasks}
                  </span>
                </div>
                {totalTasks > 0 ? (
                  <div className="space-y-6">
                    <div className="flex w-full h-6 rounded-full overflow-hidden shadow-inner bg-slate-100">
                      <div style={{ width: `${(stats.MycompletedTasks / totalTasks) * 100}%` }} className="bg-emerald-500" title="Hoàn thành" />
                      <div style={{ width: `${(reviewCount / totalTasks) * 100}%` }} className="bg-amber-400" title="Chờ duyệt" />
                      <div style={{ width: `${(inProgressCount / totalTasks) * 100}%` }} className="bg-blue-500" title="Đang làm" />
                      <div style={{ width: `${(todoCount / totalTasks) * 100}%` }} className="bg-slate-300" title="Cần làm" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                      {[
                        { color: "bg-emerald-500", label: "Đã xong", value: stats.MycompletedTasks },
                        { color: "bg-amber-400", label: "Chờ duyệt", value: reviewCount },
                        { color: "bg-blue-500", label: "Đang làm", value: inProgressCount },
                        { color: "bg-slate-300", label: "Cần làm", value: todoCount },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${item.color} shadow-sm`} />
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                            <p className="text-sm font-black text-slate-800">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-sm font-medium text-slate-500">Bạn chưa được phân công công việc nào.</p>
                  </div>
                )}
              </div>
              <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-60 pointer-events-none" />
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6 border border-slate-200 shadow-sm rounded-3xl bg-white flex flex-col h-full">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                  <AlertCircle size={18} className="text-red-500" /> Việc cần làm ngay
                </h3>
                <span className="bg-red-50 text-red-600 text-xs font-bold px-2.5 py-1 rounded-md border border-red-100">{urgentTasks.length}</span>
              </div>
              <div className="flex-1 flex flex-col gap-3">
                {urgentTasks.length > 0 ? (
                  urgentTasks.slice(0, 5).map((task: Task) => (
                    <Link to="/tasks" key={task.id} className="p-3.5 border border-slate-100 bg-slate-50 hover:bg-white hover:border-blue-300 hover:shadow-sm rounded-xl transition-all cursor-pointer group flex items-start gap-3">
                      <div className={`mt-1 shrink-0 w-2 h-2 rounded-full ${task.priority === "URGENT" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" : "bg-amber-400"}`} />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors truncate">{task.title}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                            <Clock size={10} />
                            {task.deadline ? new Date(task.deadline).toLocaleDateString("vi-VN", { day: "numeric", month: "short" }) : "Trống"}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">#{task.id}</span>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-70">
                    <ListTodo size={40} className="text-slate-300 mb-3" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Thảnh thơi!<br />Không có việc gấp.</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}