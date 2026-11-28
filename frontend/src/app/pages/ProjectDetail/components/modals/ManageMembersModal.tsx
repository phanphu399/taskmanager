import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { X, Mail, Users, ShieldAlert, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { User, Task } from "../../../../../types";
import api from "../../../../../service/api";
import toast from "react-hot-toast";

interface Props {
  projectId: string;
  currentOwnerId?: number;
  isOwner: boolean;
  assignableUsers: User[];
  projectTasks?: Task[];
  onClose: () => void;
  onRefresh: () => void;
}

export const ManageMembersModal = ({ projectId, currentOwnerId, isOwner, assignableUsers, projectTasks, onClose, onRefresh }: Props) => {
  const navigate = useNavigate();
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [addMemberEmail, setAddMemberEmail] = useState("");
  const [reassignState, setReassignState] = useState<{ user: User, tasks: Task[] } | null>(null);
  const [selectedNewAssignee, setSelectedNewAssignee] = useState<string>("DELETE");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api
      .get(`/users`)
      .then((res) => {
        if (isMounted)
          setSystemUsers(res.data?.data?.filter((u: User) => u.role === "USER" || u.role === "ADMIN") || []);
      })
      .catch(() => {
        if (isMounted) toast.error("Không thể tải danh sách người dùng.");
      });
    return () => { isMounted = false; };
  }, []);

  const handleAddMemberToProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const userToAdd = systemUsers.find((u) => u.email === addMemberEmail);
    if (!userToAdd) return toast.error("Không tìm thấy email hệ thống.");
    if (assignableUsers.some((u) => u.id === userToAdd.id)) return toast.error("Người này đã tham gia dự án.");
    try {
      await api.post(`/projects/${projectId}/members/${userToAdd.id}`);
      toast.success("Đã thêm thành viên!");
      setAddMemberEmail("");
      onRefresh();
    } catch (err) {
      toast.error("Lỗi thêm thành viên.");
    }
  };

  const handleChangeOwner = async (newOwnerId: number) => {
    if (!window.confirm("CẢNH BÁO: Bàn giao quyền Trưởng dự án không thể hoàn tác. Tiếp tục?")) return;
    try {
      await api.put(`/projects/${projectId}/leader/${newOwnerId}`);
      toast.success("Bàn giao quyền Trưởng dự án thành công!");
      onClose();
      navigate("/projects");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi khi chuyển quyền.");
    }
  };

  const handleRemoveMemberClick = (user: User) => {
    const userTasks = projectTasks?.filter((t) => t.assignedTo?.id === user.id) || [];
    
    if (userTasks.length > 0) {
      setReassignState({ user, tasks: userTasks });
      setSelectedNewAssignee("DELETE");
    } else {
      if (!window.confirm("Xác nhận xóa thành viên này khỏi dự án? Hành động này không thể hoàn tác.")) return;
      executeRemoveMember(user.id, [], "DELETE");
    }
  };

  const executeRemoveMember = async (userId: number, tasksToHandle: Task[], action: string) => {
    setIsProcessing(true);
    try {
      if (tasksToHandle.length > 0) {
        if (action === "DELETE") {
          await Promise.all(tasksToHandle.map(t => api.delete(`/tasks/${t.id}`)));
        } else {
          const newAssigneeId = parseInt(action);
          await Promise.all(tasksToHandle.map(t => api.put(`/tasks/${t.id}/assign/${newAssigneeId}`)));
        }
      }

      await api.delete(`/projects/${projectId}/members/${userId}`);
      
      toast.success("Đã xóa thành viên và cập nhật công việc thành công!");
      setReassignState(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi trong quá trình xử lý dữ liệu.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl flex flex-col max-h-[85vh] overflow-hidden">
        {reassignState ? (
          <div className="flex flex-col h-full bg-white animate-in slide-in-from-right-8 duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-amber-50 rounded-t-2xl shrink-0">
              <h2 className="text-base font-bold flex items-center gap-2 text-amber-800">
                <AlertTriangle size={18} /> Thay đổi phân công
              </h2>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
              <p className="text-sm text-slate-700 leading-relaxed mb-4">
                Thành viên <span className="font-bold text-slate-900">{reassignState.user.username}</span> đang phụ trách <span className="font-bold text-red-600">{reassignState.tasks.length} công việc</span>. Bạn muốn xử lý thế nào trước khi xóa người này khỏi dự án?
              </p>
              
              <div className="space-y-2 mb-6">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Quyết định hành động:</label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 text-slate-800 shadow-sm transition-all"
                  value={selectedNewAssignee}
                  onChange={(e) => setSelectedNewAssignee(e.target.value)}
                  disabled={isProcessing}
                >
                  <option value="DELETE">🗑️ Xóa toàn bộ {reassignState.tasks.length} công việc này</option>
                  <optgroup label="Chuyển giao cho thành viên khác:">
                    {assignableUsers
                      .filter(u => u.id !== reassignState.user.id) // Loại bỏ chính người bị xóa
                      .map(u => (
                        <option key={u.id} value={u.id}>👤 {u.fullName || u.username}</option>
                      ))}
                  </optgroup>
                </select>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 max-h-32 overflow-y-auto">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Danh sách công việc ảnh hưởng:</p>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                  {reassignState.tasks.map(t => (
                    <li key={t.id} className="truncate font-medium">{t.title}</li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="p-5 border-t border-slate-100 flex gap-3 bg-slate-50 shrink-0">
              <Button type="button" variant="outline" className="flex-1 rounded-xl bg-white font-bold text-slate-600" onClick={() => setReassignState(null)} disabled={isProcessing}>
                Quay lại
              </Button>
              <Button 
                type="button" 
                className={`flex-1 text-white rounded-xl shadow-sm font-bold transition-all ${selectedNewAssignee === 'DELETE' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                onClick={() => executeRemoveMember(reassignState.user.id, reassignState.tasks, selectedNewAssignee)}
                disabled={isProcessing}
              >
                {isProcessing ? "Đang xử lý..." : "Xác nhận xóa"}
              </Button>
            </div>
          </div>

        ) : (
          <>
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white rounded-t-2xl shrink-0">
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                <Users size={18} className="text-slate-400" /> Quản lý nhân sự
              </h2>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-100 text-slate-400 rounded-md transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              <form onSubmit={handleAddMemberToProject} className="flex gap-2 mb-6">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input
                    type="email"
                    required
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-400 text-sm"
                    placeholder="Email nhân sự..."
                    value={addMemberEmail}
                    onChange={(e) => setAddMemberEmail(e.target.value)}
                  />
                </div>
                <Button type="submit" className="bg-blue-600 text-white rounded-lg px-4 font-medium text-sm">
                  Thêm
                </Button>
              </form>
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Đang tham gia ({assignableUsers.length})
                </h3>
                <div className="space-y-2">
                  {assignableUsers.map((u: any) => (
                    <div key={u.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl group transition-colors hover:bg-white hover:border-slate-200">
                      <div className="flex items-center gap-3">
                        <img src={`https://ui-avatars.com/api/?name=${u.username}&background=random`} className="w-8 h-8 rounded-full" alt="avt" />
                        <div>
                          <p className="text-sm font-semibold text-slate-800 leading-tight">{u.username}</p>
                          <p className="text-[11px] text-slate-500">{u.email}</p>
                        </div>
                      </div>
                      {u.id === currentOwnerId ? (
                        <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold">OWNER</span>
                      ) : (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isOwner && (
                            <button onClick={() => handleChangeOwner(u.id)} className="p-1.5 hover:bg-slate-200 text-slate-500 rounded-md transition-colors" title="Bàn giao Trưởng dự án">
                              <ShieldAlert size={16} />
                            </button>
                          )}
                          <button onClick={() => handleRemoveMemberClick(u)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-md transition-colors" title="Xóa khỏi dự án">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};