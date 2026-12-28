"use client";

import EmployeeTable from "@/components/employees/EmployeeTable";
import { useEmployees } from "@/contexts/EmployeeContext";

export default function Home() {
  const { employeeList, loading, error } = useEmployees();

  if (loading) {
    return (
      <p className="rounded-lg bg-white p-6 text-sm text-gray-500">
        Đang tải danh sách nhân viên...
      </p>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        Không thể tải danh sách nhân viên: {error}
      </div>
    );
  }

  return <EmployeeTable employeeList={employeeList} />;
}
