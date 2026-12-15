export default function Header() {
  return (
    <header className="flex items-center justify-between bg-white px-8 py-5 border-b">
      {/* Thông tin trang */}
      <div>
        <h1 className="text-xl font-bold text-gray-800">Tổng quan</h1>

        <p className="text-sm text-gray-500">
          Chào mừng đến với hệ thống quản lý nhân viên
        </p>
      </div>

      {/* Thông tin Admin */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
          <span className="font-bold text-indigo-600">AD</span>
        </div>

        <div>
          <p className="font-semibold text-sm">Admin</p>

          <p className="text-xs text-gray-500">Quản trị viên</p>
        </div>
      </div>
    </header>
  );
}
