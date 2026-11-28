import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Plus,
  FolderKanban,
  X,
  Mail,
  Calendar,
  Users,
  ChevronRight,
  LayoutGrid,
  List,
  Trash2,
  Search,
  CheckCircle2,
  PauseCircle,
  XCircle,
  Filter,
} from "lucide-react";
import { Button } from "../components/ui/button";
import api from "../../service/api";
import toast from "react-hot-toast";
import { Project, User, Priority, ProjectStatus } from "../../types";
import { useAppStore } from "../data/useAppStore";

const getTodayDateString = () => {
  const tzOffset = new Date().getTimezoneOffset() * 60000;
  return new Date(Date.now() - tzOffset).toISOString().split("T")[0];
};

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; color: string; dot: string; icon: React.ReactNode }
> = {
  ACTIVE: {
    label: "Đang chạy",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    icon: <CheckCircle2 size={11} />,
  },
  ON_HOLD: {
    label: "Tạm dừng",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
    icon: <PauseCircle size={11} />,
  },
  COMPLETED: {
    label: "Hoàn thành",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    icon: <CheckCircle2 size={11} />,
  },
  CANCELED: {
    label: "Đã hủy",
    color: "bg-slate-100 text-slate-500 border-slate-200",
    dot: "bg-slate-400",
    icon: <XCircle size={11} />,
  },
};

const PRIORITY_COLOR: Record<string, string> = {
  URGENT: "bg-red-500",
  HIGH: "bg-orange-400",
  MEDIUM: "bg-blue-400",
  LOW: "bg-slate-300",
};

