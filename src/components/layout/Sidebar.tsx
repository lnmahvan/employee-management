export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 p-5">
      {/* Logo */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-indigo-600">Quản lý nhân viên</h2>
        <p className="text-sm text-gray-400">HR Management</p>
      </div>

      {/* Menu */}
      <nav>
        <ul className="space-y-3">
          <li className="bg-indigo-50 text-indigo-600 p-3 rounded-lg font-medium">
            Tổng quan
          </li>

          <li className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">
            Nhân viên
          </li>

          <li className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">
            Phòng ban
          </li>

          <li className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">
            Cài đặt
          </li>
        </ul>
      </nav>
    </aside>
  );
}
