import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { UserPlus, Mail, User, Lock, Type, Eye, EyeOff } from "lucide-react";
import axios from "axios";

import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import api from "../../service/api";
import toast from "react-hot-toast";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    fullName: "",
    role: "USER", // Mặc định là USER
  });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/register", formData);
      if (res.data) {
        toast.success("Đăng ký thành công! Hãy đăng nhập.");
        navigate("/login");
      }else{
        toast.error("Đăng ký thất bại, username hoặc email đã tồn tại !")
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const errorMsg =
          "Đăng ký thất bại, username hoặc email đã tồn tại !";
        toast.error(errorMsg);
      } else {
        toast.error("Đã xảy ra lỗi kết nối.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A202C] p-4">
      <Card className="max-w-md w-full p-8 bg-white rounded-[2rem] shadow-2xl border-none animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <UserPlus size={32} />
          </div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">
            Tạo tài khoản mới
          </h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            Điền thông tin bên dưới để tham gia hệ thống
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {/* HỌ VÀ TÊN */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">
              Họ và tên
            </label>
            <div className="relative group">
              <Type
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors"
                size={18}
              />
              <Input
                placeholder="Nguyễn Văn A"
                className="pl-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-green-50 transition-all font-medium"
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                required
              />
            </div>
          </div>

          {/* EMAIL */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">
              Email
            </label>
            <div className="relative group">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors"
                size={18}
              />
              <Input
                type="email"
                placeholder="user@task.vn"
                className="pl-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-green-50 transition-all font-medium"
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>
          </div>

          {/* USERNAME */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">
              Tên đăng nhập
            </label>
            <div className="relative group">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors"
                size={18}
              />
              <Input
                placeholder="Nhập username"
                className="pl-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-green-50 transition-all font-medium"
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">
              Mật khẩu
            </label>
            <div className="relative group">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors"
                size={18}
              />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="pl-12 pr-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-green-50 transition-all font-medium"
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="cursor-pointer w-full bg-green-600 hover:bg-green-700 text-white rounded-2xl py-7 font-black text-sm uppercase tracking-widest shadow-lg shadow-green-100 transition-all active:scale-[0.98] mt-4"
          >
            Đăng ký tài khoản
          </Button>
        </form>

        <div className="text-center mt-8 pt-6 border-t border-gray-50">
          <p className="text-sm text-gray-600 font-medium">
            Đã có tài khoản?{" "}
            <Link
              to="/login"
              className="text-[#3182CE] font-bold hover:underline ml-1"
            >
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
