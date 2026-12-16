"use client";

import EmployeeTable from "@/components/employees/EmployeeTable";
import { useEmployees } from "@/contexts/EmployeeContext";

export default function Home() {
  const { employeeList } = useEmployees();

  return <EmployeeTable employeeList={employeeList} />;
}
