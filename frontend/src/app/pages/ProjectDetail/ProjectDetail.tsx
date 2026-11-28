import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { Project, Task, User, TaskStatus } from "../../../types";
import api from "../../../service/api";
import { useAppStore } from "../../data/useAppStore";
import toast from "react-hot-toast";
import { ProjectHeader } from "./components/ProjectHeader";
import { KanbanBoard } from "./components/KanbanBoard/KanbanBoard";
import { TaskListView } from "./components/TaskListView/TaskListView";
import { CreateTaskModal } from "./components/modals/CreateTaskModal";
import { ManageMembersModal } from "./components/modals/ManageMembersModal";
import { ProjectInfoModal } from "./components/modals/ProjectInfoModal";
import { TaskDetailsModal } from "../../components/TaskDetailsModal";
import { getTodayDateTimeString } from "../../../utils/helpers";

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
  const [isManageMembersModalOpen, setIsManageMembersModalOpen] = useState(false);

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

  useEffect(() => { fetchProject(); }, [id]);

  const assignableUsers = useMemo(() => {
    if (!project) return [];
    const owner = project.owner;
    const members = project.projectMembers?.map((pm) => pm.user) || [];
    const all = owner ? [owner, ...members] : members;
    return all.filter((v, i, a) => v && a.findIndex(t => t.id === v.id) === i);
  }, [project]);

  const isOwner = Boolean(user && project?.owner && project.owner.id === user.id);
  const isAllTasksDone = project?.tasks?.length ? project.tasks.every(t => t.status === "DONE") : false;

  const handleUpdateTaskStatus = async (task: Task, newStatus: TaskStatus) => {
    if (!isOwner && task.assignedTo?.id !== user?.id) return toast.error("Chỉ cập nhật công việc của mình.");
    try {
      await api.put(`/tasks/${task.id}`, { ...task, status: newStatus });
      toast.success("Cập nhật trạng thái thành công!");
      fetchProject();
    } catch (err) { toast.error("Lỗi cập nhật."); }
  };

  const handleDeleteTask = async (taskId: number) => {
    const taskToDelete = project?.tasks?.find(t => t.id === taskId);
    
    if (taskToDelete && taskToDelete.status !== "TO_DO") {
      return toast.error("Chỉ có thể xóa công việc khi đang ở trạng thái CẦN LÀM (TO DO)!");
    }

    if (!window.confirm("Xác nhận xóa công việc?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success("Đã xóa công việc!");
      fetchProject();
    } catch (err) { toast.error("Lỗi xóa công việc."); }
  };

  const handleCompleteProject = async () => {
    if (!window.confirm("Hoàn tất dự án?")) return;
    try {
      const payload = {
        name: project?.name,
        description: project?.description,
        priority: project?.priority,
        startDate: project?.startDate,
        status: "COMPLETED",
        endDate: getTodayDateTimeString(),
        owner: { id: project?.owner?.id }
      };

      await api.put(`/projects/${id}`, payload);
      toast.success("Dự án đã hoàn tất!");
      navigate("/projects/history");
    } catch (error) { toast.error("Lỗi hệ thống."); }
  };

  const handleCancelProject = async () => {
    if (project?.tasks && project.tasks.length > 0) {
      const hasNonToDoTasks = project.tasks.some(t => t.status !== "TO_DO");
      if (hasNonToDoTasks) {
        return toast.error("Không thể hủy dự án! Tất cả công việc phải ở trạng thái CẦN LÀM (TO DO).");
      }
    }

    if (!window.confirm("Hủy dự án này? Hành động này không thể hoàn tác.")) return;
    
    try {
      const payload = {
        name: project?.name,
        description: project?.description,
        priority: project?.priority,
        startDate: project?.startDate,
        status: "CANCELED",
        endDate: getTodayDateTimeString(),
        owner: { id: project?.owner?.id }
      };

      await api.put(`/projects/${id}`, payload);
      toast.success("Đã hủy dự án!");
      navigate("/projects");
    } catch (error) { 
      toast.error("Lỗi hệ thống."); 
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Đang tải dữ liệu...</div>;
  if (!project) return <div className="p-8 text-center text-red-500">Dự án không tồn tại.</div>;

  return (
    <div className="p-4 md:p-8 max-w-[1600px] mx-auto animate-in fade-in text-slate-900">
      <ProjectHeader
        project={project}
        isOwner={isOwner}
        viewMode={viewMode}
        setViewMode={setViewMode}
        isAllTasksDone={isAllTasksDone}
        onRefresh={fetchProject}
        onOpenInfo={() => setIsProjectInfoOpen(true)}
        onOpenMembers={() => setIsManageMembersModalOpen(true)}
        onOpenCreateTask={() => setIsTaskModalOpen(true)}
        onComplete={handleCompleteProject}
        onCancel={handleCancelProject}
      />

      {viewMode === "kanban" ? (
        <KanbanBoard project={project} user={user} isOwner={isOwner} onUpdateTaskStatus={handleUpdateTaskStatus} onDeleteTask={handleDeleteTask} onSelectTask={setSelectedTask} />
      ) : (
        <TaskListView project={project} isOwner={isOwner} onDeleteTask={handleDeleteTask} onSelectTask={setSelectedTask} />
      )}

      {isProjectInfoOpen && <ProjectInfoModal project={project} isOwner={isOwner} assignableUsers={assignableUsers} onClose={() => setIsProjectInfoOpen(false)} onRefresh={fetchProject} />}
      
      {isManageMembersModalOpen && (
        <ManageMembersModal 
          projectId={id as string} 
          currentOwnerId={project.owner?.id} 
          isOwner={isOwner} 
          assignableUsers={assignableUsers} 
          projectTasks={project.tasks}
          onClose={() => setIsManageMembersModalOpen(false)} 
          onRefresh={fetchProject} 
        />
      )}
      
      {isTaskModalOpen && <CreateTaskModal projectId={id as string} assignableUsers={assignableUsers} onClose={() => setIsTaskModalOpen(false)} onSuccess={fetchProject} />}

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