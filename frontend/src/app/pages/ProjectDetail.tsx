import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Plus,
  X,
  Search,
  Info,
  Check,
  Mail,
  Users,
  ShieldAlert,
  Trash2,
  Calendar,
  LayoutGrid,
  List,
  FileText,
  AlignLeft,
  Edit2,
  XCircle,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { TaskDetailsModal } from "../components/TaskDetailsModal";
import api from "../../service/api";
import { useAppStore } from "../data/useAppStore";
import toast from "react-hot-toast";
import { Project, Task, User, TaskStatus, Priority } from "../../types";

// IMPORT CÁC COMPONENT ĐÃ ĐƯỢC BÓC TÁCH
import { getTodayDateTimeString } from "./ProjectDetailHelpers";
import KanbanBoard from "./KanbanBoard";
import TaskListView from "./TaskListView";

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAppStore();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectInfoOpen, setIsProjectInfoOpen] = useState(false);
  const [isManageMembersModalOpen, setIsManageMembersModalOpen] =
    useState(false);

  const [activeTab, setActiveTab] = useState<"info" | "assignee">("info");
  const [selectedAssignee, setSelectedAssignee] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [addMemberEmail, setAddMemberEmail] = useState("");
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const [isEditingDeadline, setIsEditingDeadline] = useState(false);
  const [newDeadline, setNewDeadline] = useState("");

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    status: "TO_DO" as TaskStatus,
    priority: "MEDIUM" as Priority,
    deadline: "",
  });

  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data.data);
    } catch (err) {
      toast.error("Lỗi tải chi tiết dự án");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    if (isManageMembersModalOpen) {
      api
        .get(`/users`)
        .then((res) => {
          if (isMounted)
            setSystemUsers(
              res.data?.data?.filter(
                (u: User) => u.role === "USER" || u.role === "ADMIN",
              ) || [],
            );
        })
        .catch(() => {
          if (isMounted) toast.error("Không thể tải danh sách người dùng.");
        });
    }
    return () => {
      isMounted = false;
    };
  }, [isManageMembersModalOpen]);

  const assignableUsers = useMemo(() => {
    if (!project) return [];
    const owner = project.owner;
    const members = project.projectMembers?.map((pm) => pm.user) || [];
    const all: User[] = owner ? [owner, ...members] : members;
    return all.filter(
      (v: User, i: number, a: User[]) =>
        v && a.findIndex((t) => t.id === v.id) === i,
    );
  }, [project]);

  const filteredAssignableUsers = assignableUsers.filter((u: User) =>
    (u.username + (u.email || "") + (u.fullName || ""))
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  const isOwner = user && project?.owner && project.owner.id === user.id;

  const handleUpdateTaskStatus = async (task: Task, newStatus: TaskStatus) => {
    try {
      const safePayload = { ...task, status: newStatus };
      await api.put(`/tasks/${task.id}`, safePayload);
      toast.success("Cập nhật trạng thái thành công!");
      fetchProject();
    } catch (err) {
      toast.error("Lỗi cập nhật trạng thái.");
    }
  };

  const handleDrop = async (e: React.DragEvent, newStatus: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (project?.status === "COMPLETED") {
      toast.error(
        "Dự án đã hoàn thành, không thể thay đổi trạng thái công việc.",
      );
      return;
    }

    const taskIdStr = e.dataTransfer.getData("taskId");
    if (!taskIdStr || !project) return;
    const taskToMove = project.tasks?.find(
      (t) => t.id.toString() === taskIdStr,
    );
    if (!taskToMove || taskToMove.status === newStatus) return;

    if (!isOwner) {
      const oldStatus = taskToMove.status;
      let isAllowed = false;
      if (oldStatus === "TO_DO" && newStatus === "IN_PROGRESS")
        isAllowed = true;
      else if (oldStatus === "IN_PROGRESS" && newStatus === "IN_REVIEW")
        isAllowed = true;

      if (!isAllowed)
        return toast.error(
          "Quyền hạn hạn chế: CẦN LÀM ➔ ĐANG LÀM ➔ CHỜ DUYỆT.",
        );
      if (taskToMove.assignedTo?.id !== user?.id)
        return toast.error(
          "Bạn chỉ có thể cập nhật công việc được giao cho chính mình.",
        );
    }
    handleUpdateTaskStatus(taskToMove, newStatus);
  };

  const handleChangeOwner = async (newOwnerId: number) => {
    if (
      !window.confirm(
        "CẢNH BÁO: Bàn giao quyền Trưởng dự án không thể hoàn tác. Tiếp tục?",
      )
    )
      return;
    try {
      await api.put(`/projects/${id}/leader/${newOwnerId}`);
      toast.success("Bàn giao quyền Trưởng dự án thành công!");
      setIsManageMembersModalOpen(false);
      navigate("/projects");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi khi chuyển quyền.");
    }
  };

  const handleCompleteProject = async () => {
    if (
      !window.confirm(
        "Xác nhận hoàn thành dự án? Dự án sẽ được chuyển vào Lịch sử lưu trữ.",
      )
    )
      return;
    try {
      const cleanPayload = {
        name: project?.name,
        description: project?.description,
        status: "COMPLETED",
        priority: project?.priority,
        startDate: project?.startDate,
        endDate: getTodayDateTimeString(),
        owner: { id: project?.owner?.id },
      };
      await api.put(`/projects/${id}`, cleanPayload);
      toast.success("Dự án đã hoàn tất và được lưu trữ!");
      navigate("/projects/history");
    } catch (error) {
      toast.error("Lỗi khi hoàn thành dự án.");
    }
  };

  const handleCancelProject = async () => {
    if (
      !window.confirm(
        "Xác nhận hủy dự án? Dự án sẽ bị đánh dấu là Đã Hủy và không thể thao tác tiếp.",
      )
    )
      return;
    try {
      const cleanPayload = {
        name: project?.name,
        description: project?.description,
        status: "CANCELED",
        priority: project?.priority,
        startDate: project?.startDate,
        endDate: getTodayDateTimeString(),
        owner: { id: project?.owner?.id },
      };
      await api.put(`/projects/${id}`, cleanPayload);
      toast.success("Dự án đã bị hủy!");
      navigate("/projects");
    } catch (error) {
      toast.error("Lỗi khi hủy dự án.");
    }
  };

  const handleDeleteTask = async (e: React.MouseEvent, taskId: number) => {
    e.stopPropagation();
    if (
      !window.confirm(
        "Xác nhận xóa công việc này? Hành động này không thể hoàn tác.",
      )
    )
      return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success("Đã xóa công việc!");
      fetchProject();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Không thể xóa công việc này.",
      );
    }
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
    setActiveTab("info");
    setSearchTerm("");
    setSelectedAssignee(null);
    setTaskForm({
      title: "",
      description: "",
      status: "TO_DO",
      priority: "MEDIUM",
      deadline: "",
    });
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (taskForm.deadline && new Date(taskForm.deadline) < new Date()) {
      return toast.error("Hạn chót không được nằm trong quá khứ!");
    }
    try {
      let formattedDeadline = taskForm.deadline;
      if (formattedDeadline && formattedDeadline.length === 16)
        formattedDeadline += ":00";
      const payload = {
        title: taskForm.title,
        description: taskForm.description,
        status: taskForm.status,
        priority: taskForm.priority,
        deadline: formattedDeadline || null,
      };
      const resTask = await api.post(`/tasks/project/${id}`, payload);
      const newTaskId = resTask.data?.data?.id || resTask.data?.id;

      if (newTaskId && selectedAssignee) {
        await api.put(`/tasks/${newTaskId}/assign/${selectedAssignee.id}`);
      }
      toast.success("Tạo công việc thành công!");
      handleCloseTaskModal();
      fetchProject();
    } catch (err) {
      toast.error("Lỗi hệ thống 500. Hãy kiểm tra lại Log của Backend!");
    }
  };

  const handleAddMemberToProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const userToAdd = systemUsers.find((u) => u.email === addMemberEmail);
    if (!userToAdd) return toast.error("Không tìm thấy email hệ thống.");
    if (assignableUsers.some((u) => u.id === userToAdd.id))
      return toast.error("Người này đã tham gia dự án.");
    try {
      await api.post(`/projects/${id}/members/${userToAdd.id}`);
      toast.success("Đã thêm thành viên!");
      setAddMemberEmail("");
      fetchProject();
    } catch (err) {
      toast.error("Lỗi thêm thành viên.");
    }
  };

  const handleUpdateProjectDeadline = async () => {
    if (!newDeadline) return toast.error("Vui lòng chọn thời hạn hợp lệ!");
    if (new Date(newDeadline) < new Date())
      return toast.error("Hạn chót không được nằm trong quá khứ!");
    try {
      const payload = {
        name: project?.name,
        description: project?.description,
        status: project?.status,
        priority: project?.priority,
        startDate: project?.startDate,
        endDate: newDeadline,
        owner: { id: project?.owner?.id },
      };
      await api.put(`/projects/${id}`, payload);
      toast.success("Cập nhật thời hạn dự án thành công!");
      setProject((prev: any) =>
        prev ? { ...prev, endDate: newDeadline } : null,
      );
      setIsEditingDeadline(false);
    } catch (error) {
      toast.error("Lỗi khi cập nhật thời hạn dự án.");
    }
  };

  if (loading)
    return (
      <div className="p-8 text-center text-slate-500 animate-pulse font-medium">
        Đang tải dữ liệu...
      </div>
    );
  if (!project)
    return (
      <div className="p-8 text-center text-red-500 font-bold">
        Dự án không tồn tại.
      </div>
    );

  const isAllTasksDone =
    project.tasks &&
    project.tasks.length > 0 &&
    project.tasks.every((t) => t.status === "DONE");

  return (
    <div className="p-4 md:p-8 max-w-[1600px] mx-auto animate-in fade-in duration-500 text-slate-900">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-4">
          <Link
            to="/projects"
            className="p-2 hover:bg-slate-100 bg-white border border-slate-200 rounded-full transition-colors text-slate-600 shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              {project.name}
            </h1>
            <div className="text-slate-500 text-sm flex items-center gap-2 mt-1">
              Trưởng dự án:{" "}
              <span className="font-semibold text-slate-700">
                {project.owner?.fullName || project.owner?.username}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-white rounded-xl shadow-sm border border-slate-200 p-1 mr-2">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg transition-all ${viewMode === "kanban" ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-100"}`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-all ${viewMode === "list" ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-100"}`}
            >
              <List size={16} />
            </button>
          </div>
          <Button
            onClick={() => setIsProjectInfoOpen(true)}
            variant="outline"
            className="rounded-xl shadow-sm bg-white font-semibold text-slate-700 border-slate-200"
          >
            <Info size={16} className="mr-2" /> Tổng quan
          </Button>

          {isOwner &&
            project.status !== "COMPLETED" &&
            project.status !== "CANCELED" && (
              <>
                {isAllTasksDone && (
                  <Button
                    onClick={handleCompleteProject}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-sm font-semibold"
                  >
                    <Check size={16} className="mr-2" /> Duyệt Hoàn Thành
                  </Button>
                )}
                <Button
                  onClick={handleCancelProject}
                  className="bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-sm font-semibold"
                >
                  <XCircle size={16} className="mr-2" /> Hủy Dự Án
                </Button>
                <Button
                  onClick={() => setIsManageMembersModalOpen(true)}
                  variant="outline"
                  className="rounded-xl shadow-sm text-slate-700 border-slate-200 font-semibold hover:bg-slate-50"
                >
                  <Users size={16} className="mr-2" /> Thành viên
                </Button>
                <Button
                  onClick={() => {
                    setIsTaskModalOpen(true);
                    setActiveTab("info");
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm font-semibold"
                >
                  <Plus size={16} className="mr-2" /> Tạo công việc
                </Button>
              </>
            )}
        </div>
      </div>

      {viewMode === "kanban" && (
        <KanbanBoard
          project={project}
          user={user}
          isOwner={isOwner}
          dragOverColumn={dragOverColumn}
          setDragOverColumn={setDragOverColumn}
          handleDrop={handleDrop}
          setSelectedTask={setSelectedTask}
          handleDeleteTask={handleDeleteTask}
        />
      )}

      {viewMode === "list" && (
        <TaskListView
          project={project}
          isOwner={isOwner}
          setSelectedTask={setSelectedTask}
          handleDeleteTask={handleDeleteTask}
        />
      )}

      {/* --- CÁC MODAL ĐƯỢC GIỮ NGUYÊN ĐỂ KHÔNG BỊ LỖI PROP DRILLING --- */}

      {isProjectInfoOpen && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <FileText size={18} className="text-slate-400" /> Tổng quan dự
                án
              </h2>
              <button
                onClick={() => setIsProjectInfoOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-md transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 md:p-8 overflow-y-auto max-h-[75vh] bg-white">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                <h3 className="text-2xl font-bold text-slate-900 leading-snug">
                  {project.name}
                </h3>
                <span
                  className={`shrink-0 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${project.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-200" : "bg-blue-50 text-blue-700 border-blue-200"}`}
                >
                  {project.status === "COMPLETED"
                    ? "Đã Hoàn Thành"
                    : "Đang Triển Khai"}
                </span>
              </div>
              <div className="space-y-8">
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <AlignLeft size={16} className="text-slate-400" /> Nội dung
                    mô tả
                  </h4>
                  <div className="text-[14px] text-slate-700 leading-relaxed whitespace-pre-wrap pl-4 border-l-[3px] border-slate-200 min-h-[60px]">
                    {project.description || (
                      <span className="text-slate-400 italic">
                        Dự án hiện chưa được cập nhật mô tả chi tiết.
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Thời hạn dự kiến
                    </span>
                    {isEditingDeadline ? (
                      <div className="flex flex-col gap-2 mt-1">
                        <input
                          type="datetime-local"
                          min={getTodayDateTimeString()}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400 font-medium"
                          value={newDeadline}
                          onChange={(e) => setNewDeadline(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            onClick={handleUpdateProjectDeadline}
                            className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3 text-xs rounded-md shadow-sm"
                          >
                            Lưu
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsEditingDeadline(false)}
                            className="h-7 px-3 text-xs rounded-md border-slate-200 text-slate-600"
                          >
                            Hủy
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 group relative">
                        <div className="flex items-center gap-2 text-slate-800 font-semibold text-[15px]">
                          <Calendar size={16} className="text-orange-500" />
                          {project.endDate
                            ? new Date(project.endDate).toLocaleDateString(
                                "vi-VN",
                              )
                            : "Không thời hạn"}
                        </div>
                        {isOwner && project.status !== "COMPLETED" && (
                          <button
                            onClick={() => {
                              const currentDate = project.endDate
                                ? project.endDate.slice(0, 16)
                                : getTodayDateTimeString();
                              setNewDeadline(currentDate);
                              setIsEditingDeadline(true);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-200 rounded-md text-slate-500 transition-all ml-1"
                            title="Thay đổi hạn chót"
                          >
                            <Edit2 size={14} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Trưởng dự án
                    </span>
                    <div className="flex items-center gap-2 text-slate-800 font-semibold text-[15px]">
                      <img
                        src={`https://ui-avatars.com/api/?name=${project.owner?.username}&background=random`}
                        className="w-6 h-6 rounded-full border border-slate-200"
                        alt="owner"
                      />
                      {project.owner?.fullName || project.owner?.username}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <Users size={16} className="text-slate-400" /> Đội ngũ tham
                    gia ({assignableUsers.length})
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {assignableUsers.map((u: any) => (
                      <div
                        key={u.id}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm"
                      >
                        <img
                          src={`https://ui-avatars.com/api/?name=${u.username}&background=random`}
                          className="w-5 h-5 rounded-full"
                          alt="avt"
                        />
                        <span className="text-[13px] font-medium text-slate-700">
                          {u.username}
                        </span>
                        {u.id === project.owner?.id && (
                          <span className="ml-1 text-[9px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                            LEAD
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <Button
                onClick={() => setIsProjectInfoOpen(false)}
                className="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-6 font-semibold text-sm"
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {isManageMembersModalOpen && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white rounded-t-2xl">
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                <Users size={18} className="text-slate-400" /> Quản lý nhân sự
              </h2>
              <button
                onClick={() => setIsManageMembersModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 rounded-md transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto p-6">
              <form
                onSubmit={handleAddMemberToProject}
                className="flex gap-2 mb-6"
              >
                <div className="relative flex-1">
                  <Mail
                    className="absolute left-3 top-2.5 text-slate-400"
                    size={16}
                  />
                  <input
                    type="email"
                    required
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-400 text-sm"
                    placeholder="Email nhân sự..."
                    value={addMemberEmail}
                    onChange={(e) => setAddMemberEmail(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  className="bg-blue-600 text-white rounded-lg px-4 font-medium text-sm"
                >
                  Thêm
                </Button>
              </form>
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Đang tham gia ({assignableUsers.length})
                </h3>
                <div className="space-y-2">
                  {assignableUsers.map((u: any) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl group transition-colors hover:bg-white hover:border-slate-200"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={`https://ui-avatars.com/api/?name=${u.username}&background=random`}
                          className="w-8 h-8 rounded-full"
                          alt="avt"
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-800 leading-tight">
                            {u.username}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {u.email}
                          </p>
                        </div>
                      </div>
                      {u.id === project.owner?.id ? (
                        <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold">
                          OWNER
                        </span>
                      ) : (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isOwner && (
                            <button
                              onClick={() => handleChangeOwner(u.id)}
                              className="p-1.5 hover:bg-slate-200 text-slate-500 rounded-md transition-colors"
                              title="Bàn giao Trưởng dự án"
                            >
                              <ShieldAlert size={16} />
                            </button>
                          )}
                          <button
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-md transition-colors"
                            title="Xóa khỏi dự án"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl flex flex-col overflow-hidden text-slate-900">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
              <h2 className="text-lg font-bold text-slate-800">
                Tạo công việc mới
              </h2>
              <button
                onClick={handleCloseTaskModal}
                className="p-1.5 hover:bg-slate-100 text-slate-400 rounded-md"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex border-b border-slate-100 bg-slate-50">
              <button
                className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider ${activeTab === "info" ? "border-b-[3px] border-blue-600 text-blue-700 bg-blue-50/50" : "text-slate-500 hover:text-slate-700"}`}
                onClick={() => setActiveTab("info")}
              >
                1. Nội dung
              </button>
              <button
                className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider ${activeTab === "assignee" ? "border-b-[3px] border-blue-600 text-blue-700 bg-blue-50/50" : "text-slate-500 hover:text-slate-700"}`}
                onClick={() => setActiveTab("assignee")}
              >
                2. Phân công
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="flex flex-col">
              <div className="p-6 h-[320px] overflow-y-auto">
                {activeTab === "info" ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Tiêu đề
                      </label>
                      <input
                        required
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-blue-400 text-sm font-medium"
                        placeholder="Ví dụ: Thiết kế API..."
                        value={taskForm.title}
                        onChange={(e) =>
                          setTaskForm({ ...taskForm, title: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Mô tả
                      </label>
                      <textarea
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 h-20 resize-none outline-none focus:border-blue-400 text-[13px]"
                        placeholder="Chi tiết yêu cầu..."
                        value={taskForm.description}
                        onChange={(e) =>
                          setTaskForm({
                            ...taskForm,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                          Độ ưu tiên
                        </label>
                        <select
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium outline-none"
                          value={taskForm.priority}
                          onChange={(e) =>
                            setTaskForm({
                              ...taskForm,
                              priority: e.target.value as Priority,
                            })
                          }
                        >
                          <option value="LOW">Thấp</option>
                          <option value="MEDIUM">Trung bình</option>
                          <option value="HIGH">Cao</option>
                          <option value="URGENT">Khẩn cấp</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                          Hạn chót
                        </label>
                        <input
                          type="datetime-local"
                          required
                          min={getTodayDateTimeString()}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium outline-none"
                          value={taskForm.deadline}
                          onChange={(e) =>
                            setTaskForm({
                              ...taskForm,
                              deadline: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <Search
                        className="absolute left-3 top-2 text-slate-400"
                        size={16}
                      />
                      <input
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:border-blue-400"
                        placeholder="Tìm tên thành viên..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <div className="max-h-[220px] overflow-y-auto space-y-1 pr-1">
                      {filteredAssignableUsers.map((u: any) => (
                        <div
                          key={u.id}
                          onClick={() => setSelectedAssignee(u)}
                          className={`p-3 cursor-pointer rounded-xl border transition-colors flex justify-between items-center ${selectedAssignee?.id === u.id ? "bg-blue-50 border-blue-200" : "bg-white border-slate-100 hover:border-slate-300"}`}
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={`https://ui-avatars.com/api/?name=${u.username}&background=random`}
                              className="w-8 h-8 rounded-full"
                              alt="avt"
                            />
                            <div>
                              <p className="font-semibold text-sm text-slate-800">
                                {u.username}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                {u.email}
                              </p>
                            </div>
                          </div>
                          {selectedAssignee?.id === u.id && (
                            <Check size={18} className="text-blue-600" />
                          )}
                        </div>
                      ))}
                      {filteredAssignableUsers.length === 0 && (
                        <p className="text-sm text-slate-400 text-center py-4">
                          Không tìm thấy.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-slate-100 bg-white flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 rounded-lg text-sm font-semibold"
                  onClick={handleCloseTaskModal}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold"
                >
                  Khởi tạo
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <TaskDetailsModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        projectMembers={assignableUsers}
        onTaskUpdated={fetchProject}
        canAssign={isOwner && project?.status !== "COMPLETED"}
      />
    </div>
  );
}
