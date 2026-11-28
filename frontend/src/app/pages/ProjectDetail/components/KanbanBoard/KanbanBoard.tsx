import { useState } from "react";
import { Task, Project, User, TaskStatus } from "../../../../../types";
import { DeadlineBadge, PriorityBadge } from "../../../../components/shared/Badge";
import { Calendar, Trash2 } from "lucide-react";

interface Props {
  project: Project;
  user: User | null;
  isOwner: boolean;
  onUpdateTaskStatus: (task: Task, status: TaskStatus) => void;
  onDeleteTask: (taskId: number) => void;
  onSelectTask: (task: Task) => void;
}

export const KanbanBoard = ({ project, user, isOwner, onUpdateTaskStatus, onDeleteTask, onSelectTask }: Props) => {
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const kanbanColumns = [
    { id: "TO_DO", title: "CẦN LÀM", topBorder: "border-t-slate-400", bg: "bg-slate-100/50", dot: "bg-slate-400" },
    { id: "IN_PROGRESS", title: "ĐANG LÀM", topBorder: "border-t-blue-500", bg: "bg-blue-50/40", dot: "bg-blue-500" },
    { id: "IN_REVIEW", title: "CHỜ DUYỆT", topBorder: "border-t-orange-400", bg: "bg-orange-50/40", dot: "bg-orange-500" },
    { id: "DONE", title: "HOÀN TẤT", topBorder: "border-t-green-500", bg: "bg-green-50/40", dot: "bg-green-500" },
  ];

  const handleDrop = (e: React.DragEvent, newStatus: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskIdStr = e.dataTransfer.getData("taskId");
    const taskToMove = project.tasks?.find(t => t.id.toString() === taskIdStr);
    if (!taskToMove || taskToMove.status === newStatus) return;
    onUpdateTaskStatus(taskToMove, newStatus);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 overflow-x-auto pb-4 items-start">
      {kanbanColumns.map((column) => {
        const columnTasks = project.tasks?.filter((t) => t.status === column.id) || [];
        return (
          <div
            key={column.id}
            className={`flex flex-col min-w-[280px] w-full rounded-2xl border border-slate-200 overflow-hidden transition-all duration-200 ${dragOverColumn === column.id ? "ring-2 ring-blue-400 bg-white" : "bg-white shadow-sm"}`}
            onDragOver={(e) => { e.preventDefault(); setDragOverColumn(column.id); }}
            onDrop={(e) => handleDrop(e, column.id as TaskStatus)}
            onDragLeave={() => setDragOverColumn(null)}
          >
            <div className={`p-4 border-b flex items-center justify-between bg-slate-50/50 border-t-4 ${column.topBorder}`}>
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${column.dot}`} />
                <h2 className="font-bold text-slate-700 uppercase text-xs">{column.title}</h2>
              </div>
              <span className="bg-white border text-xs px-2.5 py-0.5 rounded-full font-bold shadow-sm">{columnTasks.length}</span>
            </div>
            <div className={`flex-1 p-3 min-h-[60vh] flex flex-col gap-3 ${column.bg}`}>
              {columnTasks.map((task) => {
                const isTaskAssignee = task.assignedTo?.id === user?.id;
                const canDrag = project?.status !== "COMPLETED" && (isOwner || (isTaskAssignee && (task.status === "TO_DO" || task.status === "IN_PROGRESS")));

                return (
                  <div
                    key={task.id} draggable={canDrag}
                    onDragStart={(e) => canDrag && e.dataTransfer.setData("taskId", task.id.toString())}
                    onClick={() => onSelectTask(task)}
                    className={`bg-white p-4 rounded-xl border shadow-sm transition-all group ${canDrag ? "cursor-pointer hover:border-blue-400" : "cursor-pointer opacity-95"}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex gap-2 items-center">
                        <PriorityBadge priority={task.priority} />
                        <DeadlineBadge deadline={task.deadline} status={task.status} />
                      </div>
                      {isOwner && (
                        <button onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 mb-4">{task.title}</h4>
                    <div className="flex items-center justify-between border-t pt-3">
                      <div className="flex items-center gap-2">
                        <img src={`https://ui-avatars.com/api/?name=${task.assignedTo?.username || "?"}`} className="w-6 h-6 rounded-full" alt="avt" />
                        <span className="text-xs font-semibold">{task.assignedTo?.fullName || task.assignedTo?.username || "Chưa gán"}</span>
                      </div>
                      {task.deadline && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-50 px-2 py-1 rounded-md">
                          <Calendar size={12} /> {new Date(task.deadline).toLocaleDateString("vi-VN", { month: "short", day: "numeric" })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};