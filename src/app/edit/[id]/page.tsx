"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import EmployeeForm, {
  type EmployeeFormSubmitPayload,
} from "@/components/employees/EmployeeForm";
import { useEmployees } from "@/contexts/EmployeeContext";

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const { getEmployeeById, updateEmployee, deleteEmployee } = useEmployees();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const employee = getEmployeeById(params.id);

  const handleSave = async (payload: EmployeeFormSubmitPayload) => {
    setIsSubmitting(true);
    try {
      await updateEmployee(params.id, payload.data);
      router.push("/");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!employee) return;

    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa nhân viên ${employee.name}?`,
    );

    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      await deleteEmployee(employee.id);
      router.push("/");
    } finally {
      setIsSubmitting(false);
    }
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
        isSubmitting={isSubmitting}
        onSave={handleSave}
        onCancel={() => router.push("/")}
        onDelete={handleDelete}
      />
    </div>
  );
}