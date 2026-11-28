import React from "react";
import { Trash2 } from "lucide-react";
import { Task, Project } from "../../types";
import {
  DeadlineBadge,
  renderPriority,
  renderStatusBadge,
} from "./ProjectDetailHelpers";

interface TaskListViewProps {
  project: Project;
  isOwner: boolean | null | undefined;
  setSelectedTask: (task: Task) => void;
  handleDeleteTask: (e: React.MouseEvent, taskId: number) => void;
}

export default function TaskListView({
  project,
  isOwner,
  setSelectedTask,
  handleDeleteTask,
}: TaskListViewProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 pl-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Công việc
              </th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Trạng thái
              </th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Phụ trách
              </th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right pr-6">
                Hạn chót & Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {project.tasks?.map((task) => (
              <tr
                key={task.id}
                className="hover:bg-slate-50 transition-colors group cursor-pointer"
                onClick={() => setSelectedTask(task)}
              >
                <td className="p-4 pl-6">
                  <p className="font-semibold text-slate-900 text-sm mb-1.5 group-hover:text-blue-600 transition-colors">
                    {task.title}
                  </p>
                  {renderPriority(task.priority)}
                </td>
                <td className="p-4">{renderStatusBadge(task.status)}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <img
                      src={`https://ui-avatars.com/api/?name=${task.assignedTo?.username || "?"}&background=random`}
                      className="w-6 h-6 rounded-full border border-slate-200"
                      alt="avt"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      {task.assignedTo?.fullName ||
                        task.assignedTo?.username ||
                        "Chưa phân công"}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-right pr-6 text-sm font-medium text-slate-500">
                  <div className="flex items-center justify-end gap-3">
                    <DeadlineBadge
                      deadline={task.deadline}
                      status={task.status}
                    />
                    {task.deadline
                      ? new Date(task.deadline).toLocaleDateString("vi-VN")
                      : "---"}
                    {isOwner && (
                      <button
                        onClick={(e) => handleDeleteTask(e, task.id)}
                        className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all opacity-0 group-hover:opacity-100"
                        title="Xóa công việc"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
