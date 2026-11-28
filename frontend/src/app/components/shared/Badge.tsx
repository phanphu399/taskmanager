import { AlertCircle, Clock, CheckCircle2 } from "lucide-react";

export const DeadlineBadge = ({ deadline, status }: { deadline?: string | null; status: string }) => {
  if (!deadline || status === "DONE" || status === "CANCEL") return null;
  const timeDiff = new Date(deadline).getTime() - new Date().getTime();
  if (timeDiff < 0) return (
    <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest flex items-center gap-1 animate-pulse border border-red-200">
      <AlertCircle size={10} /> Quá hạn
    </span>
  );
  if (timeDiff <= 24 * 60 * 60 * 1000) return (
    <span className="bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest flex items-center gap-1 animate-pulse border border-orange-200">
      <Clock size={10} /> &lt; 24h
    </span>
  );
  if (timeDiff <= 48 * 60 * 60 * 1000) return (
    <span className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-amber-200">
      Sắp hết hạn
    </span>
  );
  return null;
};

export const PriorityBadge = ({ priority }: { priority: string }) => {
  const configs: Record<string, any> = {
    URGENT: { color: "text-red-700 bg-red-50 border-red-200", icon: <AlertCircle size={10} />, text: "Khẩn cấp" },
    HIGH: { color: "text-orange-700 bg-orange-50 border-orange-200", icon: null, text: "Cao" },
    MEDIUM: { color: "text-blue-700 bg-blue-50 border-blue-200", icon: null, text: "Trung bình" },
    LOW: { color: "text-green-700 bg-green-50 border-green-200", icon: null, text: "Thấp" },
  };
  const config = configs[priority];
  if (!config) return null;
  return (
    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-widest ${config.color}`}>
      {config.icon} {config.text}
    </span>
  );
};

export const StatusBadge = ({ status }: { status: string }) => {
  const configs: Record<string, any> = {
    DONE: { color: "bg-green-50 text-green-700 border-green-200", icon: <CheckCircle2 size={12} />, text: "HOÀN THÀNH" },
    IN_REVIEW: { color: "bg-orange-50 text-orange-700 border-orange-200", icon: <Clock size={12} />, text: "CHỜ DUYỆT" },
    IN_PROGRESS: { color: "bg-blue-50 text-blue-700 border-blue-200", icon: null, text: "ĐANG LÀM" },
    TO_DO: { color: "bg-slate-50 text-slate-700 border-slate-200", icon: null, text: "CẦN LÀM" },
  };
  const config = configs[status] || configs["TO_DO"];
  return (
    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border ${config.color}`}>
      {config.icon} {config.text}
    </span>
  );
};