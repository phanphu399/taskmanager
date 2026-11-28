import { useState } from "react";
import { X, Search, Check, AlertCircle, Calendar, AlignLeft } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { User, TaskStatus, Priority } from "../../../../../types";
import api from "../../../../../service/api";
import { getTodayDateTimeString } from "../../../../../utils/helpers";
import toast from "react-hot-toast";

interface Props {
  projectId: string;
  assignableUsers: User[];
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateTaskModal = ({ projectId, assignableUsers, onClose, onSuccess }: Props) => {
  const [activeTab, setActiveTab] = useState<"info" | "assignee">("info");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState<User | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    status: "TO_DO" as TaskStatus,
    priority: "MEDIUM" as Priority,
    deadline: "",
  });

  const filteredUsers = assignableUsers.filter((u) =>
    (u.fullName || u.username).toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Ràng buộc toàn bộ dữ liệu (Validation)
    if (!taskForm.title.trim()) {
      setActiveTab("info");
      return toast.error("Vui lòng nhập tiêu đề công việc!");
    }
    if (!taskForm.description.trim()) {
      setActiveTab("info");
      return toast.error("Vui lòng nhập mô tả công việc!");
    }
    if (!taskForm.deadline) {
      setActiveTab("info");
      return toast.error("Vui lòng chọn hạn chót!");
    }
    if (new Date(taskForm.deadline) < new Date()) {
      setActiveTab("info");
      return toast.error("Hạn chót không được nằm trong quá khứ!");
    }
    if (!selectedAssignee) {
      setActiveTab("assignee");
      return toast.error("Vui lòng chọn người phụ trách công việc!");
    }
    try {
      let deadline = taskForm.deadline;
      if (deadline && deadline.length === 16) deadline += ":00";
      
      const res = await api.post(`/tasks/project/${projectId}`, { ...taskForm, deadline: deadline || null });
      const newTaskId = res.data?.data?.id || res.data?.id;
      
      if (newTaskId && selectedAssignee) {
        await api.put(`/tasks/${newTaskId}/assign/${selectedAssignee.id}`);
      }
      
      toast.success("Tạo công việc thành công!");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error("Lỗi khi khởi tạo công việc.");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-slate-800">Tạo công việc mới</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 bg-slate-50">
          <button
            type="button"
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === "info" ? "text-blue-700 border-b-[3px] border-blue-600 bg-blue-50/50" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`}
            onClick={() => setActiveTab("info")}
          >
            1. Nội dung
          </button>
          <button
            type="button"
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors relative ${activeTab === "assignee" ? "text-blue-700 border-b-[3px] border-blue-600 bg-blue-50/50" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`}
            onClick={() => setActiveTab("assignee")}
          >
            2. Phân công
            {!selectedAssignee && <span className="absolute top-3 right-8 w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="p-6 h-[340px] overflow-y-auto bg-white">
            
            {/* Tab 1: Nội dung */}
            {activeTab === "info" ? (
              <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Tiêu đề <span className="text-red-500">*</span></label>
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white transition-colors font-medium text-slate-800"
                    placeholder="Nhập tên công việc..."
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><AlignLeft size={12}/> Mô tả <span className="text-red-500">*</span></label>
                  <textarea
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 h-20 resize-none outline-none focus:border-blue-400 focus:bg-white transition-colors text-sm text-slate-700"
                    placeholder="Chi tiết yêu cầu công việc..."
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><AlertCircle size={12}/> Ưu tiên <span className="text-red-500">*</span></label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium outline-none focus:border-blue-400 focus:bg-white transition-colors text-slate-700"
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as Priority })}
                    >
                      <option value="LOW">Thấp</option>
                      <option value="MEDIUM">Trung bình</option>
                      <option value="HIGH">Cao</option>
                      <option value="URGENT">Khẩn cấp</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Calendar size={12}/> Hạn chót <span className="text-red-500">*</span></label>
                    <input
                      type="datetime-local"
                      min={getTodayDateTimeString()}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium outline-none focus:border-blue-400 focus:bg-white transition-colors text-slate-700"
                      value={taskForm.deadline}
                      onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ) : (
              
              /* Tab 2: Phân công */
              <div className="space-y-3 animate-in slide-in-from-right-2 duration-300 h-full flex flex-col">
                <div className="relative shrink-0">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400 focus:bg-white transition-colors"
                    placeholder="Tìm tên, username hoặc email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex-1 overflow-y-auto space-y-2 pr-1 pb-2">
                  {filteredUsers.map((u) => {
                    const isSelected = selectedAssignee?.id === u.id;
                    return (
                      <div
                        key={u.id}
                        onClick={() => setSelectedAssignee(u)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                          isSelected 
                            ? 'bg-blue-50 border-blue-400 shadow-sm ring-1 ring-blue-400' 
                            : 'bg-white border-slate-100 hover:border-slate-300 hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={`https://ui-avatars.com/api/?name=${u.username}&background=random`}
                            className="w-9 h-9 rounded-full border border-slate-200 shadow-sm"
                            alt="avatar"
                          />
                          <div>
                            <p className={`text-sm font-bold ${isSelected ? 'text-blue-900' : 'text-slate-800 group-hover:text-blue-600'}`}>
                              {u.fullName || u.username}
                            </p>
                            <p className="text-[10px] font-medium text-slate-500 mt-0.5">
                              @{u.username} {u.email && `• ${u.email}`}
                            </p>
                          </div>
                        </div>
                        {isSelected ? (
                          <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-sm animate-in zoom-in">
                            <Check size={14} className="text-white" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-200 group-hover:border-blue-300 transition-colors" />
                        )}
                      </div>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 py-8">
                      <Search size={32} className="opacity-20 mb-2" />
                      <p className="text-sm font-medium">Không tìm thấy thành viên nào.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-5 border-t border-slate-100 bg-slate-50 flex gap-3 shrink-0">
            <Button type="button" variant="outline" className="flex-1 rounded-xl font-bold bg-white" onClick={onClose}>
              Hủy bỏ
            </Button>
            <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm">
              Khởi tạo công việc
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};