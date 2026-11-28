import { useState } from "react";
import { X, FileText, AlignLeft, Calendar, Edit2, Users } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Project, User } from "../../../../../types";
import api from "../../../../../service/api";
import { getTodayDateTimeString } from "../../../../../utils/helpers";
import toast from "react-hot-toast";

interface Props {
  project: Project;
  isOwner: boolean;
  assignableUsers: User[];
  onClose: () => void;
  onRefresh: () => void;
}

export const ProjectInfoModal = ({ project, isOwner, assignableUsers, onClose, onRefresh }: Props) => {
  const [isEditingDeadline, setIsEditingDeadline] = useState(false);
  const [newDeadline, setNewDeadline] = useState("");

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [newDescription, setNewDescription] = useState("");

  const handleUpdateProjectDeadline = async () => {
    if (!newDeadline) return toast.error("Vui lòng chọn thời hạn hợp lệ!");
    if (new Date(newDeadline) < new Date()) {
      return toast.error("Hạn chót không được nằm trong quá khứ!");
    }

    try {
      const payload = {
        name: project.name,
        description: project.description,
        status: project.status,
        priority: project.priority,
        startDate: project.startDate,
        endDate: newDeadline,
        owner: { id: project.owner?.id },
      };

      await api.put(`/projects/${project.id}`, payload);
      toast.success("Cập nhật thời hạn dự án thành công!");
      setIsEditingDeadline(false);
      onRefresh();
    } catch (error) {
      toast.error("Lỗi khi cập nhật thời hạn dự án.");
    }
  };

  const handleUpdateProjectDescription = async () => {
    try {
      const payload = {
        name: project.name,
        description: newDescription,
        status: project.status,
        priority: project.priority,
        startDate: project.startDate,
        endDate: project.endDate,
        owner: { id: project.owner?.id },
      };

      await api.put(`/projects/${project.id}`, payload);
      toast.success("Cập nhật mô tả dự án thành công!");
      setIsEditingDescription(false);
      onRefresh();
    } catch (error) {
      toast.error("Lỗi khi cập nhật mô tả dự án.");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <FileText size={18} className="text-slate-400" /> Tổng quan dự án
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-md transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 md:p-8 overflow-y-auto max-h-[75vh] bg-white">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
            <h3 className="text-2xl font-bold text-slate-900 leading-snug">{project.name}</h3>
            <span className={`shrink-0 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${project.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-200" : "bg-blue-50 text-blue-700 border-blue-200"}`}>
              {project.status === "COMPLETED" ? "Đã Hoàn Thành" : "Đang Triển Khai"}
            </span>
          </div>
          <div className="space-y-8">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-[13px] font-semibold text-slate-800 flex items-center gap-2">
                  <AlignLeft size={16} className="text-slate-400" /> Nội dung mô tả
                </h4>
                {isOwner && project.status !== "COMPLETED" && !isEditingDescription && (
                  <button
                    onClick={() => {
                      setNewDescription(project.description || "");
                      setIsEditingDescription(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-xs font-bold transition-colors"
                  >
                    <Edit2 size={14} /> Sửa mô tả
                  </button>
                )}
              </div>
              
              {/* Vùng hiển thị hoặc form nhập liệu mô tả */}
              {isEditingDescription ? (
                <div className="flex flex-col gap-3">
                  <textarea
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 min-h-[120px] resize-y"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Nhập mô tả chi tiết cho dự án..."
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button type="button" onClick={handleUpdateProjectDescription} className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3 text-xs rounded-md shadow-sm">Lưu thay đổi</Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditingDescription(false)} className="h-7 px-3 text-xs rounded-md border-slate-200 text-slate-600">Hủy</Button>
                  </div>
                </div>
              ) : (
                <div className="text-[14px] text-slate-700 leading-relaxed whitespace-pre-wrap pl-4 border-l-[3px] border-slate-200 min-h-[60px]">
                  {project.description || <span className="text-slate-400 italic">Dự án hiện chưa được cập nhật mô tả chi tiết.</span>}
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-slate-50 rounded-xl border border-slate-100">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Thời hạn dự kiến</span>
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
                      <Button type="button" onClick={handleUpdateProjectDeadline} className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3 text-xs rounded-md shadow-sm">Lưu</Button>
                      <Button type="button" variant="outline" onClick={() => setIsEditingDeadline(false)} className="h-7 px-3 text-xs rounded-md border-slate-200 text-slate-600">Hủy</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-slate-800 font-semibold text-[15px]">
                      <Calendar size={16} className="text-orange-500" />
                      {project.endDate ? new Date(project.endDate).toLocaleDateString("vi-VN") : "Không thời hạn"}
                    </div>
                    {isOwner && project.status !== "COMPLETED" && (
                      <button
                        onClick={() => {
                          const currentDate = project.endDate ? project.endDate.slice(0, 16) : getTodayDateTimeString();
                          setNewDeadline(currentDate);
                          setIsEditingDeadline(true);
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-md text-xs font-bold transition-colors"
                      >
                        <Edit2 size={12} /> Sửa
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Trưởng dự án</span>
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-[15px]">
                  <img src={`https://ui-avatars.com/api/?name=${project.owner?.username}&background=random`} className="w-6 h-6 rounded-full border border-slate-200" alt="owner" />
                  {project.owner?.fullName || project.owner?.username}
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-[13px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Users size={16} className="text-slate-400" /> Đội ngũ tham gia ({assignableUsers.length})
              </h4>
              <div className="flex flex-wrap gap-3">
                {assignableUsers.map((u: any) => (
                  <div key={u.id} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm">
                    <img src={`https://ui-avatars.com/api/?name=${u.username}&background=random`} className="w-5 h-5 rounded-full" alt="avt" />
                    <span className="text-[13px] font-medium text-slate-700">{u.username}</span>
                    {u.id === project.owner?.id && <span className="ml-1 text-[9px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">LEAD</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <Button onClick={onClose} className="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-6 font-semibold text-sm">
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
};