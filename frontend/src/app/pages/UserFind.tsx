import { useSearchParams } from "react-router";
import { useAppStore } from "../data/useAppStore";
import { User } from "../../types";
import { Search, Mail, ShieldCheck, User as UserIcon, Crown, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "../components/ui/card";
import { useState, useEffect } from "react";

export default function UserFind() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const [localSearch, setLocalSearch] = useState(q);
  
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;
  
  const { allUsers } = useAppStore();

  useEffect(() => {
    setLocalSearch(q);
    // Khi từ khóa tìm kiếm thay đổi, luôn reset về trang 1
    setCurrentPage(1);
  }, [q]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      setSearchParams({ q: localSearch.trim() });
    } else {
      setSearchParams({});
    }
  };

  const filtered = allUsers.filter((u:any) => 
    (u.fullName || u.username).toLowerCase().includes(q.toLowerCase()) ||
    u.email?.toLowerCase().includes(q.toLowerCase())
  );

  // Tính toán dữ liệu phân trang
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentData = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE, 
    currentPage * ITEMS_PER_PAGE
  );

  const handlePrevPage = () => setCurrentPage((prev) => Math.max(1, prev - 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1));

  return (
    <div className="p-4 md:p-8 max-w-[1200px] mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Search className="text-blue-600" size={30} /> Kết quả tìm kiếm
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm">
            Tìm thấy {filtered.length} người dùng {q && `khớp với "${q}"`}
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="relative w-full md:w-[500px]">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          placeholder="Tiếp tục tìm kiếm tên, email..."
          className="w-full pl-11 pr-24 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm shadow-sm"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-xl hover:bg-blue-700">Tìm kiếm</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[300px] content-start">
        {currentData.length > 0 ? (
          currentData.map((u: User) => (
            <Card key={u.id} className="p-5 flex items-start gap-4 hover:shadow-md transition-shadow bg-white rounded-2xl border border-slate-100">
              <div className="relative shrink-0">
                <img src={u.avatarURL || `https://ui-avatars.com/api/?name=${u.username}&background=random`} className="w-12 h-12 rounded-xl object-cover border border-slate-100" alt="avatar" />
                {u.role === "ADMIN" && <Crown size={12} className="absolute -top-1.5 -right-1.5 text-amber-500 bg-white rounded-full p-0.5 shadow-sm" />}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base truncate">{u.fullName || u.username}</h3>
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-1 truncate">
                  <Mail size={12} /> {u.email || "Chưa cập nhật"}
                </p>
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border bg-slate-50 border-slate-100 text-slate-500">
                  {u.role === "ADMIN" ? <ShieldCheck size={10} className="text-purple-500" /> : <UserIcon size={10} className="text-blue-500" />} {u.role}
                </div>
              </div>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-16 text-center text-slate-400">
            <Search size={40} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">Không tìm thấy ai phù hợp với từ khóa này.</p>
          </div>
        )}
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-6 border-t border-slate-200">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <ChevronLeft size={20} />
          </button>
          
          <span className="text-sm font-bold text-slate-700">
            Trang {currentPage} <span className="text-slate-400 font-medium">/ {totalPages}</span>
          </span>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}