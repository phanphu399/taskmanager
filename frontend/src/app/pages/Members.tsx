import { useState, useEffect } from "react";
import api from "../../service/api";
import { useNavigate } from "react-router";
import { Users, Search, Mail, ShieldCheck, User, Trash2, Eye, CheckCircle2, Crown, X } from "lucide-react";
import { Card } from "../components/ui/card";
import { useAppStore } from "../data/useAppStore";
import toast from "react-hot-toast";
import { User as UserType } from "../../types";

export default function Members() {
  const { user: currentUser } = useAppStore();
  const isAdmin = currentUser?.role === "ADMIN";
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [viewingUser, setViewingUser] = useState<UserType | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6; 

  useEffect(() => {
    if (currentUser && !isAdmin) {
      toast.error("Bạn không có quyền truy cập trang này!");
      navigate("/");
    }
  }, [currentUser, isAdmin, navigate]);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      const data = res.data?.data || [];
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (isAdmin) fetchUsers(); }, [isAdmin]);

  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  if (!isAdmin) return null;

  const filtered = users.filter((u) =>
    (u.fullName || u.username).toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const currentData = filtered.slice(startIndex, startIndex + pageSize);

  const handleDelete = async (u: UserType) => {
    if (!window.confirm(`CẢNH BÁO TỐI CAO: Xác nhận xóa VĨNH VIỄN tài khoản "${u.username}"? Hành động này không thể hoàn tác và sẽ xóa mọi dữ liệu liên quan.`)) {
      return;
    }
    
    setDeleting(u.id);
    try {
      await api.delete(`/users/${u.id}`);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      toast.success(`Đã xóa tài khoản ${u.username}`);
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Lỗi khi xóa tài khoản.");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return ( 
    <div className="p-8 max-w-[1400px] mx-auto animate-pulse space-y-6">
      <div className="h-10 bg-slate-100 rounded-xl w-1/4" />
      <Card className="border-none shadow-sm overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 border-b border-slate-50 flex items-center px-6 gap-4">
            <div className="w-10 h-10 bg-slate-100 rounded-full" />
            <div className="w-1/4 h-4 bg-slate-100 rounded" />
          </div>
        ))}
      </Card>
    </div>
  );

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="text-blue-600" size={30} /> Nhân sự hệ thống
          </h1>
        </div>
        <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
          <div className="text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tổng</p>
            <p className="text-xl font-black text-blue-600">{users.length}</p>
          </div>
          <div className="w-px h-8 bg-slate-100" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Admin</p>
            <p className="text-xl font-black text-purple-600">{users.filter((u) => u.role === "ADMIN").length}</p>
          </div>
          <div className="w-px h-8 bg-slate-100" />
          <CheckCircle2 className="text-emerald-500" size={22} />
        </div>
      </div>

      <div className="relative w-full md:w-96">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input type="text" placeholder="Tìm theo tên, email hoặc username..." className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none font-medium text-sm shadow-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      <Card className="border border-slate-100 shadow-sm overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-4 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thành viên</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Liên hệ</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vai trò</th>
                <th className="p-4 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {currentData.length > 0 ? (
                currentData.map((u) => (
                  <tr key={u.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="p-4 pl-8">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img src={u.avatarURL || `https://ui-avatars.com/api/?name=${u.username}&background=random`} className="w-10 h-10 rounded-xl object-cover border border-slate-100 shadow-sm" alt="avatar" />
                          {u.role === "ADMIN" && <Crown size={12} className="absolute -top-1 -right-1 text-amber-500 bg-white rounded-full p-0.5 shadow-sm" />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{u.fullName || u.username}</p>
                          <p className="text-xs text-slate-400 mt-1 font-medium">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-medium text-slate-600 flex items-center gap-1.5"><Mail size={13} className="text-slate-300" />{u.email || "Chưa cập nhật"}</span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-black tracking-widest border ${u.role === "ADMIN" ? "bg-purple-50 text-purple-700 border-purple-100" : "bg-blue-50 text-blue-700 border-blue-100"}`}>
                        {u.role === "ADMIN" ? <ShieldCheck size={11} /> : <User size={11} />}
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 pr-8 text-right">
                      {isAdmin && u.id !== currentUser?.id ? (
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setViewingUser(u)} className="p-2 hover:bg-blue-50 hover:text-blue-600 text-slate-400 rounded-xl transition-all" title="Xem chi tiết">
                            <Eye size={17} />
                          </button>
                          <button onClick={() => handleDelete(u)} disabled={deleting === u.id} className="p-2 hover:bg-red-50 hover:text-red-600 text-slate-400 rounded-xl disabled:opacity-50">
                            {deleting === u.id ? <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={17} />}
                          </button>
                        </div>
                      ) : u.id === currentUser?.id ? (
                        <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-1 rounded-lg">Bạn</span>
                      ) : null}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={4} className="p-16 text-center text-slate-400 font-medium italic">Không có dữ liệu.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Phân trang UI */}
        {filtered.length > pageSize && (
          <div className="flex items-center justify-between p-4 bg-slate-50 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500">
              Hiển thị {startIndex + 1} - {Math.min(startIndex + pageSize, filtered.length)} trên tổng {filtered.length}
            </span>
            <div className="flex gap-2">
              <button disabled={validPage === 1} onClick={() => setCurrentPage(validPage - 1)} className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50">Trang trước</button>
              <button disabled={validPage === totalPages} onClick={() => setCurrentPage(validPage + 1)} className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50">Trang sau</button>
            </div>
          </div>
        )}
      </Card>

      {viewingUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 relative">
             <button onClick={() => setViewingUser(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-full"><X size={18} /></button>
             <div className="flex flex-col items-center mb-6">
                <img src={viewingUser.avatarURL || `https://ui-avatars.com/api/?name=${viewingUser.username}&background=random`} className="w-20 h-20 rounded-full border-4 border-slate-50 shadow-sm mb-3" alt="avt" />
                <h3 className="text-xl font-black text-slate-800">{viewingUser.fullName || viewingUser.username}</h3>
                <p className="text-sm font-medium text-slate-500 mb-2">@{viewingUser.username}</p>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border ${viewingUser.role === "ADMIN" ? "bg-purple-50 text-purple-700 border-purple-100" : "bg-blue-50 text-blue-700 border-blue-100"}`}>
                  {viewingUser.role}
                </span>
             </div>
             <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                  <Mail size={18} className="text-slate-400" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email</p>
                    <p className="text-sm font-semibold text-slate-800">{viewingUser.email || "Không có dữ liệu"}</p>
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                  <User size={18} className="text-slate-400" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID Hệ thống</p>
                    <p className="text-sm font-semibold text-slate-800">#{viewingUser.id}</p>
                  </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}