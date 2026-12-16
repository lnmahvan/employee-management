
"use client";

import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  const getPageInfo = () => {
    if (pathname === "/") {
      return {
        title: "Tổng quan",
        description: "Chào mừng đến với hệ thống quản lý nhân viên",
      };
    }

    if (pathname === "/add") {
      return {
        title: "Thêm nhân viên",
        description: "Thêm thông tin nhân viên mới vào hệ thống",
      };
    }

    if (pathname.startsWith("/edit/")) {
      return {
        title: "Sửa nhân viên",
        description: "Cập nhật thông tin nhân viên",
      };
    }

    if (pathname === "/import-history") {
      return {
        title: "Lịch sử tải lên",
        description: "Theo dõi lịch sử import dữ liệu",
      };
    }

    return {
      title: "Quản lý nhân viên",
      description: "Hệ thống quản lý nhân sự",
    };
  };

  const pageInfo = getPageInfo();

  return (
    <header className="flex items-center justify-between border-b bg-white px-5 py-4 md:px-8">
      <div>
        <h1 className="text-xl font-bold text-gray-800">
          {pageInfo.title}
        </h1>

        <p className="text-sm text-gray-500">
          {pageInfo.description}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100">
          <span className="font-bold text-indigo-600">AD</span>
        </div>

        <div className="hidden sm:block">
          <p className="text-sm font-semibold">Admin</p>
          <p className="text-xs text-gray-500">Quản trị viên</p>
        </div>
      </div>
    </header>
  );
}
