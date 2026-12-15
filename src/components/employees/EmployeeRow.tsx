import type { Employee } from "@/types/employee";

interface EmployeeRowProps {
  employee: Employee;
}

export default function EmployeeRow({ employee }: EmployeeRowProps) {
  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="p-3">{employee.id}</td>

      <td className="p-3 font-medium">{employee.name}</td>

      <td className="p-3">{employee.email}</td>

      <td className="p-3">{employee.department}</td>

      <td className="p-3">{employee.position}</td>

      <td className="p-3">{employee.status}</td>
    </tr>
  );
}
