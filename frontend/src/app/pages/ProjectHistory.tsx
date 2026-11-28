import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import {
  Search,
  History,
  FolderKanban,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter
} from "lucide-react";
import api from "../../service/api";
import { useAppStore } from "../data/useAppStore";
import toast from "react-hot-toast";
import { Project } from "../../types";

export default function ProjectHistory() {
  const { user } = useAppStore();
  const [completedProjects, setCompletedProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState("ALL"); // ALL, DAY, WEEK, MONTH
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6; // Đã đổi thành 6 mục mỗi trang
  const isAdmin = user?.role === "ADMIN";

  const fetchHistoryProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get("/projects");
      const allProjects = Array.isArray(res.data?.data) ? res.data.data : [];

      const currentUserId = String(user?.id);

      const filtered = allProjects.filter((p: Project) => {
        if(p.status !== "COMPLETED") return false;
        if(isAdmin) return true;
        
        const isOwner = String(p.owner?.id) === currentUserId;
        const isMember = p.projectMembers?.some(
          (m: any) => String(m.user?.id) === currentUserId
        );
        return isOwner || isMember;
      });

      setCompletedProjects(filtered);
    } catch {
      toast.error("Không thể tải lịch sử dự án");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) fetchHistoryProjects();
  }, [user]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, timeFilter]);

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

  const filteredProjects = useMemo(() => {
    // 1. Lọc dữ liệu theo từ khóa và bộ lọc thời gian
    const result = completedProjects.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
        
      let matchesTime = true;
      if(timeFilter !== "ALL") {
          if(!p.endDate) matchesTime = false;
          else {
            const endDate = new Date(p.endDate);
            const now = new Date();
            if(timeFilter === "DAY") matchesTime = endDate.toDateString() === now.toDateString();
            if(timeFilter === "WEEK") matchesTime = isThisWeek(endDate);
            if(timeFilter === "MONTH") matchesTime = endDate.getMonth() === now.getMonth() && endDate.getFullYear() === now.getFullYear();
          }
      }
      return matchesSearch && matchesTime;
    });

    return result.sort((a, b) => {
      const dateA = a.endDate ? new Date(a.endDate).getTime() : 0;
      const dateB = b.endDate ? new Date(b.endDate).getTime() : 0;
      return dateB - dateA; // dateB - dateA để sắp xếp giảm dần (mới nhất trước)
    });
  }, [completedProjects, searchQuery, timeFilter]);

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filteredProjects.slice(indexOfFirst, indexOfLast);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 text-slate-900 flex flex-col h-full min-h-[85vh]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 border-b border-slate-200 pb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2 flex items-center gap-3">
            <History size={28} className="text-slate-400" /> Lịch sử dự án
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Tra cứu và xem lại các dự án đã hoàn tất (Sắp xếp mới nhất)
          </p>
        </div>
        <div className="relative w-full md:w-96">
          <Search
            className="absolute left-3 top-2.5 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Tìm kiếm dự án lưu trữ..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 shadow-sm transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        <Filter size={14} className="text-slate-400 shrink-0" />
        {[
          { value: "ALL", label: "Tất cả" },
          { value: "DAY", label: "Hôm nay" },
          { value: "WEEK", label: "Tuần này" },
          { value: "MONTH", label: "Tháng này" }
        ].map((f) => (
           <button
             key={f.value}
             onClick={() => setTimeFilter(f.value)}
             className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
               timeFilter === f.value
                 ? "bg-slate-900 text-white border-slate-900"
                 : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
             }`}
           >
             {f.label}
           </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 opacity-50">
              <div className="w-8 h-8 border-4 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
                Đang tải...
              </span>
            </div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200 shadow-sm p-10">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <FolderKanban size={32} className="text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 mb-2">Trống</h3>
            <p className="text-sm font-medium text-slate-400 text-center max-w-sm">
              Chưa có dự án nào được hoàn thành hoặc không có kết quả khớp.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-4 pl-6 text-xs font-semibold text-slate-500 uppercase tracking-wider w-2/5">
                      Tên dự án
                    </th>
                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Trưởng dự án
                    </th>
                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Hoàn thành vào
                    </th>
                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right pr-6">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentItems.map((project) => (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="p-4 pl-6">
                        <p className="font-semibold text-slate-900 text-sm mb-1">
                          {project.name}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-1 max-w-md">
                          {project.description || "Không có mô tả"}
                        </p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <img
                            src={`https://ui-avatars.com/api/?name=${project.owner?.username}&background=random`}
                            className="w-6 h-6 rounded-full border border-slate-200"
                            alt="avt"
                          />
                          <span className="text-sm font-medium text-slate-700">
                            {project.owner?.fullName || project.owner?.username}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                          <Calendar size={14} className="text-slate-400" />
                          {project.endDate
                            ? new Date(project.endDate).toLocaleDateString(
                              "vi-VN",
                            )
                            : "---"}
                        </div>
                      </td>
                      <td className="p-4 text-right pr-6">
                        <Link
                          to={`/projects/${project.id}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 font-semibold text-xs rounded-lg transition-all shadow-sm"
                        >
                          <Eye size={14} /> Xem lại
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Hiển thị{" "}
                  <span className="font-bold text-slate-800">
                    {indexOfFirst + 1}
                  </span>{" "}
                  đến{" "}
                  <span className="font-bold text-slate-800">
                    {Math.min(indexOfLast, filteredProjects.length)}
                  </span>{" "}
                  /{" "}
                  <span className="font-bold text-slate-800">
                    {filteredProjects.length}
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => handlePageChange(i + 1)}
                      className={`w-8 h-8 rounded-md text-xs font-bold transition-colors ${currentPage === i + 1
                          ? "bg-slate-800 text-white"
                          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}