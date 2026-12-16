"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { employees } from "@/data/employees";
import type { Employee } from "@/types/employee";

type EmployeeInput = Omit<Employee, "id">;

interface EmployeeContextType {
  employeeList: Employee[];
  addEmployee: (data: EmployeeInput) => void;
  updateEmployee: (id: string, data: EmployeeInput) => void;
  deleteEmployee: (id: string) => void;
  getEmployeeById: (id: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(
  undefined,
);

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees);

  const addEmployee = (data: EmployeeInput) => {
    const newEmployee: Employee = {
      ...data,
      id: `NV${Date.now()}`,
    };

    setEmployeeList((prev) => [newEmployee, ...prev]);
  };

  const updateEmployee = (id: string, data: EmployeeInput) => {
    setEmployeeList((prev) =>
      prev.map((employee) => (employee.id === id ? { ...data, id } : employee)),
    );
  };

  const deleteEmployee = (id: string) => {
    setEmployeeList((prev) => prev.filter((employee) => employee.id !== id));
  };

  const getEmployeeById = (id: string) => {
    return employeeList.find((employee) => employee.id === id);
  };

  return (
    <EmployeeContext.Provider
      value={{
        employeeList,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        getEmployeeById,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  const context = useContext(EmployeeContext);

  if (!context) {
    throw new Error(
      "useEmployees phải được sử dụng bên trong EmployeeProvider",
    );
  }

  return context;
}
