"use client";

import EmployeeRow from "./EmployeeRow";
import type { Employee } from "@/types/employee";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Select from "@/components/ui/Select";
import { EMPLOYEE_DEPARTMENTS } from "@/constants/employeeOptions";

interface EmployeeTableProps {
  employeeList: Employee[];
}

export default function EmployeeTable({ employeeList }: EmployeeTableProps) {
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [departmentFilter, setDepartmentFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Danh sách nhân viên thuộc phòng ban đang chọn.
  // Khi chưa chọn phòng ban, thống kê được tính trên toàn bộ nhân viên.
  const departmentEmployees = employeeList.filter(
    (employee) =>
      !departmentFilter || employee.department === departmentFilter,
  );

  // Thống kê thay đổi theo phòng ban đang chọn.
  const stats = {
    total: departmentEmployees.length,
    working: departmentEmployees.filter(
      (employee) => employee.status === "Đang làm việc",
    ).length,
    resigned: departmentEmployees.filter(
      (employee) => employee.status === "Đã nghỉ việc",
    ).length,
  };

  // 1. Tìm kiếm và lọc nhân viên
  const filteredEmployees = employeeList.filter((employee) => {
    const keyword = searchTerm.toLowerCase().trim();

    const matchesSearch =
      employee.name.toLowerCase().includes(keyword) ||
      employee.email.toLowerCase().includes(keyword) ||
      employee.id.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === "Tất cả" || employee.status === statusFilter;

    const matchesDepartment =
      !departmentFilter || employee.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDepartment;
  });

  // Chuyển ngày về timestamp để hỗ trợ cả YYYY-MM-DD và DD/MM/YYYY.
  const getJoinDateTime = (date: string) => {
    if (!date) return 0;
    const normalized = date.includes("/")
      ? (() => {
          const [day, month, year] = date.split("/");
          return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
        })()
      : date;
    const timestamp = new Date(`${normalized}T00:00:00`).getTime();
    return Number.isNaN(timestamp) ? 0 : timestamp;
  };

  // 2. Sắp xếp theo ngày vào làm
  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    const dateA = getJoinDateTime(a.joinDate);
    const dateB = getJoinDateTime(b.joinDate);
    return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
  });

  // 3. Tính toán phân trang
  const totalPages = Math.max(1, Math.ceil(sortedEmployees.length / pageSize));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * pageSize;

  const endIndex = Math.min(startIndex + pageSize, sortedEmployees.length);

  // 4. Lấy nhân viên của trang hiện tại
  const paginatedEmployees = sortedEmployees.slice(startIndex, endIndex);

  return (
    <div className="mt-6 w-full min-w-0">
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
              className="cursor-not-allowed rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-400"
              title="Chức năng tải lên sẽ được triển khai sau"
            >
              Tải lên
            </button>

            <button
              type="button"
              onClick={() => router.push("/add")}
              className="cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              Thêm mới
            </button>
          </div>
        </div>

        {/* Bộ lọc phòng ban */}
        <Select
          value={departmentFilter}
          ariaLabel="Phòng ban"
          onChange={(nextDepartment) => {
            setDepartmentFilter(nextDepartment);
            setCurrentPage(1);
          }}
          options={[
            { value: "", label: "Phòng ban" },
            ...EMPLOYEE_DEPARTMENTS.map((department) => ({
              value: department,
              label:
                departmentFilter === department
                  ? `Phòng ban: ${department}`
                  : department,
            })),
          ]}
          className="mb-4"
        />

        {/* Thống kê nhân viên */}
        <div className="mb-4 grid grid-cols-1 gap-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:grid-cols-3">
          {(
            [
              { label: "Tất cả", value: "Tất cả", count: stats.total },
              {
                label: "Đang làm việc",
                value: "Đang làm việc",
                count: stats.working,
              },
              {
                label: "Đã nghỉ việc",
                value: "Đã nghỉ việc",
                count: stats.resigned,
              },
            ] as const
          ).map((item, index) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setStatusFilter(item.value);
                setCurrentPage(1);
              }}
              aria-pressed={statusFilter === item.value}
              className={`cursor-pointer p-4 text-left transition hover:bg-gray-50 ${
                index > 0
                  ? "border-t border-gray-200 md:border-l md:border-t-0"
                  : ""
              } ${statusFilter === item.value ? "bg-indigo-50" : "bg-white"}`}
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="text-lg font-semibold text-gray-900">
                {item.count}
              </p>
            </button>
          ))}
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
              className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium ${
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
              className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium ${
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
                  Ngày vào làm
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
                    colSpan={9}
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
                      router.push(`/edit/${selectedEmployee.id}`);
                    }}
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
            <Select
              value={pageSize}
              onChange={(nextSize) => {
                setPageSize(nextSize);
                setCurrentPage(1);
              }}
              options={[10, 20, 50, 100].map((size) => ({
                value: size,
                label: String(size),
              }))}
            />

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
                className="cursor-pointer rounded-lg border border-gray-200 p-2 disabled:cursor-not-allowed disabled:opacity-30"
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
                className="cursor-pointer rounded-lg border border-gray-200 p-2 disabled:cursor-not-allowed disabled:opacity-30"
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