export default function Projects() {
  const globalUser = useAppStore((s) => s.user);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filterStatus, setFilterStatus] = useState<ProjectStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Logic phân trang (Mỗi trang hiển thị 8 dự án)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [activeTab, setActiveTab] = useState<"info" | "members">("info");
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<User[]>([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "ACTIVE" as ProjectStatus,
    priority: "MEDIUM" as Priority,
    startDate: "",
    endDate: "",
  });

  const currentUserId = String(globalUser?.id ?? 0);
  const isAdmin = globalUser?.role === "ADMIN";

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      let all: Project[] = Array.isArray(res.data?.data) ? res.data.data : [];

      // SẮP XẾP: Dự án mới nhất lên đầu (sắp xếp giảm dần theo thời gian tạo hoặc ID)
      all.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return b.id - a.id;
      });

      // LOGIC XỬ LÝ QUYỀN TRUY CẬP: ADMIN THẤY TẤT CẢ
      if (isAdmin) {
        setProjects(all);
      } else {
        const myProjects = all.filter((p: Project) => {
          const isOwner = String(p.owner?.id) === currentUserId;
          const isMember = p.projectMembers?.some(
            (pm) => String(pm.user?.id) === currentUserId,
          );
          return isOwner || isMember;
        });
        setProjects(myProjects);
      }
    } catch {
      toast.error("Không thể tải danh sách dự án");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUserId !== "0") fetchProjects();
  }, [currentUserId, isAdmin]);

  useEffect(() => {
    if (!isModalOpen) return;
    api
      .get("/users")
      .then((res) => setSystemUsers(res.data?.data || []))
      .catch(console.error);
  }, [isModalOpen]);

  // Reset page về 1 mỗi khi lọc hoặc tìm kiếm
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setActiveTab("info");
    setSelectedMembers([]);
    setSearchEmail("");
    setFormData({
      name: "",
      description: "",
      status: "ACTIVE",
      priority: "MEDIUM",
      startDate: "",
      endDate: "",
    });
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail.trim()) return;
    if (selectedMembers.some((m) => m.email === searchEmail)) {
      toast.error("Đã thêm rồi.");
      return;
    }
    const found = systemUsers.find((u) => u.email === searchEmail);
    if (found) {
      if (found.role === "ADMIN") {
        toast.error("Không thể thêm người dùng có quyền Quản trị (ADMIN) vào dự án!");
        return;
      }
      setSelectedMembers([...selectedMembers, found]);
      setSearchEmail("");
    } else toast.error("Không tìm thấy người dùng với email này.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ràng buộc bắt buộc nhập
    if (!formData.name.trim()) return toast.error("Vui lòng nhập tên dự án!");
    if (!formData.startDate) return toast.error("Vui lòng chọn ngày bắt đầu!");
    if (!formData.endDate) return toast.error("Vui lòng chọn ngày kết thúc!");
    
    // Ràng buộc logic thời gian
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      return toast.error("Ngày kết thúc phải sau ngày bắt đầu!");
    }

    try {
      const res = await api.post("/projects", formData);
      const newId = res.data?.data?.id;
      if (newId && selectedMembers.length > 0) {
        await Promise.all(
          selectedMembers.map((m) =>
            api.post(`/projects/${newId}/members/${m.id}`),
          ),
        );
      }
      toast.success("Dự án đã được khởi tạo!");
      handleCloseModal();
      fetchProjects();
    } catch {
      toast.error("Không thể tạo dự án!");
    }
  };

  const filtered = projects
    .filter((p) => filterStatus === "ALL" || p.status === filterStatus)
    .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  // Lấy dữ liệu theo trang hiện tại
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const currentData = filtered.slice(startIndex, startIndex + pageSize);

  // Đếm badge filter trên tổng số projects
  const countByStatus = (s: ProjectStatus) =>
    projects.filter((p) => p.status === s).length;

  if (loading)
    return (
      <div className="p-8 max-w-[1400px] mx-auto animate-pulse space-y-6">
        <div className="h-10 bg-slate-100 rounded-xl w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl h-56 border border-slate-100"
            />
          ))}
        </div>
      </div>
    );

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto relative animate-in fade-in duration-500 text-slate-900">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-1">
            Không gian dự án
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Quản lý, điều phối và theo dõi tiến độ nhóm
            {projects.length > 0 && (
              <span className="ml-2 bg-blue-50 text-blue-600 text-xs font-black px-2 py-0.5 rounded-full">
                {projects.length} dự án
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search
              className="absolute left-3 top-2.5 text-slate-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Tìm dự án..."
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex bg-white rounded-xl shadow-sm border border-slate-200 p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-slate-900 text-white shadow" : "text-slate-400 hover:text-slate-700"}`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-slate-900 text-white shadow" : "text-slate-400 hover:text-slate-700"}`}
            >
              <List size={16} />
            </button>
          </div>
          {!isAdmin && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 font-bold px-5"
            >
              <Plus size={18} className="mr-1.5" /> Khởi tạo
            </Button>
          )}
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        <Filter size={14} className="text-slate-400 shrink-0" />
        {[
          { value: "ALL" as const, label: `Tất cả (${projects.length})` },
          {
            value: "ACTIVE" as const,
            label: `Đang chạy (${countByStatus("ACTIVE")})`,
          },
          {
            value: "ON_HOLD" as const,
            label: `Tạm dừng (${countByStatus("ON_HOLD")})`,
          },
          {
            value: "COMPLETED" as const,
            label: `Hoàn thành (${countByStatus("COMPLETED")})`,
          },
          {
            value: "CANCELED" as const,
            label: `Đã hủy (${countByStatus("CANCELED")})`,
          },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilterStatus(f.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
              filterStatus === f.value
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* EMPTY STATE */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-5">
            <FolderKanban size={36} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-slate-700 mb-2">
            Chưa có dự án nào
          </h3>
          <p className="text-slate-400 mb-6 text-sm font-medium text-center max-w-xs">
            {searchQuery
              ? "Không tìm thấy dự án khớp."
              : "Tạo dự án đầu tiên hoặc chờ được thêm vào dự án của người khác."}
          </p>
          {!searchQuery && !isAdmin && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-slate-900 hover:bg-black text-white rounded-xl px-8 font-bold text-xs py-6 uppercase tracking-widest"
            >
              Khởi tạo ngay
            </Button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        // GRID VIEW
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {currentData.map((project) => {
            const sc = STATUS_CONFIG[project.status] ?? STATUS_CONFIG.ACTIVE;
            const isOwner = String(project.owner?.id) === currentUserId;
            return (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="group outline-none"
              >
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 h-full flex flex-col overflow-hidden">
                  <div
                    className={`h-1.5 w-full ${PRIORITY_COLOR[project.priority] ?? "bg-slate-300"}`}
                  />
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <FolderKanban size={22} />
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest border ${sc.color}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${sc.dot}`}
                          />
                          {sc.label}
                        </span>
                        {/* Badge vai trò */}
                        {isAdmin && !isOwner ? (
                           <span className="text-[9px] font-black px-2 py-0.5 bg-purple-50 text-purple-600 border border-purple-100 rounded-full uppercase tracking-widest">
                              Admin View
                           </span>
                        ) : isOwner ? (
                          <span className="text-[9px] font-black px-2 py-0.5 bg-purple-50 text-purple-600 border border-purple-100 rounded-full uppercase tracking-widest">
                            Owner
                          </span>
                        ) : (
                          <span className="text-[9px] font-black px-2 py-0.5 bg-slate-50 text-slate-500 border border-slate-100 rounded-full uppercase tracking-widest">
                            Member
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="text-base font-black text-slate-800 mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-slate-400 text-xs mb-4 line-clamp-2 flex-1 leading-relaxed">
                      {project.description || (
                        <span className="italic">Chưa có mô tả.</span>
                      )}
                    </p>
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Users size={12} /> Trưởng dự án
                        </span>
                        <span className="font-bold text-slate-700 truncate max-w-[110px]">
                          {project.owner?.fullName ||
                            project.owner?.username ||
                            "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Calendar size={12} /> Hạn chót
                        </span>
                        <span
                          className={`font-bold ${
                            project.endDate &&
                            new Date(project.endDate) < new Date() &&
                            project.status !== "COMPLETED"
                              ? "text-red-500"
                              : "text-slate-700"
                          }`}
                        >
                          {project.endDate
                            ? new Date(project.endDate).toLocaleDateString(
                                "vi-VN",
                              )
                            : "Không giới hạn"}
                        </span>
                      </div>
                      {project.projectMembers &&
                        project.projectMembers.length > 0 && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400 flex items-center gap-1.5">
                              <Users size={12} /> Thành viên
                            </span>
                            <span className="font-bold text-slate-700">
                              {project.projectMembers.length} người
                            </span>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        // LIST VIEW
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {[
                  "Tên dự án",
                  "Vai trò",
                  "Trạng thái",
                  "Trưởng dự án",
                  "Hạn chót",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className={`p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest ${h === "" ? "text-right pr-6" : ""} ${h === "Tên dự án" ? "pl-6" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {currentData.map((project) => {
                const sc = STATUS_CONFIG[project.status] ?? STATUS_CONFIG.ACTIVE;
                const isOwner = String(project.owner?.id) === currentUserId;
                return (
                  <tr
                    key={project.id}
                    className="hover:bg-blue-50/20 transition-colors group"
                  >
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-8 rounded-full ${PRIORITY_COLOR[project.priority] ?? "bg-slate-300"}`}
                        />
                        <div>
                          <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">
                            {project.name}
                          </p>
                          <p className="text-xs text-slate-400 line-clamp-1 max-w-xs">
                            {project.description || "Không có mô tả"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest ${
                          isAdmin && !isOwner
                            ? "bg-purple-50 text-purple-600 border-purple-100"
                            : isOwner
                            ? "bg-purple-50 text-purple-600 border-purple-100"
                            : "bg-slate-50 text-slate-500 border-slate-200"
                        }`}
                      >
                        {isAdmin && !isOwner ? "Admin View" : isOwner ? "Owner" : "Member"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest border ${sc.color}`}
                      >
                        {sc.icon} {sc.label}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={`https://ui-avatars.com/api/?name=${project.owner?.username}&background=random&color=fff`}
                          className="w-7 h-7 rounded-full border border-slate-100"
                          alt=""
                        />
                        <span className="text-sm font-bold text-slate-700">
                          {project.owner?.fullName || project.owner?.username}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-bold text-slate-500">
                      {project.endDate
                        ? new Date(project.endDate).toLocaleDateString("vi-VN")
                        : "—"}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <Link
                        to={`/projects/${project.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-900 text-slate-600 hover:text-white text-xs font-bold rounded-lg transition-all"
                      >
                        Xem <ChevronRight size={14} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* COMPONENT PHÂN TRANG */}
      {filtered.length > pageSize && (
        <div className="flex items-center justify-between p-4 mt-6 bg-slate-50 border border-slate-100 rounded-2xl">
          <span className="text-xs font-bold text-slate-500">
            Hiển thị {startIndex + 1} - {Math.min(startIndex + pageSize, filtered.length)} trên tổng {filtered.length} dự án
          </span>
          <div className="flex gap-2">
            <button
              disabled={validPage === 1}
              onClick={() => setCurrentPage(validPage - 1)}
              className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 transition-all"
            >
              Trang trước
            </button>
            <button
              disabled={validPage === totalPages}
              onClick={() => setCurrentPage(validPage + 1)}
              className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 transition-all"
            >
              Trang sau
            </button>
          </div>
        </div>
      )}

      {/* MODAL TẠO DỰ ÁN */}
      {isModalOpen && !isAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                  <FolderKanban size={18} className="text-white" />
                </div>
                Khởi tạo Dự án mới
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-slate-100 text-slate-400 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex border-b border-slate-100">
              {(["info", "members"] as const).map((tab, i) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3.5 text-[11px] font-black uppercase tracking-widest transition-all ${
                    activeTab === tab
                      ? "border-b-2 border-blue-600 text-blue-600 bg-blue-50/30"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {i + 1}.{" "}
                  {tab === "info" ? "Chi tiết dự án" : "Đội ngũ tham gia"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="p-6 h-[360px] overflow-y-auto">
                {activeTab === "info" ? (
                  <div className="space-y-4 animate-in slide-in-from-left-4 duration-300">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                        Tên dự án <span className="text-red-500">*</span>
                      </label>
                      <input
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 font-semibold text-slate-800 transition-all"
                        placeholder="VD: Tái cấu trúc Website Q4 2025"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                        Mô tả
                      </label>
                      <textarea
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 h-24 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-sm resize-none text-slate-600 transition-all"
                        placeholder="Mục tiêu và lưu ý của dự án..."
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                          Độ ưu tiên <span className="text-red-500">*</span>
                        </label>
                        <select
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100"
                          value={formData.priority}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              priority: e.target.value as Priority,
                            })
                          }
                        >
                          <option value="LOW">🟢 Thấp</option>
                          <option value="MEDIUM">🔵 Trung bình</option>
                          <option value="HIGH">🟠 Cao</option>
                          <option value="URGENT">🔴 Khẩn cấp</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                          Trạng thái <span className="text-red-500">*</span>
                        </label>
                        <select
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100"
                          value={formData.status}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              status: e.target.value as ProjectStatus,
                            })
                          }
                        >
                          <option value="ACTIVE">Đang chạy</option>
                          <option value="ON_HOLD">Tạm dừng</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                          Ngày bắt đầu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          min={getTodayDateString()}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                          value={formData.startDate}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              startDate: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                          Ngày kết thúc <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          min={formData.startDate || getTodayDateString()}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                          value={formData.endDate}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              endDate: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                        Thêm nhân sự (Email)
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Mail
                            className="absolute left-3 top-3.5 text-slate-300"
                            size={16}
                          />
                          <input
                            type="email"
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 text-sm font-semibold"
                            placeholder="name@company.com"
                            value={searchEmail}
                            onChange={(e) => setSearchEmail(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleAddMember(e);
                            }}
                          />
                        </div>
                        <Button
                          type="button"
                          onClick={handleAddMember}
                          className="bg-slate-900 hover:bg-black text-white rounded-xl px-5 font-bold"
                        >
                          Thêm
                        </Button>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        Danh sách ({selectedMembers.length + 1} người)
                      </h4>
                      <div className="space-y-2 max-h-[210px] overflow-y-auto">
                        <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                          <img
                            src={`https://ui-avatars.com/api/?name=${globalUser?.username}&background=3182CE&color=fff`}
                            className="w-8 h-8 rounded-full"
                            alt=""
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-black text-blue-900">
                              {globalUser?.fullName || globalUser?.username}
                            </p>
                            <p className="text-[10px] text-blue-500">
                              {globalUser?.email}
                            </p>
                          </div>
                          <span className="text-[8px] font-black bg-blue-600 text-white px-2 py-0.5 rounded uppercase tracking-widest">
                            OWNER
                          </span>
                        </div>

                        {selectedMembers.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 group hover:border-red-100 transition-colors"
                          >
                            <img
                              src={`https://ui-avatars.com/api/?name=${m.username}&background=random&color=fff`}
                              className="w-8 h-8 rounded-full border border-slate-100"
                              alt=""
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-slate-700">
                                {m.fullName || m.username}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {m.email}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedMembers(
                                  selectedMembers.filter((x) => x.id !== m.id),
                                )
                              }
                              className="p-1.5 hover:bg-red-50 text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}

                        {selectedMembers.length === 0 && (
                          <div className="text-center p-5 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <p className="text-xs text-slate-400">
                              Chưa có thành viên nào được thêm.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 bg-slate-50 border-t border-slate-100 flex gap-3">
                <Button
                  type="button"
                  onClick={handleCloseModal}
                  variant="outline"
                  className="flex-1 py-6 rounded-xl border-slate-200 font-bold text-slate-500 text-xs uppercase tracking-widest"
                >
                  Hủy bỏ
                </Button>
                <Button
                  type="submit"
                  className="flex-1 py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-200"
                >
                  Xác nhận khởi tạo
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}