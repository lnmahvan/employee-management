import type { ReactNode } from "react";
import { Suspense } from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={
            <header className="border-b bg-white px-5 py-4 md:px-8">
              Quản lý nhân viên
            </header>
          }
        >
          <Header />
        </Suspense>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}