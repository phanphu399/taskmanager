import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Lock, User, LogIn, Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import api from "../../service/api";
import toast from "react-hot-toast";
import { AuthPayload } from "../../types";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { username, password });

      const authData: AuthPayload = res.data?.data;

      if (!authData?.token) {
        toast.error("Đăng nhập thất bại: Không nhận được token!");
        return;
      }

      sessionStorage.setItem("token", authData.token);
      sessionStorage.setItem("user", JSON.stringify(authData));

      toast.success("Đăng nhập thành công!");
      navigate("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const errorMsg = err.response?.data?.message || "Đăng nhập thất bại!";
        toast.error(errorMsg);
      } else {
        toast.error("Đã xảy ra lỗi hệ thống.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A202C] p-4">
      <Card className="max-w-md w-full p-8 bg-white rounded-[2rem] shadow-2xl border-none animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 text-[#3182CE] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <LogIn size={32} />
          </div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">
            Chào mừng trở lại
          </h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            Sử dụng username để truy cập hệ thống
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">
              Tên đăng nhập
            </label>
            <div className="relative group">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#3182CE] transition-colors"
                size={18}
              />
              <Input
                placeholder="username"
                className="pl-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all font-medium"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">
              Mật khẩu
            </label>
            <div className="relative group">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#3182CE] transition-colors"
                size={18}
              />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="pl-12 pr-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
            className="cursor-pointer w-full bg-[#3182CE] hover:bg-[#2C5AA0] text-white rounded-2xl py-7 font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-100 transition-all active:scale-[0.98] mt-4"
          >
            Đăng nhập hệ thống
          </Button>
        </form>

        <div className="text-center mt-8 pt-6 border-t border-gray-50">
          <p className="text-sm text-gray-600 font-medium">
            Chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="text-[#3182CE] font-bold hover:underline ml-1"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
