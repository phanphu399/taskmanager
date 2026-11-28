import React from "react";
import { Trash2, Calendar } from "lucide-react";
import { Task, Project, User, TaskStatus } from "../../types";
import { DeadlineBadge, renderPriority } from "./ProjectDetailHelpers";

interface KanbanBoardProps {
  project: Project;
  user: User | null;
  isOwner: boolean | null | undefined;
  dragOverColumn: string | null;
  setDragOverColumn: (col: string | null) => void;
  handleDrop: (e: React.DragEvent, status: TaskStatus) => void;
  setSelectedTask: (task: Task) => void;
  handleDeleteTask: (e: React.MouseEvent, taskId: number) => void;
}

export default function KanbanBoard({
  project,
  user,
  isOwner,
  dragOverColumn,
  setDragOverColumn,
  handleDrop,
  setSelectedTask,
  handleDeleteTask,
}: KanbanBoardProps) {
  const kanbanColumns = [
    {
      id: "TO_DO",
      title: "CẦN LÀM",
      topBorder: "border-t-slate-400",
      bg: "bg-slate-100/50",
      dot: "bg-slate-400",
    },
    {
      id: "IN_PROGRESS",
      title: "ĐANG LÀM",
      topBorder: "border-t-blue-500",
      bg: "bg-blue-50/40",
      dot: "bg-blue-500",
    },
    {
      id: "IN_REVIEW",
      title: "CHỜ DUYỆT",
      topBorder: "border-t-orange-400",
      bg: "bg-orange-50/40",
      dot: "bg-orange-500",
    },
    {
      id: "DONE",
      title: "HOÀN TẤT",
      topBorder: "border-t-green-500",
      bg: "bg-green-50/40",
      dot: "bg-green-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 overflow-x-auto pb-4 items-start">
      {kanbanColumns.map((column) => {
        const columnTasks =
          project.tasks?.filter((t) => t.status === column.id) || [];
        return (
          <div
            key={column.id}
            className={`flex flex-col min-w-[280px] w-full rounded-2xl border border-slate-200 overflow-hidden transition-all duration-200 ${dragOverColumn === column.id ? "ring-2 ring-blue-400 shadow-xl scale-[1.01] bg-white" : "shadow-sm bg-white"}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverColumn(column.id);
            }}
            onDrop={(e) => handleDrop(e, column.id as TaskStatus)}
            onDragLeave={() => setDragOverColumn(null)}
          >
            <div
              className={`p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 border-t-4 ${column.topBorder}`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${column.dot}`} />
                <h2 className="font-bold text-slate-700 uppercase text-xs tracking-wider">
                  {column.title}
                </h2>
              </div>
              <span className="bg-white border border-slate-200 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-bold shadow-sm">
                {columnTasks.length}
              </span>
            </div>
            <div
              className={`flex-1 p-3 min-h-[60vh] flex flex-col gap-3 ${column.bg}`}
            >
              {columnTasks.map((task: Task) => {
                const isTaskAssignee = task.assignedTo?.id === user?.id;
                const canDrag =
                  project?.status !== "COMPLETED" &&
                  (isOwner ||
                    (isTaskAssignee &&
                      (task.status === "TO_DO" ||
                        task.status === "IN_PROGRESS")));

                return (
                  <div
                    key={task.id}
                    draggable={canDrag}
                    onDragStart={(e) => {
                      if (!canDrag) {
                        e.preventDefault();
                        return;
                      }
                      e.dataTransfer.setData("taskId", task.id.toString());
                    }}
                    onClick={() => setSelectedTask(task)}
                    className={`bg-white p-4 rounded-xl border shadow-sm transition-all group ${canDrag ? "border-slate-200 hover:border-blue-400 hover:shadow-md hover:ring-1 hover:ring-blue-400 cursor-pointer active:cursor-grabbing" : "border-slate-100 cursor-pointer opacity-95 hover:border-slate-300"}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex gap-2 items-center">
                        {renderPriority(task.priority)}
                        <DeadlineBadge
                          deadline={task.deadline}
                          status={task.status}
                        />
                      </div>
                      {isOwner && (
                        <button
                          onClick={(e) => handleDeleteTask(e, task.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:bg-red-50 hover:text-red-600 rounded transition-all"
                          title="Xóa công việc"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 mb-4 leading-snug line-clamp-2">
                      {task.title}
                    </h4>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <img
                          src={`https://ui-avatars.com/api/?name=${task.assignedTo?.username || "?"}&background=random`}
                          className="w-6 h-6 rounded-full border border-slate-100"
                          alt="avt"
                        />
                        <span className="text-xs font-semibold text-slate-600 truncate max-w-[100px]">
                          {task.assignedTo?.fullName ||
                            task.assignedTo?.username ||
                            "Chưa gán"}
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-md border border-slate-100 ${task.deadline ? "text-slate-500 bg-slate-50" : "text-transparent bg-transparent border-transparent"}`}
                      >
                        {task.deadline && (
                          <Calendar size={12} className="text-slate-400" />
                        )}
                        {task.deadline
                          ? new Date(task.deadline).toLocaleDateString(
                              "vi-VN",
                              { month: "short", day: "numeric" },
                            )
                          : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
              {columnTasks.length === 0 && (
                <div className="flex-1 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center m-1 opacity-60">
                  <span className="text-xs font-medium text-slate-400">
                    Kéo thả vào đây
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
