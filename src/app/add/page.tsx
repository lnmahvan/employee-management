"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import EmployeeForm, {
  type EmployeeFormSubmitPayload,
} from "@/components/employees/EmployeeForm";
import { useEmployees } from "@/contexts/EmployeeContext";

export default function AddEmployeePage() {
  const router = useRouter();
  const { addEmployee } = useEmployees();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async (payload: EmployeeFormSubmitPayload) => {
    setIsSubmitting(true);
    try {
      await addEmployee(payload.data);
      router.push("/");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      <EmployeeForm
        form_type="add"
        isSubmitting={isSubmitting}
        onSave={handleSave}
        onCancel={() => router.push("/")}
      />
    </div>
  );
}