import { useState, useEffect, useRef } from "react";
import {
  X,
  Calendar,
  User,
  Clock,
  AlignLeft,
  Search,
  Check,
  AlertCircle,
  MessageSquare,
  CheckCircle2,
  ChevronDown,
  PlayCircle,
  ClipboardCheck,
  XCircle,
  Flag,
  Trash2,
  Send,
  Edit2
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import api from "../../service/api";
import toast from "react-hot-toast";
import { useAppStore } from "../data/useAppStore";
import { Task, User as UserType, TaskStatus, Comment } from "../../types";

interface TaskDetailsModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  projectMembers?: UserType[];
  onTaskUpdated?: () => void;
  canAssign?: boolean;
}

const STATUS_MAP: Record<
  TaskStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  TO_DO: {
    label: "Cần làm",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    icon: null,
  },
  IN_PROGRESS: {
    label: "Đang làm",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: <Clock size={13} />,
  },
  IN_REVIEW: {
    label: "Chờ duyệt",
    color: "bg-orange-100 text-orange-700 border-orange-200",
    icon: <ClipboardCheck size={13} />,
  },
  DONE: {
    label: "Hoàn thành",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon: <CheckCircle2 size={13} />,
  },
  CANCEL: {
    label: "Đã hủy",
    color: "bg-red-50 text-red-500 border-red-200",
    icon: <XCircle size={13} />,
  },
};

const PRIORITY_MAP = {
  URGENT: {
    label: "Khẩn cấp",
    color: "text-red-700 bg-red-50 border-red-200",
    dot: "bg-red-500",
  },
  HIGH: {
    label: "Cao",
    color: "text-orange-700 bg-orange-50 border-orange-200",
    dot: "bg-orange-400",
  },
  MEDIUM: {
    label: "Trung bình",
    color: "text-blue-700 bg-blue-50 border-blue-200",
    dot: "bg-blue-400",
  },
  LOW: {
    label: "Thấp",
    color: "text-green-700 bg-green-50 border-green-200",
    dot: "bg-emerald-400",
  },
};

