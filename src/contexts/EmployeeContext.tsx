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
  addEmployee: (data: EmployeeInput) => Promise<void>;
  updateEmployee: (id: string, data: EmployeeInput) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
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
  switch (gender?.toUpperCase()) {
    case "MALE":
      return "Nam";
    case "FEMALE":
      return "Nữ";
    default:
      return "Khác";
  }
}

function mapStatus(status: string | null): EmployeeStatus {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return "Đang làm việc";
    case "RESIGNED":
      return "Đã nghỉ việc";
    default:
      return "Đã nghỉ việc";
  }
}

function mapRole(role: string | null): string {
  const roles: Record<string, string> = {
    MANAGER: "Quản lý",
    INTERN: "Thực tập sinh",
    STAFF: "Nhân viên",
    LEAD: "Trưởng nhóm",
    ADMIN: "Quản trị viên",
  };
  return role ? (roles[role.toUpperCase()] ?? role) : "";
}

function mapEmployeeFromApi(
  item: ApiEmployee,
  allEmployees: ApiEmployee[] = [],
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

        const response = await fetch("/api/employees", { cache: "no-store" });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ?? "Không thể tải danh sách nhân viên.",
          );
        }

        const data: ApiEmployee[] = result;
        const mappedEmployees = data.map((item) =>
          mapEmployeeFromApi(item, data),
        );

        if (isMounted) setEmployeeList(mappedEmployees);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Đã xảy ra lỗi khi tải nhân viên.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchEmployees();
    return () => {
      isMounted = false;
    };
  }, []);

  // Thêm nhân viên được ghi vào PostgreSQL thông qua Next.js API + PostGraphile.
  const addEmployee = async (data: EmployeeInput) => {
    setError(null);

    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Không thể thêm nhân viên.");
      }

      const createdEmployee = mapEmployeeFromApi(result);
      setEmployeeList((prev) => [createdEmployee, ...prev]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi thêm nhân viên.";
      setError(message);
      throw new Error(message);
    }
  };

  // Cập nhật PostgreSQL qua Next.js API + PostGraphile, sau đó đồng bộ state.
  const updateEmployee = async (id: string, data: EmployeeInput) => {
    setError(null);
    try {
      const response = await fetch(`/api/employees/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message ?? "Không thể cập nhật nhân viên.");

      const updatedEmployee = mapEmployeeFromApi(result);
      setEmployeeList((prev) =>
        prev.map((employee) =>
          employee.id === id
            ? { ...updatedEmployee, manager: employee.manager }
            : employee,
        ),
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi cập nhật nhân viên.";
      setError(message);
      throw new Error(message);
    }
  };

  // Chỉ xóa khỏi state sau khi database xác nhận xóa thành công.
  const deleteEmployee = async (id: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/employees/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message ?? "Không thể xóa nhân viên.");
      setEmployeeList((prev) => prev.filter((employee) => employee.id !== id));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi xóa nhân viên.";
      setError(message);
      throw new Error(message);
    }
  };

  const getEmployeeById = (id: string) =>
    employeeList.find((employee) => employee.id === id);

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
