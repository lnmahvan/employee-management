"use client";

import { useParams, useRouter } from "next/navigation";
import EmployeeForm from "@/components/employees/EmployeeForm";
import { useEmployees } from "@/contexts/EmployeeContext";
import type { Employee } from "@/types/employee";

type EmployeeInput = Omit<Employee, "id">;

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const {
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
  } = useEmployees();

  const employee = getEmployeeById(params.id);

  const handleSave = (data: EmployeeInput) => {
    updateEmployee(params.id, data);
    router.push("/");
  };

  const handleDelete = () => {
    if (!employee) return;

    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa nhân viên ${employee.name}?`
    );

    if (!confirmed) return;

    deleteEmployee(employee.id);
    router.push("/");
  };

  if (!employee) {
    return <p>Không tìm thấy nhân viên.</p>;
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <EmployeeForm
        key={employee.id}
        form_type="edit"
        initialData={employee}
        onSave={handleSave}
        onCancel={() => router.push("/")}
        onDelete={handleDelete}
      />
    </div>
  );
}