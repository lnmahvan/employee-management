import type { Employee } from "@/types/employee";

interface EmployeeRowProps {
  employee: Employee;
  index: number;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export default function EmployeeRow({
  employee,
  index,
  onEdit,
  onDelete,
}: EmployeeRowProps) {
  const statusClass =
    employee.status === "Đang làm việc"
      ? "bg-green-100 text-green-700"
      : employee.status === "Đã nghỉ việc"
        ? "bg-yellow-100 text-yellow-700"
        : "bg-gray-100 text-gray-600";

  return (
    <tr className="group border-b border-gray-100 hover:bg-gray-50">
      {/* 1. STT */}
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">{index + 1}</td>

      {/* 2. Họ tên và thao tác */}
      <td className="min-w-[190px] px-4 py-4">
        <div className="flex flex-col gap-1">
          <span className="font-medium text-gray-900">{employee.name}</span>

          <div className="flex gap-3 text-xs opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(employee)}
              className="font-medium text-blue-600 hover:text-blue-800"
            >
              Sửa
            </button>

            <button
              type="button"
              onClick={() => onDelete(employee)}
              className="font-medium text-red-600 hover:text-red-800"
            >
              Xóa
            </button>
          </div>
        </div>
      </td>

      {/* 3. Mã nhân viên */}
      <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-700">
        {employee.employeeCode || employee.id}{" "}
      </td>

      {/* 4. Email */}
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {employee.email || "--"}
      </td>

      {/* 5. Số điện thoại */}
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {employee.phone || "--"}
      </td>

      {/* 6. Giới tính */}
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {employee.gender ?? "--"}
      </td>

      {/* 7. Phòng ban */}
      <td className="max-w-[220px] truncate px-4 py-4 text-gray-600">
        {employee.department || "--"}
      </td>

      {/* 8. Trạng thái */}
      <td className="whitespace-nowrap px-4 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}
        >
          <span className="mr-1.5 h-2 w-2 rounded-full bg-current" />
          {employee.status}
        </span>
      </td>
    </tr>
  );
}
