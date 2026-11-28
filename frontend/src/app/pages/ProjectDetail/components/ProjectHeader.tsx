import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Edit2, LayoutGrid, List, Info, Check, XCircle, Users, Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Project } from "../../../../types";
import api from "../../../../service/api";
import toast from "react-hot-toast";

interface Props {
  project: Project;
  isOwner: boolean;
  viewMode: "kanban" | "list";
  setViewMode: (v: "kanban" | "list") => void;
  isAllTasksDone: boolean;
  onRefresh: () => void;
  onOpenInfo: () => void;
  onOpenMembers: () => void;
  onOpenCreateTask: () => void;
  onComplete: () => void;
  onCancel: () => void;
}

export const ProjectHeader = ({ project, isOwner, viewMode, setViewMode, isAllTasksDone, onRefresh, onOpenInfo, onOpenMembers, onOpenCreateTask, onComplete, onCancel }: Props) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");

  const handleUpdateProjectName = async () => {
    if (!newName.trim()) return toast.error("Tên dự án không được để trống!");
    if (newName === project.name) return setIsEditingName(false);
    try {
      await api.put(`/projects/${project.id}`, { ...project, name: newName, owner: { id: project.owner?.id } });
      toast.success("Đổi tên dự án thành công!");
      setIsEditingName(false);
      onRefresh();
    } catch (error) {
      toast.error("Lỗi khi cập nhật tên dự án.");
    }
  };

  const isCompletedOrCanceled = project.status === "COMPLETED" || project.status === "CANCELED";

  return (
    <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
      <div className="flex items-center gap-4">
        <Link to="/projects" className="p-2 hover:bg-slate-100 bg-white border border-slate-200 rounded-full transition-colors text-slate-600 shadow-sm">
          <ArrowLeft size={20} />
        </Link>
        <div>
          {isEditingName ? (
            <div className="flex items-center gap-3">
              <input type="text" className="text-2xl md:text-3xl font-bold border-b-2 border-blue-400 outline-none bg-transparent py-1 w-full max-w-md" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateProjectName(); if (e.key === 'Escape') setIsEditingName(false); }} />
              <Button onClick={handleUpdateProjectName} className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs rounded-md shadow-sm">Lưu</Button>
              <Button variant="outline" onClick={() => setIsEditingName(false)} className="h-8 px-3 text-xs rounded-md">Hủy</Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 group">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{project.name}</h1>
              {isOwner && !isCompletedOrCanceled && (
                <button onClick={() => { setNewName(project.name); setIsEditingName(true); }} className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-200 rounded-md text-slate-500">
                  <Edit2 size={18} />
                </button>
              )}
            </div>
          )}
          <div className="text-slate-500 text-sm flex items-center gap-2 mt-1">
            Trưởng dự án: <span className="font-semibold text-slate-700">{project.owner?.fullName || project.owner?.username}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex bg-white rounded-xl shadow-sm border border-slate-200 p-1 mr-2">
          <button onClick={() => setViewMode("kanban")} className={`p-1.5 rounded-lg transition-all ${viewMode === "kanban" ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-100"}`}><LayoutGrid size={16} /></button>
          <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-lg transition-all ${viewMode === "list" ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-100"}`}><List size={16} /></button>
        </div>
        <Button onClick={onOpenInfo} variant="outline" className="rounded-xl shadow-sm bg-white font-semibold text-slate-700 border-slate-200"><Info size={16} className="mr-2" /> Tổng quan</Button>
        {isOwner && !isCompletedOrCanceled && (
          <>
            {isAllTasksDone && <Button onClick={onComplete} className="bg-green-600 text-white rounded-xl font-semibold"><Check size={16} className="mr-2" /> Duyệt Hoàn Thành</Button>}
            <Button onClick={onCancel} className="bg-red-600 text-white rounded-xl font-semibold"><XCircle size={16} className="mr-2" /> Hủy Dự Án</Button>
            <Button onClick={onOpenMembers} variant="outline" className="rounded-xl text-slate-700 font-semibold"><Users size={16} className="mr-2" /> Thành viên</Button>
            <Button onClick={onOpenCreateTask} className="bg-blue-600 text-white rounded-xl font-semibold"><Plus size={16} className="mr-2" /> Tạo công việc</Button>
          </>
        )}
      </div>
    </div>
  );
};