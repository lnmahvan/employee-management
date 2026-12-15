import type { Employee } from "@/types/employee";

interface EmployeeRowProps {
  employee: Employee;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export default function EmployeeRow({
  employee,
  onEdit,
  onDelete,
}: EmployeeRowProps) {
  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="p-3">{employee.id}</td>

      <td className="p-3 font-medium">{employee.name}</td>

      <td className="p-3">{employee.email}</td>

      <td className="p-3">{employee.department}</td>

      <td className="p-3">{employee.position}</td>

      <td className="p-3">{employee.status}</td>

      <td className="whitespace-nowrap p-3">
        <button
          type="button"
          onClick={() => onEdit(employee)}
          className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-100"
        >
          Sửa
        </button>
        <button
          type="button"
          onClick={() => onDelete(employee)}
          className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100"
        >
          Xóa
        </button>
      </td>
    </tr>
  );
}