export function TaskDetailsModal({
  task,
  isOpen,
  onClose,
  projectMembers = [],
  onTaskUpdated,
  canAssign = false,
}: TaskDetailsModalProps) {
  const currentUser = useAppStore((s) => s.user);

  const [currentTask, setCurrentTask] = useState<Task | null>(task);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingCmts, setLoadingCmts] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  const [isEditingDeadline, setIsEditingDeadline] = useState(false);
  const [newDeadline, setNewDeadline] = useState("");
  const [isEditingPriority, setIsEditingPriority] = useState(false);
  const [newPriority, setNewPriority] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [newDescription, setNewDescription] = useState("");

  const assignRef = useRef<HTMLDivElement>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const isOwner = currentTask?.project?.owner?.id === currentUser?.id;
  const isAssignee = currentTask?.assignedTo?.id === currentUser?.id;
  const canAssignTask = canAssign || isOwner;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (assignRef.current && !assignRef.current.contains(e.target as Node))
        setIsAssigning(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (task) {
      setNewDeadline(task.deadline ? task.deadline.slice(0, 16) : "");
      setNewPriority(task.priority || "MEDIUM");
      setNewTitle(task.title || "");
      setNewDescription(task.description || "");
    }
    setIsEditingDeadline(false);
    setIsEditingPriority(false);
    setIsEditingTitle(false);
    setIsEditingDescription(false);
  }, [task]);

  useEffect(() => {
    setCurrentTask(task);
    setIsAssigning(false);
    setSearchTerm("");
    setNewComment("");

    if (task?.id && isOpen) {
      loadComments(task.id);
    }
  }, [task, isOpen]);

  useEffect(() => {
    setTimeout(
      () => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
  }, [comments]);

  const loadComments = async (taskId: number) => {
    setLoadingCmts(true);
    try {
      const res = await api.get(`/tasks/${taskId}/comments`);
      const data: Comment[] = res.data?.data ?? [];
      setComments(data);
    } catch (e) {
      console.error("Lỗi load comments:", e);
    } finally {
      setLoadingCmts(false);
    }
  };

  if (!isOpen || !currentTask) return null;

  const filteredMembers = projectMembers.filter((m) =>
    (m.username + (m.fullName || ""))
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  const handleAssign = async (userId: number) => {
    try {
      await api.put(`/tasks/${currentTask.id}/assign/${userId}`);
      const assigned = projectMembers.find((u) => u.id === userId);
      if (assigned) setCurrentTask({ ...currentTask, assignedTo: assigned });
      setIsAssigning(false);
      toast.success("Đã phân công thành công!");
      onTaskUpdated?.();
    } catch {
      toast.error("Lỗi khi phân công.");
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      await api.put(`/tasks/${currentTask.id}`, {
        ...currentTask,
        status: newStatus,
      });
      setCurrentTask({ ...currentTask, status: newStatus });
      toast.success(`Đã chuyển sang: ${STATUS_MAP[newStatus].label}`);
      onTaskUpdated?.();
    } catch {
      toast.error("Lỗi khi cập nhật trạng thái.");
    }
  };

  const handleAddComment = async () => {
    const content = newComment.trim();
    if (!content) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/tasks/${currentTask.id}/comments`, {
        content,
      });
      const saved: Comment = res.data?.data;
      if (saved) setComments((prev) => [...prev, saved]);
      setNewComment("");
      toast.success("Đã gửi bình luận!");
      onTaskUpdated?.();
    } catch {
      toast.error("Không thể gửi bình luận.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      toast.success("Đã xóa bình luận");
    } catch {
      toast.error("Lỗi khi xóa bình luận.");
    }
  };

  const handleUpdateDeadline = async () => {
    if (newDeadline && new Date(newDeadline) < new Date()) {
      return toast.error("Hạn chót không được nằm trong quá khứ!");
    }
    try {
      let formattedDeadline = newDeadline;
      if (formattedDeadline && formattedDeadline.length === 16) {
        formattedDeadline += ":00";
      }
      const payload = { ...currentTask, deadline: formattedDeadline || null };
      await api.put(`/tasks/${currentTask.id}`, payload);
      setCurrentTask(payload as Task);
      toast.success("Cập nhật hạn chót thành công!");
      setIsEditingDeadline(false);
      if (onTaskUpdated) onTaskUpdated();
    } catch (error) {
      toast.error("Lỗi khi cập nhật hạn chót công việc.");
    }
  };

  const handleUpdatePriority = async () => {
    if (!newPriority) return toast.error("Vui lòng chọn độ ưu tiên hợp lệ!");
    try {
      const payload = { ...currentTask, priority: newPriority };
      await api.put(`/tasks/${currentTask.id}`, payload);
      setCurrentTask(payload as Task);
      toast.success("Cập nhật độ ưu tiên thành công!");
      setIsEditingPriority(false);
      if (onTaskUpdated) onTaskUpdated();
    } catch (error) {
      toast.error("Lỗi khi cập nhật độ ưu tiên.");
    }
  };

  const handleUpdateTitle = async () => {
    if (!newTitle.trim()) return toast.error("Tiêu đề không được để trống!");
    try {
      const payload = { ...currentTask, title: newTitle.trim() };
      await api.put(`/tasks/${currentTask.id}`, payload);
      setCurrentTask(payload as Task);
      toast.success("Cập nhật tiêu đề thành công!");
      setIsEditingTitle(false);
      if (onTaskUpdated) onTaskUpdated();
    } catch (error) {
      toast.error("Lỗi khi cập nhật tiêu đề.");
    }
  };

  const handleUpdateDescription = async () => {
    try {
      const payload = { ...currentTask, description: newDescription.trim() };
      await api.put(`/tasks/${currentTask.id}`, payload);
      setCurrentTask(payload as Task);
      toast.success("Cập nhật mô tả thành công!");
      setIsEditingDescription(false);
      if (onTaskUpdated) onTaskUpdated();
    } catch (error) {
      toast.error("Lỗi khi cập nhật mô tả.");
    }
  };

  const sc = STATUS_MAP[currentTask.status] ?? STATUS_MAP.TO_DO;
  const pc = PRIORITY_MAP[currentTask.priority] ?? PRIORITY_MAP.MEDIUM;

  const getTodayDateTimeString = () => {
    const tzOffset = new Date().getTimezoneOffset() * 60000;
    return new Date(Date.now() - tzOffset).toISOString().slice(0, 16);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-white rounded-3xl p-0 border-none shadow-2xl [&>button]:hidden h-[90vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <DialogHeader className="px-8 py-4 border-b border-slate-100 flex flex-row items-center justify-between shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-black text-slate-400 bg-slate-100 px-2.5 py-1.5 rounded-lg">
              #{currentTask.id}
            </span>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${sc.color}`}
            >
              {sc.icon} {sc.label}
            </div>

            {isEditingPriority ? (
              <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
                <select
                  className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-400 font-bold text-slate-700 h-8"
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                >
                  <option value="LOW">Thấp</option>
                  <option value="MEDIUM">Trung bình</option>
                  <option value="HIGH">Cao</option>
                  <option value="URGENT">Khẩn cấp</option>
                </select>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    onClick={handleUpdatePriority}
                    className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs rounded-md shadow-sm font-semibold"
                  >
                    Lưu
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsEditingPriority(false)}
                    className="h-8 px-2 text-xs rounded-md text-slate-500 hover:bg-slate-100 font-semibold"
                  >
                    <X size={16} />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center group relative">
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${pc.color}`}
                >
                  <div className={`w-2 h-2 rounded-full ${pc.dot}`} />
                  {pc.label}
                </div>
                {/* Nút sửa Priority hiện ra khi Hover */}
                {canAssignTask && (
                  <button
                    onClick={() => setIsEditingPriority(true)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-blue-600 transition-all ml-1"
                    title="Chỉnh sửa độ ưu tiên"
                  >
                    <Edit2 size={14} />
                  </button>
                )}
              </div>
            )}
          </div>
          
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 text-slate-400 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="px-8 pt-6 pb-8">
            
            {/* TITLE EDIT/VIEW */}
            <div className="mb-5 group flex items-start justify-between gap-4">
              {isEditingTitle ? (
                <div className="flex-1 flex flex-col gap-2">
                  <input
                    className="w-full text-2xl md:text-3xl font-black text-slate-900 border-b-2 border-blue-400 outline-none bg-transparent py-1"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Nhập tên công việc..."
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button type="button" onClick={handleUpdateTitle} className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3 text-xs rounded-md shadow-sm">Lưu tiêu đề</Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditingTitle(false)} className="h-7 px-3 text-xs rounded-md border-slate-200 text-slate-600">Hủy</Button>
                  </div>
                </div>
              ) : (
                <>
                  <DialogTitle className="text-2xl md:text-3xl font-black text-slate-900 leading-snug">
                    {currentTask.title}
                  </DialogTitle>
                  {canAssignTask && (
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-all shrink-0 mt-1"
                      title="Chỉnh sửa tiêu đề"
                    >
                      <Edit2 size={18} />
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pb-5 border-b border-slate-100">
              {/* Assignee picker */}
              <div className="relative" ref={assignRef}>
                <div
                  onClick={() => canAssignTask && setIsAssigning(!isAssigning)}
                  className={`flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm ${canAssignTask
                    ? "cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
                    : "opacity-80"
                    }`}
                >
                  {currentTask.assignedTo ? (
                    <>
                      <img
                        src={`https://ui-avatars.com/api/?name=${currentTask.assignedTo.username}&background=random`}
                        className="w-5 h-5 rounded-full"
                        alt=""
                      />
                      <span className="font-semibold text-slate-800">
                        {currentTask.assignedTo.fullName ||
                          currentTask.assignedTo.username}
                      </span>
                    </>
                  ) : (
                    <>
                      <User size={14} className="text-slate-400" />
                      <span className="font-medium text-slate-500">
                        Chưa phân công
                      </span>
                    </>
                  )}
                  {canAssignTask && (
                    <ChevronDown size={13} className="text-slate-400 ml-0.5" />
                  )}
                </div>

                {isAssigning && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="p-2.5 bg-slate-50 border-b border-slate-100">
                      <div className="relative">
                        <Search
                          className="absolute left-2.5 top-2.5 text-slate-400"
                          size={13}
                        />
                        <input
                          autoFocus
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-400"
                          placeholder="Tìm người để giao việc..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-[200px] overflow-y-auto p-1.5">
                      {filteredMembers.length > 0 ? (
                        filteredMembers.map((m) => (
                          <div
                            key={m.id}
                            onClick={() => handleAssign(m.id)}
                            className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors ${currentTask.assignedTo?.id === m.id
                              ? "bg-blue-50 text-blue-700"
                              : "hover:bg-slate-100"
                              }`}
                          >
                            <div className="flex items-center gap-2">
                              <img
                                src={`https://ui-avatars.com/api/?name=${m.username}&background=random`}
                                className="w-6 h-6 rounded-full"
                                alt=""
                              />
                              <div>
                                <p className="text-xs font-bold">
                                  {m.username}
                                </p>
                                {m.fullName && (
                                  <p className="text-[10px] text-slate-400">
                                    {m.fullName}
                                  </p>
                                )}
                              </div>
                            </div>
                            {currentTask.assignedTo?.id === m.id && (
                              <Check size={13} className="text-blue-600" />
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-center text-slate-400 py-4">
                          Không tìm thấy
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Deadline */}
              <div className="mb-6">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                  Hạn chót
                </span>

                {isEditingDeadline ? (
                  <div className="flex flex-col gap-2 mt-1 max-w-[250px]">
                    <input
                      type="datetime-local"
                      min={getTodayDateTimeString()}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400 font-medium"
                      value={newDeadline}
                      onChange={(e) => setNewDeadline(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={handleUpdateDeadline}
                        className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3 text-xs rounded-md shadow-sm"
                      >
                        Lưu
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEditingDeadline(false)}
                        className="h-7 px-3 text-xs rounded-md border-slate-200 text-slate-600"
                      >
                        Hủy
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group relative">
                    <div className="flex items-center gap-2 text-slate-800 font-semibold text-[14px]">
                      <Calendar size={16} className={currentTask?.deadline ? "text-orange-500" : "text-slate-400"} />
                      {currentTask?.deadline
                        ? new Date(currentTask.deadline).toLocaleDateString("vi-VN", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                        : "Không có hạn chót"}
                    </div>

                    {canAssignTask && (
                      <button
                        onClick={() => setIsEditingDeadline(true)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-200 rounded-md text-slate-500 transition-all ml-1"
                        title="Chỉnh sửa hạn chót"
                      >
                        <Edit2 size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Người được giao: Bắt đầu / Yêu cầu duyệt */}
              {isAssignee && (
                <div className="ml-auto flex gap-2">
                  {currentTask.status === "TO_DO" && (
                    <Button
                      onClick={() => handleStatusChange("IN_PROGRESS")}
                      className="bg-blue-600 hover:bg-blue-700 text-white h-9 text-xs px-4 font-bold rounded-xl"
                    >
                      <PlayCircle size={14} className="mr-1.5" /> Bắt đầu
                    </Button>
                  )}
                  {currentTask.status === "IN_PROGRESS" && (
                    <Button
                      onClick={() => handleStatusChange("IN_REVIEW")}
                      className="bg-orange-500 hover:bg-orange-600 text-white h-9 text-xs px-4 font-bold rounded-xl"
                    >
                      <ClipboardCheck size={14} className="mr-1.5" /> Yêu cầu duyệt
                    </Button>
                  )}
                </div>
              )}

              {/* Owner: Duyệt / Làm lại */}
              {isOwner && currentTask.status === "IN_REVIEW" && (
                <div className="ml-auto flex gap-2">
                  <Button
                    onClick={() => handleStatusChange("DONE")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white h-9 text-xs px-4 font-bold rounded-xl"
                  >
                    <CheckCircle2 size={14} className="mr-1.5" /> Duyệt & Hoàn thành
                  </Button>
                  <Button
                    onClick={() => handleStatusChange("IN_PROGRESS")}
                    variant="outline"
                    className="border-orange-200 text-orange-600 hover:bg-orange-50 h-9 text-xs px-4 font-bold rounded-xl"
                  >
                    Yêu cầu làm lại
                  </Button>
                </div>
              )}
            </div>

            {/* DESCRIPTION EDIT/VIEW */}
            <div className="my-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-black text-slate-700 flex items-center gap-2 group">
                  <AlignLeft size={15} className="text-slate-400" /> Mô tả chi tiết
                  {canAssignTask && !isEditingDescription && (
                    <button
                      onClick={() => setIsEditingDescription(true)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-blue-600 transition-all ml-1"
                      title="Chỉnh sửa mô tả"
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </h3>
              </div>

              {isEditingDescription ? (
                <div className="flex flex-col gap-3 pl-5 border-l-2 border-blue-400 animate-in fade-in duration-200">
                  <textarea
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 min-h-[100px] resize-y text-slate-700"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Nhập mô tả chi tiết công việc..."
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button type="button" onClick={handleUpdateDescription} className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-3 text-xs rounded-md shadow-sm">Lưu thay đổi</Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditingDescription(false)} className="h-7 px-3 text-xs rounded-md border-slate-200 text-slate-600">Hủy</Button>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap pl-5 border-l-2 border-slate-100 min-h-[60px]">
                  {currentTask.description || (
                    <span className="text-slate-400 italic">
                      Công việc này chưa có mô tả chi tiết.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* COMMENTS */}
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-black text-slate-700 mb-5 flex items-center gap-2">
                <MessageSquare size={15} className="text-slate-400" />
                Bình luận & Thảo luận
                <span className="ml-1 bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-full">
                  {comments.length}
                </span>
              </h3>

              {/* Comment list */}
              <div className="space-y-4 mb-6">
                {loadingCmts ? (
                  <div className="text-center py-6">
                    <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  </div>
                ) : comments.length > 0 ? (
                  comments.map((c) => (
                    <div key={c.id} className="flex gap-3 group">
                      <img
                        src={`https://ui-avatars.com/api/?name=${c.user?.username || "U"}&background=random`}
                        className="w-8 h-8 rounded-full shrink-0 mt-0.5"
                        alt=""
                      />
                      <div className="flex-1 bg-slate-50 rounded-2xl rounded-tl-none px-4 py-3 border border-slate-100">
                        <div className="flex items-baseline justify-between gap-2 mb-1.5">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-black text-slate-900">
                              {c.user?.fullName ||
                                c.user?.username ||
                                "Thành viên"}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {c.createdAt
                                ? new Date(c.createdAt).toLocaleString("vi-VN")
                                : ""}
                            </span>
                          </div>
                          {(c.user?.id === currentUser?.id || isOwner) && (
                            <button
                              onClick={() => handleDeleteComment(c.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 text-slate-300 hover:text-red-500 rounded-lg transition-all"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {c.content}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <MessageSquare
                      size={28}
                      className="text-slate-200 mx-auto mb-2"
                    />
                    <p className="text-xs text-slate-400 font-medium">
                      Chưa có bình luận nào. Hãy là người đầu tiên!
                    </p>
                  </div>
                )}
                <div ref={commentsEndRef} />
              </div>

              {/* Comment input */}
              <div className="flex gap-3 items-start">
                <img
                  src={`https://ui-avatars.com/api/?name=${currentUser?.username || "U"}&background=3182CE&color=fff`}
                  className="w-9 h-9 rounded-full shrink-0 mt-1"
                  alt=""
                />
                <div className="flex-1 border border-slate-200 rounded-2xl focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50 transition-all bg-white overflow-hidden shadow-sm">
                  <Textarea
                    placeholder="Viết bình luận hoặc cập nhật tiến độ... (Ctrl+Enter để gửi)"
                    className="min-h-[80px] border-none focus-visible:ring-0 resize-none text-sm p-4 bg-transparent"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.ctrlKey || e.metaKey))
                        handleAddComment();
                    }}
                  />
                  <div className="flex justify-between items-center px-4 py-2.5 bg-slate-50 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400">
                      Ctrl+Enter để gửi nhanh
                    </span>
                    <Button
                      disabled={submitting || !newComment.trim()}
                      onClick={handleAddComment}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 h-9 rounded-xl shadow-sm"
                    >
                      <Send size={13} className="mr-1.5" />
                      {submitting ? "Đang gửi..." : "Gửi"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}