"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type {
  Employee,
  EmployeeGender,
  EmployeeStatus,
} from "@/types/employee";

type EmployeeInput = Omit<Employee, "id">;

interface ApiEmployee {
  rowId: string;
  employeeCode: string | null;
  name: string;
  email: string;
  phone: string;
  gender: string | null;
  birthDate: string | null;
  departmentId: string;
  position: string;
  role: string | null;
  managerId: string | null;
  joinDate: string;
  status: string | null;
  address: string;
  avatarName: string | null;
}

interface EmployeeContextType {
  employeeList: Employee[];
  loading: boolean;
  error: string | null;
  addEmployee: (data: EmployeeInput) => void;
  updateEmployee: (id: string, data: EmployeeInput) => void;
  deleteEmployee: (id: string) => void;
  getEmployeeById: (id: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(
  undefined,
);

// Ánh xạ ID phòng ban trong database sang lựa chọn frontend.
const DEPARTMENT_MAP: Record<string, string> = {
  "DEPT-ENG01": "IT",
  "DEPT-HR01": "HR",
  "DEPT-PROD01": "Product",
};

function mapGender(gender: string | null): EmployeeGender {
  switch (gender) {
    case "MALE":
      return "Nam";
    case "FEMALE":
      return "Nữ";
    default:
      return "Khác";
  }
}

function mapStatus(status: string | null): EmployeeStatus {
  switch (status) {
    case "ACTIVE":
      return "Đang làm việc";
    case "ON_LEAVE":
      return "Tạm nghỉ";
    default:
      return "Đã nghỉ việc";
  }
}

function mapRole(role: string | null): string {
  if (!role) return "";

  return role.charAt(0) + role.slice(1).toLowerCase();
}

function mapEmployeeFromApi(
  item: ApiEmployee,
  allEmployees: ApiEmployee[],
): Employee {
  const manager = item.managerId
    ? allEmployees.find((employee) => employee.rowId === item.managerId)?.name
    : undefined;

  return {
    id: item.rowId,
    employeeCode: item.employeeCode ?? "",
    name: item.name,
    email: item.email,
    phone: item.phone,
    gender: mapGender(item.gender),
    birthDate: item.birthDate ?? "",
    department: DEPARTMENT_MAP[item.departmentId] ?? item.departmentId,
    position: item.position,
    role: mapRole(item.role),
    manager: manager ?? "",
    joinDate: item.joinDate,
    status: mapStatus(item.status),
    address: item.address,
    avatarName: item.avatarName ?? "",
    attachmentNames: [],
  };
}

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchEmployees() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/employees", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Không thể tải danh sách nhân viên.");
        }

        const data: ApiEmployee[] = await response.json();

        const mappedEmployees = data.map((item) =>
          mapEmployeeFromApi(item, data),
        );

        if (isMounted) {
          setEmployeeList(mappedEmployees);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Đã xảy ra lỗi khi tải nhân viên.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchEmployees();

    return () => {
      isMounted = false;
    };
  }, []);

  // Các hàm CRUD hiện vẫn cập nhật state phía frontend.
  // Sẽ kết nối Mutation PostgreSQL ở bước tiếp theo.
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
        loading,
        error,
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
