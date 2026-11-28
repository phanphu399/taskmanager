import { Task, User } from "../../../../../types";
import { DeadlineBadge, PriorityBadge } from "../../../../components/shared/Badge";
import { Calendar, Trash2 } from "lucide-react";

interface Props {
  task: Task;
  user: User | null;
  isOwner: boolean;
  canDrag: boolean;
  onDeleteTask: (e: React.MouseEvent, taskId: number) => void;
  onSelectTask: (task: Task) => void;
}

export const TaskCard = ({ task, user, isOwner, canDrag, onDeleteTask, onSelectTask }: Props) => {
  return (
    <div
      draggable={canDrag}
      onDragStart={(e) => {
        if (!canDrag) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData("taskId", task.id.toString());
      }}
      onClick={() => onSelectTask(task)}
      className={`bg-white p-4 rounded-xl border shadow-sm transition-all group ${
        canDrag
          ? "border-slate-200 hover:border-blue-400 hover:shadow-md hover:ring-1 hover:ring-blue-400 cursor-pointer active:cursor-grabbing"
          : "border-slate-100 cursor-pointer opacity-95 hover:border-slate-300"
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-2 items-center">
          <PriorityBadge priority={task.priority} />
          <DeadlineBadge deadline={task.deadline} status={task.status} />
        </div>
        {isOwner && (
          <button
            onClick={(e) => onDeleteTask(e, task.id)}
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
            {task.assignedTo?.fullName || task.assignedTo?.username || "Chưa gán"}
          </span>
        </div>
        <div
          className={`flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-md border border-slate-100 ${
            task.deadline ? "text-slate-500 bg-slate-50" : "text-transparent bg-transparent border-transparent"
          }`}
        >
          {task.deadline && <Calendar size={12} className="text-slate-400" />}
          {task.deadline
            ? new Date(task.deadline).toLocaleDateString("vi-VN", { month: "short", day: "numeric" })
            : ""}
        </div>
      </div>
    </div>
  );
};