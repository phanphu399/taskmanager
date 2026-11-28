import { useState, useRef } from "react";
import {
  User,
  Lock,
  Camera,
  Save,
  ShieldCheck,
  Smartphone,
  Mail,
  BadgeCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useAppStore } from "../data/useAppStore";
import toast from "react-hot-toast";
import api from "../../service/api";

const PasswordInput = ({
  label,
  value,
  show,
  onToggle,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  show: boolean;
  onToggle: () => void;
  onChange: (v: string) => void;
  placeholder?: string;
}) => (
  <div className="space-y-2">
    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
      {label}
    </label>
    <div className="relative group">
      <Lock
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500"
        size={18}
      />
      <Input
        type={show ? "text" : "password"}
        required
        placeholder={placeholder || "••••••••"}
        className="pl-12 pr-12 py-6 rounded-2xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 font-semibold"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={onToggle}
        tabIndex={-1}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  </div>
);

export default function Settings() {
  const { user, setGlobalData } = useAppStore();
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phoneNumber: user?.phoneNumber || "",
  });

  const [securityForm, setSecurityForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const getPasswordStrength = (pw: string) => {
    if (!pw) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const map = [
      { score: 0, label: "", color: "" },
      { score: 1, label: "Yếu", color: "bg-red-400" },
      { score: 2, label: "Trung bình", color: "bg-amber-400" },
      { score: 3, label: "Khá", color: "bg-blue-400" },
      { score: 4, label: "Mạnh", color: "bg-emerald-500" },
    ];
    return map[score];
  };

  const strength = getPasswordStrength(securityForm.newPassword);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return toast.error("Vui lòng chọn file hình ảnh hợp lệ!");
    }

    setUploadingAvatar(true);
    const loadingToast = toast.loading("Đang tải ảnh lên...");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const imgbbRes = await fetch(
        "https://api.imgbb.com/1/upload?key=ec969a11d885038ac0592711a888ca6f",
        {
          method: "POST",
          body: formData,
        }
      );

      const imgbbData = await imgbbRes.json();

      if (!imgbbData.success) {
        throw new Error("Không thể tải ảnh lên ImgBB");
      }

      const newAvatarUrl = imgbbData.data.url;
      const userId = user?.id;
      if (!userId) throw new Error("Không tìm thấy ID người dùng");

      const updateRes = await api.put(`/users/${userId}`, {
        avatarURL: newAvatarUrl,
      });

      const updated = updateRes.data?.data || { avatarURL: newAvatarUrl };

      setGlobalData({ user: { ...user!, avatarURL: newAvatarUrl, ...updated } });

      const raw = sessionStorage.getItem("user");
      if (raw) {
        const auth = JSON.parse(raw);
        sessionStorage.setItem(
          "user",
          JSON.stringify({ ...auth, avatarURL: newAvatarUrl })
        );
      }

      toast.success("Đã cập nhật ảnh đại diện thành công!", { id: loadingToast });
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi cập nhật ảnh đại diện.", {
        id: loadingToast,
      });
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const userId = user?.id;
      if (!userId) return toast.error("Không tìm thấy thông tin người dùng.");
      const res = await api.put(`/users/${userId}`, {
        fullName: profileForm.fullName,
        email: profileForm.email,
        phoneNumber: profileForm.phoneNumber,
        username: user?.username, // Giữ nguyên username cũ gửi lên server
      });
      const updated = res.data?.data;
      if (updated) {
        setGlobalData({ user: { ...user!, ...updated } });
        const raw = sessionStorage.getItem("user");
        if (raw) {
          const auth = JSON.parse(raw);
          sessionStorage.setItem(
            "user",
            JSON.stringify({ ...auth, ...updated })
          );
        }
      }
      toast.success("Đã cập nhật thông tin cá nhân!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi khi cập nhật thông tin.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (securityForm.newPassword !== securityForm.confirmPassword)
      return toast.error("Mật khẩu mới không khớp!");
    if (securityForm.newPassword.length < 6)
      return toast.error("Mật khẩu mới phải có ít nhất 6 ký tự!");
    setSaving(true);
    try {
      const userId = user?.id;
      await api.put(`/users/${userId}`, {
        oldPassword: securityForm.oldPassword,
        password: securityForm.newPassword,
      });
      toast.success("Đã thay đổi mật khẩu thành công!");
      setSecurityForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Mật khẩu cũ không chính xác."
      );
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "profile" as const, label: "Hồ sơ cá nhân", icon: User },
    { id: "security" as const, label: "Bảo mật & Mật khẩu", icon: ShieldCheck },
  ];

  return (
    <div className="p-4 md:p-8 max-w-[1200px] mx-auto animate-in fade-in duration-500 text-slate-900">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Cài đặt tài khoản
        </h1>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Quản lý thông tin cá nhân và bảo mật hệ thống
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-64 shrink-0 flex flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all text-left ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white shadow-md"
                  : "bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}

          {/* Profile preview card */}
          <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
            
            {/* Input chọn file ẩn */}
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleAvatarUpload} 
            />

            <div 
              className="relative w-16 h-16 mx-auto mb-3 group cursor-pointer"
              onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
            >
              <img
                src={
                  user?.avatarURL ||
                  `https://ui-avatars.com/api/?name=${user?.username || "?"}&background=3182CE&color=fff&size=128`
                }
                alt="avatar"
                className={`w-full h-full rounded-full shadow-md object-cover transition-opacity ${uploadingAvatar ? 'opacity-50' : ''}`}
              />
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {uploadingAvatar ? (
                  <Loader2 className="text-white animate-spin" size={18} />
                ) : (
                  <Camera className="text-white" size={18} />
                )}
              </div>
            </div>
            
            <p className="font-black text-slate-800 text-sm">
              {user?.fullName || user?.username}
            </p>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full mt-1.5 uppercase tracking-wider ${
                user?.role === "ADMIN"
                  ? "bg-purple-50 text-purple-700"
                  : "bg-blue-50 text-blue-700"
              }`}
            >
              <BadgeCheck size={11} /> {user?.role}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "profile" && (
            <Card className="p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm bg-white animate-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-black text-slate-800 mb-6 pb-4 border-b border-slate-100">
                Thông tin cá nhân
              </h2>
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                      Tên hiển thị
                    </label>
                    <div className="relative">
                      <User
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={16}
                      />
                      <Input
                        required
                        className="pl-11 py-6 rounded-2xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 font-semibold"
                        value={profileForm.fullName}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            fullName: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                      Tên đăng nhập
                    </label>
                    <div className="relative">
                      <BadgeCheck
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={16}
                      />
                      <Input
                        disabled
                        className="pl-11 py-6 rounded-2xl bg-slate-100 border-slate-200 text-slate-500 font-semibold cursor-not-allowed opacity-70"
                        value={user?.username || ""}
                        title="Tên đăng nhập không thể thay đổi"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                      Địa chỉ Email
                    </label>
                    <div className="relative">
                      <Mail
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={16}
                      />
                      <Input
                        type="email"
                        required
                        className="pl-11 py-6 rounded-2xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 font-semibold"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            email: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                      Số điện thoại
                    </label>
                    <div className="relative">
                      <Smartphone
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={16}
                      />
                      <Input
                        className="pl-11 py-6 rounded-2xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 font-semibold"
                        placeholder="0912 345 678"
                        value={profileForm.phoneNumber}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            phoneNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full py-7 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-blue-100 active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <Save size={16} className="mr-2" />{" "}
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </Button>
              </form>
            </Card>
          )}

          {activeTab === "security" && (
            <Card className="p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm bg-white animate-in slide-in-from-left-4 duration-300">
              <div className="mb-6 pb-4 border-b border-slate-100">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Lock className="text-blue-600" size={22} /> Đổi mật khẩu
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Sử dụng mật khẩu mạnh và duy nhất để bảo vệ tài khoản.
                </p>
              </div>

              <form onSubmit={handleUpdatePassword} className="space-y-5">
                <PasswordInput
                  label="Mật khẩu hiện tại"
                  value={securityForm.oldPassword}
                  show={showOld}
                  onToggle={() => setShowOld(!showOld)}
                  onChange={(v) =>
                    setSecurityForm({ ...securityForm, oldPassword: v })
                  }
                />
                <PasswordInput
                  label="Mật khẩu mới"
                  value={securityForm.newPassword}
                  show={showNew}
                  onToggle={() => setShowNew(!showNew)}
                  onChange={(v) =>
                    setSecurityForm({ ...securityForm, newPassword: v })
                  }
                />

                {/* Password strength indicator */}
                {securityForm.newPassword && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            i <= strength.score ? strength.color : "bg-slate-100"
                          }`}
                        />
                      ))}
                    </div>
                    <p
                      className={`text-xs font-bold ml-1 ${
                        strength.score <= 1
                          ? "text-red-500"
                          : strength.score <= 2
                          ? "text-amber-500"
                          : "text-emerald-600"
                      }`}
                    >
                      Độ mạnh: {strength.label}
                    </p>
                  </div>
                )}

                <PasswordInput
                  label="Xác nhận mật khẩu mới"
                  value={securityForm.confirmPassword}
                  show={showConfirm}
                  onToggle={() => setShowConfirm(!showConfirm)}
                  onChange={(v) =>
                    setSecurityForm({ ...securityForm, confirmPassword: v })
                  }
                />

                {/* Match indicator */}
                {securityForm.confirmPassword && (
                  <div
                    className={`flex items-center gap-2 text-xs font-bold ml-1 ${
                      securityForm.newPassword === securityForm.confirmPassword
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}
                  >
                    {securityForm.newPassword ===
                    securityForm.confirmPassword ? (
                      <>
                        <CheckCircle2 size={14} /> Mật khẩu khớp
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={14} /> Mật khẩu không khớp
                      </>
                    )}
                  </div>
                )}

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                  <Smartphone
                    className="text-amber-500 mt-0.5 shrink-0"
                    size={20}
                  />
                  <p className="text-xs text-amber-700 font-medium leading-relaxed">
                    <strong className="block mb-0.5">Lưu ý:</strong>
                    Sau khi đổi mật khẩu, bạn sẽ cần đăng nhập lại trên tất cả
                    thiết bị.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full py-7 bg-slate-900 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  {saving ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}