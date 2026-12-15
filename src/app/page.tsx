
"use client";

import { useState } from "react";
import EmployeeTable from "@/components/employees/EmployeeTable";
import { employees } from "@/data/employees";
import type { Employee } from "@/types/employee";

export default function Home() {
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees);

  return (
    <main className="min-h-screen bg-gray-100 p-5">
      <EmployeeTable
        employeeList={employeeList}
        setEmployeeList={setEmployeeList}
      />
    </main>
  );
}
