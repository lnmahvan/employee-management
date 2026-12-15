"use client";

import EmployeeRow from "./EmployeeRow";
import EmployeeForm from "./EmployeeForm";
import type { Employee } from "@/types/employee";
import type { Dispatch, SetStateAction } from "react";
import { useEffect, useState } from "react";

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
  const [departmentFilter, setDepartmentFilter] = useState("Tất cả");
  const [showAddForm, setShowAddForm] = useState(false);
  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Sắp xếp
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Chỉnh sửa nhân viên
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Lấy danh sách phòng ban duy nhất từ danh sách nhân viên
  const departments = Array.from(
    new Set(employeeList.map((employee) => employee.department)),
  );
  // Thống kê số lượng nhân viên theo trạng thái
  const stats = {
    total: employeeList.length,

    working: employeeList.filter(
      (employee) => employee.status === "Đang làm việc",
    ).length,

    resigned: employeeList.filter(
      (employee) => employee.status === "Đã nghỉ việc",
    ).length,
  };
  

    {/* Tìm kiếm */}
    <input
      type="text"
      placeholder="Tìm nhân viên..."
      value={searchTerm}
      onChange={(e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
      }}
      className="w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-gray-400 sm:max-w-xs"
    />

  // 1. Tìm kiếm và lọc nhân viên
  const filteredEmployees = employeeList.filter((employee) => {
    const keyword = searchTerm.toLowerCase().trim();

    const matchesSearch =
      employee.name.toLowerCase().includes(keyword) ||
      employee.email.toLowerCase().includes(keyword) ||
      employee.id.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === "Tất cả" ||
      employee.status === statusFilter;

    const matchesDepartment =
      departmentFilter === "Tất cả" ||
      employee.department === departmentFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesDepartment
    );
  });

  // 2. Sắp xếp theo ngày vào làm
  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    const dateA = new Date(a.joinDate).getTime();
    const dateB = new Date(b.joinDate).getTime();

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  });

  // 3. Tính toán phân trang
  const totalPages = Math.max(
    1,
    Math.ceil(sortedEmployees.length / pageSize)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * pageSize;

  const endIndex = Math.min(
    startIndex + pageSize,
    sortedEmployees.length
  );

  // 4. Lấy nhân viên của trang hiện tại
  const paginatedEmployees = sortedEmployees.slice(
    startIndex,
    endIndex
  );

  // Xóa nhân viên
  const handleDeleteEmployee = (employee: Employee) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa nhân viên ${employee.name}?`,
    );

    if (!confirmed) return;

    setEmployeeList((prev) => prev.filter((item) => item.id !== employee.id));
  };
  // Thêm hoặc cập nhật nhân viên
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
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold text-gray-900">
            Danh sách nhân viên
          </h1>

          <div className="flex gap-2">
            <button
              type="button"
              disabled
              className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-400"
              title="Chức năng tải lên sẽ được triển khai sau"
            >
              Tải lên
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingEmployee(null);
                setShowAddForm(true);
              }}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              Thêm mới
            </button>
          </div>
        </div>

        {/* Bộ lọc phòng ban */}
        <div className="mb-4">
          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-gray-400"
          >
            <option value="Tất cả">Phòng ban: Tất cả</option>

            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        {/* Thống kê nhân viên */}
        <div className="mb-4 grid grid-cols-1 gap-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:grid-cols-3">
          <div className="rounded-lg bg-gray-100 p-4">
            <p className="text-sm text-gray-500">Tất cả</p>
            <p className="text-lg font-semibold text-gray-900">{stats.total}</p>
          </div>

          <div className="border-t border-gray-200 p-4 md:border-l md:border-t-0">
            <p className="text-sm text-gray-500">Đang làm việc</p>
            <p className="text-lg font-semibold text-gray-900">
              {stats.working}
            </p>
          </div>

          <div className="border-t border-gray-200 p-4 md:border-l md:border-t-0">
            <p className="text-sm text-gray-500">Đã nghỉ việc</p>
            <p className="text-lg font-semibold text-gray-900">
              {stats.resigned}
            </p>
          </div>
        </div>


{/* Thanh công cụ */}
<div className="flex flex-col gap-3 border-b border-gray-200 p-3 sm:flex-row sm:items-center sm:justify-between">
  <div className="flex gap-2">
    <button
      type="button"
      onClick={() => {
        setSortOrder("newest");
        setCurrentPage(1);
      }}
      className={`rounded-lg px-4 py-2 text-sm font-medium ${
        sortOrder === "newest"
          ? "bg-gray-100 text-gray-900"
          : "text-gray-500 hover:bg-gray-50"
      }`}
    >
      Mới nhất
    </button>

    <button
      type="button"
      onClick={() => {
        setSortOrder("oldest");
        setCurrentPage(1);
      }}
      className={`rounded-lg px-4 py-2 text-sm font-medium ${
        sortOrder === "oldest"
          ? "bg-gray-100 text-gray-900"
          : "text-gray-500 hover:bg-gray-50"
      }`}
    >
      Cũ nhất
    </button>
  </div>

  <input
    type="text"
    placeholder="Tìm nhân viên..."
    value={searchTerm}
    onChange={(e) => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
    }}
    className="w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-gray-400 sm:max-w-xs"
  />
</div>


        {/* Employee Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
            <thead className="border-b bg-gray-50 text-gray-700">
              <tr>
                <th className="w-16 whitespace-nowrap px-4 py-3 font-semibold">
                  STT
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Họ tên
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Mã nhân viên
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Email
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Số điện thoại
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Giới tính
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Phòng ban
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Trạng thái
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    Không tìm thấy nhân viên phù hợp.
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((employee, index) => (
                  <EmployeeRow
                    key={employee.id}
                    employee={employee}
                    index={startIndex + index}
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

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Chọn số bản ghi */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

            <span>bản ghi/trang</span>
          </div>

          {/* Thông tin và điều hướng */}
          <div className="flex items-center justify-between gap-4 text-sm text-gray-600 sm:justify-end">
            <span>
              Hiển thị {sortedEmployees.length === 0 ? 0 : startIndex + 1}
              {" - "}
              {endIndex}
              {" trên "}
              {sortedEmployees.length} bản ghi
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="rounded-lg border border-gray-200 p-2 disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Trang trước"
              >
                &lt;
              </button>

              <span className="px-3">
                {safeCurrentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="rounded-lg border border-gray-200 p-2 disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Trang sau"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
