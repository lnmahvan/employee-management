"use client";

import { useRouter } from "next/navigation";
import EmployeeForm from "@/components/employees/EmployeeForm";
import { useEmployees } from "@/contexts/EmployeeContext";
import type { Employee } from "@/types/employee";

type EmployeeInput = Omit<Employee, "id">;

export default function AddEmployeePage() {
  const router = useRouter();
  const { addEmployee } = useEmployees();

  const handleSave = (data: EmployeeInput) => {
    addEmployee(data);
    router.push("/");
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      <EmployeeForm
        form_type="add"
        onSave={handleSave}
        onCancel={() => router.push("/")}
      />{" "}
    </div>
  );
}
