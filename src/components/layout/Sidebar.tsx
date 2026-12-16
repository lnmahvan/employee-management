"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    label: "Tổng quan",
    href: "/main",
  },
  {
    label: "Nhân viên",
    href: "/",
  },
  {
    label: "Phòng ban",
    href: "/departments",
  },
  {
    label: "Lịch sử tải lên",
    href: "/upload-history",
  },
  {
    label: "Cài đặt",
    href: "/settings",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-64 shrink-0 border-r border-gray-200 bg-white p-5 md:block">
      {/* Logo */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-black">Quản lý nhân viên</h2>

        <p className="text-sm text-gray-400">HR Management</p>
      </div>

      {/* Menu */}
      <nav>
        <ul className="space-y-3">
          {menuItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`block rounded-lg p-3 font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-black"
                      : "text-black hover:bg-gray-100"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
