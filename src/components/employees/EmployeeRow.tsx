import type { Employee } from "@/types/employee";

interface EmployeeRowProps {
  employee: Employee;
  index: number;
  onEdit: (employee: Employee) => void;
}

export default function EmployeeRow({
  employee,
  index,
  onEdit,
}: EmployeeRowProps) {
  const statusClass =
    employee.status === "Đang làm việc"
      ? "bg-green-100 text-green-700"
      : employee.status === "Đã nghỉ việc"
        ? "bg-yellow-100 text-yellow-700"
        : "bg-gray-100 text-gray-600";

  const formattedJoinDate = (() => {
    if (!employee.joinDate) return "--";
    const date = employee.joinDate.includes("/")
      ? (() => {
          const [day, month, year] = employee.joinDate.split("/");
          return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
        })()
      : employee.joinDate;
    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime())
      ? employee.joinDate
      : parsed.toLocaleDateString("vi-VN");
  })();

  return (
    <tr
      role="link"
      tabIndex={0}
      aria-label={`Chỉnh sửa thông tin nhân viên ${employee.name}`}
      onClick={() => onEdit(employee)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onEdit(employee);
        }
      }}
      className="cursor-pointer border-b border-gray-100 transition-colors hover:bg-indigo-50/60 focus-visible:bg-indigo-50 focus-visible:outline-none"
    >
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">{index + 1}</td>
      <td className="min-w-[190px] px-4 py-4 font-medium text-gray-900">
        {employee.name}
      </td>
      <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-700">
        {employee.employeeCode || employee.id}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {employee.email || "--"}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {employee.phone || "--"}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {employee.gender ?? "--"}
      </td>
      <td className="max-w-[220px] truncate px-4 py-4 text-gray-600">
        {employee.department || "--"}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-gray-600">
        {formattedJoinDate}
      </td>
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
