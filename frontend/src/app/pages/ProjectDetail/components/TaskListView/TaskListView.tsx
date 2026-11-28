import { Task, Project, User } from "../../../../../types";
import { PriorityBadge, StatusBadge, DeadlineBadge } from "../../../../components/shared/Badge";
import { Trash2 } from "lucide-react";

interface Props {
  project: Project;
  isOwner: boolean;
  onDeleteTask: (taskId: number) => void;
  onSelectTask: (task: Task) => void;
}

export const TaskListView = ({ project, isOwner, onDeleteTask, onSelectTask }: Props) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="p-4 pl-6 text-xs font-semibold text-slate-500 uppercase">Công việc</th>
            <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Trạng thái</th>
            <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Phụ trách</th>
            <th className="p-4 text-xs font-semibold text-slate-500 uppercase text-right pr-6">Hạn chót & Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {project.tasks?.map((task) => (
            <tr key={task.id} onClick={() => onSelectTask(task)} className="hover:bg-slate-50 cursor-pointer group">
              <td className="p-4 pl-6">
                <p className="font-semibold text-sm mb-1.5">{task.title}</p>
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="p-4"><StatusBadge status={task.status} /></td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <img src={`https://ui-avatars.com/api/?name=${task.assignedTo?.username || "?"}`} className="w-6 h-6 rounded-full" alt="avt" />
                  <span className="text-sm font-medium">{task.assignedTo?.username || "Chưa phân công"}</span>
                </div>
              </td>
              <td className="p-4 text-right pr-6 flex justify-end gap-3 items-center">
                <DeadlineBadge deadline={task.deadline} status={task.status} />
                <span className="text-sm">{task.deadline ? new Date(task.deadline).toLocaleDateString("vi-VN") : "---"}</span>
                {isOwner && (
                  <button onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }} className="p-1 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};