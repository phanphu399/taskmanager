import { Link } from 'react-router';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <Card className="max-w-md w-full p-8 bg-white rounded-xl shadow-lg border border-gray-200 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-[#3182CE] to-[#2C5AA0] rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl text-white font-bold">404</span>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Không tìm thấy trang</h1>
        <p className="text-gray-600 mb-8">
          Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/">
            <Button className="bg-[#3182CE] hover:bg-[#2C5AA0] rounded-xl w-full sm:w-auto">
              <Home size={18} className="mr-2" />
              Về trang chủ
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => window.history.back()}
            className="rounded-xl w-full sm:w-auto"
          >
            <ArrowLeft size={18} className="mr-2" />
            Quay lại
          </Button>
        </div>
      </Card>
    </div>
  );
}
