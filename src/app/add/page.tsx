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
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSave = async (payload: EmployeeFormSubmitPayload) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await addEmployee(payload.data);
      router.push("/");
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Không thể thêm nhân viên.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      {submitError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </div>
      )}
      <EmployeeForm
        form_type="add"
        isSubmitting={isSubmitting}
        onSave={handleSave}
        onCancel={() => router.push("/")}
      />
    </div>
  );
}
