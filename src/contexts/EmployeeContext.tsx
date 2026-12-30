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
  position: string | null;
  role: string | null;
  managerId: string | null;
  joinDate: string;
  status: string | null;
  address: string;
  avatarName: string | null;
}
interface ApiDepartment {
  id: string;
  code: string;
  name: string;
}
interface EmployeeContextType {
  employeeList: Employee[];
  departments: ApiDepartment[];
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

const API_URL = process.env.NEXT_PUBLIC_NEST_API_URL;

const GENDER_TO_API: Record<string, string> = {
  Nam: "MALE",
  Nữ: "FEMALE",
  Khác: "OTHER",
};

const STATUS_TO_API: Record<string, string> = {
  "Đang làm việc": "ACTIVE",
  "Đã nghỉ việc": "RESIGNED",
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
  return status?.toUpperCase() === "ACTIVE" ? "Đang làm việc" : "Đã nghỉ việc";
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

function mapDate(value: string | null | undefined): string {
  if (!value) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}
function getRawDepartmentId(id: string): string {
  try {
    const decoded = JSON.parse(atob(id));

    if (Array.isArray(decoded) && typeof decoded[1] === "string") {
      return decoded[1];
    }
  } catch {
    // Nếu ID không phải Global ID thì giữ nguyên.
  }

  return id;
}
function mapEmployeeFromApi(
  item: ApiEmployee,
  departments: ApiDepartment[],
): Employee {
  const department = departments.find(
    (dep) => getRawDepartmentId(dep.id) === item.departmentId,
  );

  return {
    id: item.rowId,
    employeeCode: item.employeeCode ?? "",
    name: item.name,
    email: item.email,
    phone: item.phone,
    gender: mapGender(item.gender),
    birthDate: mapDate(item.birthDate),
    department: department?.code ?? "--",
    position: item.position ?? "",
    role: mapRole(item.role),
    manager: "",
    joinDate: mapDate(item.joinDate),
    status: mapStatus(item.status),
    address: item.address,
    avatarName: item.avatarName ?? "",
    attachmentNames: [],
  };
}

function mapEmployeeToApi(data: EmployeeInput, departments: ApiDepartment[]) {
  const department = departments.find((dep) => dep.code === data.department);
  if (!department) {
    throw new Error(`Phòng ban không hợp lệ: ${data.department}`);
  }

  return {
    employeeCode: data.employeeCode?.trim() || undefined,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    gender: GENDER_TO_API[data.gender ?? "Khác"] ?? "OTHER",
    birthDate: data.birthDate || undefined,
    departmentId: getRawDepartmentId(department.id),
    position: undefined,
    role: data.role?.trim() || undefined,
    joinDate: data.joinDate,
    status: STATUS_TO_API[data.status] ?? "ACTIVE",
    address: data.address.trim(),
    avatarName: data.avatarName || undefined,
  };
}

async function requestApi<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error(
      "Thiếu NEXT_PUBLIC_NEST_API_URL trong file .env.local. Hãy khởi động lại Next.js.",
    );
  }

  const response = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(result?.message)
      ? result.message.join(", ")
      : result?.message;

    throw new Error(message ?? `NestJS API trả về HTTP ${response.status}`);
  }

  return result as T;
}

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<ApiDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchInitialData() {
      try {
        setLoading(true);
        setError(null);

        const [employees, departmentData] = await Promise.all([
          requestApi<ApiEmployee[]>("/employees"),
          fetch("/api/departments", { cache: "no-store" }).then(
            async (response) => {
              if (!response.ok) {
                throw new Error("Không thể tải danh sách phòng ban");
              }

              return (await response.json()) as ApiDepartment[];
            },
          ),
        ]);

        if (isMounted) {
          setDepartments(departmentData);
          setEmployeeList(
            employees.map((employee) =>
              mapEmployeeFromApi(employee, departmentData),
            ),
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Không thể tải dữ liệu.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const addEmployee = async (data: EmployeeInput) => {
    setError(null);

    try {
      const created = await requestApi<ApiEmployee>("/employees", {
        method: "POST",
        body: JSON.stringify(mapEmployeeToApi(data, departments)),
      });

      setEmployeeList((prev) => [
        mapEmployeeFromApi(created, departments),
        ...prev,
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể thêm nhân viên.";

      setError(message);
      throw new Error(message);
    }
  };

  const updateEmployee = async (id: string, data: EmployeeInput) => {
    setError(null);

    try {
      const updated = await requestApi<ApiEmployee>(
        `/employees/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(mapEmployeeToApi(data, departments)),
        },
      );

      setEmployeeList((prev) =>
        prev.map((employee) =>
          employee.id === id
            ? {
                ...mapEmployeeFromApi(updated, departments),
                manager: prev.find((item) => item.id === id)?.manager ?? "",
              }
            : employee,
        ),
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể cập nhật nhân viên.";

      setError(message);
      throw new Error(message);
    }
  };

  const deleteEmployee = async (id: string) => {
    setError(null);

    try {
      await requestApi(`/employees/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      setEmployeeList((prev) => prev.filter((employee) => employee.id !== id));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể xóa nhân viên.";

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
        departments,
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
