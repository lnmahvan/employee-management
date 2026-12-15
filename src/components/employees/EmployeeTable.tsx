"use client";

import { useState } from "react";
import EmployeeRow from "./EmployeeRow";
import EmployeeForm from "./EmployeeForm";
import type { Employee } from "@/types/employee";
import type { Dispatch, SetStateAction } from "react";

interface EmployeeTableProps {
  employeeList: Employee[];
  setEmployeeList: Dispatch<SetStateAction<Employee[]>>;
}

export default function EmployeeTable({
  employeeList,
  setEmployeeList,
}: EmployeeTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [showAddForm, setShowAddForm] = useState(false);

  // Chỉnh sửa nhân viên
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Tìm kiếm và lọc nhân viên
  const filteredEmployees = employeeList.filter((employee) => {
    const keyword = searchTerm.toLowerCase().trim();

    const matchesSearch =
      employee.name.toLowerCase().includes(keyword) ||
      employee.email.toLowerCase().includes(keyword) ||
      employee.id.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === "Tất cả" || employee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDeleteEmployee = (employee: Employee) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa nhân viên ${employee.name}?`,
    );

    if (!confirmed) return;

    setEmployeeList((prev) => prev.filter((item) => item.id !== employee.id));
  };

  const handleSaveEmployee = (employeeData: Omit<Employee, "id">) => {
    if (editingEmployee) {
      // Chế độ cập nhật
      setEmployeeList((prev) =>
        prev.map((employee) =>
          employee.id === editingEmployee.id
            ? { ...employee, ...employeeData }
            : employee,
        ),
      );
    } else {
      // Chế độ thêm mới
      const newEmployee: Employee = {
        id: `NV${Date.now()}`,
        ...employeeData,
      };

      setEmployeeList((prev) => [newEmployee, ...prev]);
    }

    setEditingEmployee(null);
    setShowAddForm(false);
  };

  return (
    <div className="mt-6 w-full min-w-0">
      {showAddForm && (
        <EmployeeForm
          key={editingEmployee?.id ?? "new"}
          initialData={editingEmployee ?? undefined}
          onSave={handleSaveEmployee}
          onCancel={() => {
            setShowAddForm(false);
            setEditingEmployee(null);
          }}
        />
      )}

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        {/* Header */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Danh sách nhân viên
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Tổng nhân viên: {employeeList.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingEmployee(null);
              setShowAddForm(true);
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Thêm nhân viên
          </button>
        </div>
        {/* Tìm kiếm và lọc */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Tìm theo tên, mã nhân viên hoặc email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full flex-1 rounded-lg border px-4 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border px-4 py-2 text-sm outline-none focus:border-blue-500 sm:w-52"
          >
            <option value="Tất cả">Tất cả trạng thái</option>
            <option value="Đang làm việc">Đang làm việc</option>
            <option value="Tạm nghỉ">Tạm nghỉ</option>
            <option value="Đã nghỉ">Đã nghỉ</option>
          </select>
        </div>

        {/* Employee Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="border-b bg-gray-50 text-gray-700">
              <tr>
                <th className="whitespace-nowrap p-3 font-medium">Mã NV</th>
                <th className="whitespace-nowrap p-3 font-medium">Họ và tên</th>
                <th className="whitespace-nowrap p-3 font-medium">Email</th>
                <th className="whitespace-nowrap p-3 font-medium">Phòng ban</th>
                <th className="whitespace-nowrap p-3 font-medium">Chức vụ</th>
                <th className="whitespace-nowrap p-3 font-medium">
                  Trạng thái
                </th>
                <th className="whitespace-nowrap p-3 font-medium">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-500">
                    Không tìm thấy nhân viên phù hợp.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <EmployeeRow
                    key={employee.id}
                    employee={employee}
                    onEdit={(selectedEmployee) => {
                      setEditingEmployee(selectedEmployee);
                      setShowAddForm(true);
                    }}
                    onDelete={handleDeleteEmployee}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Số lượng kết quả */}
        <p className="mt-4 text-sm text-gray-500">
          Hiển thị {filteredEmployees.length} / {employeeList.length} nhân viên
        </p>
      </div>
    </div>
  );
}
