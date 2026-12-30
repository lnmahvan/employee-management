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

const API_URL = process.env.NEXT_PUBLIC_NEST_API_URL;

const DEPARTMENT_MAP: Record<string, string> = {
  "DEPT-ENG01": "IT",
  "DEPT-HR01": "HR",
  "DEPT-PROD01": "Product",
};

const DEPARTMENT_ID_MAP: Record<string, string> = {
  IT: "DEPT-ENG01",
  HR: "DEPT-HR01",
  Product: "DEPT-PROD01",
};

const GENDER_TO_API: Record<string, string> = {
  Nam: "MALE",
  Nữ: "FEMALE",
  Khác: "OTHER",
};

const ROLE_TO_API: Record<string, string> = {
  "Quản lý": "MANAGER",
  "Thực tập sinh": "INTERN",
  "Nhân viên": "STAFF",
  "Trưởng nhóm": "LEAD",
  "Quản trị viên": "ADMIN",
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

// PostgreSQL DATE có thể được serialize thành ISO datetime.
// Chuyển về ngày theo múi giờ Việt Nam để tránh lệch ngày.
function mapDate(value: string | null | undefined): string {
  if (!value) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

function mapEmployeeFromApi(item: ApiEmployee): Employee {
  return {
    id: item.rowId,
    employeeCode: item.employeeCode ?? "",
    name: item.name,
    email: item.email,
    phone: item.phone,
    gender: mapGender(item.gender),
    birthDate: mapDate(item.birthDate),
    department: DEPARTMENT_MAP[item.departmentId] ?? item.departmentId,
    position: item.position,
    role: mapRole(item.role),
    manager: "",
    joinDate: mapDate(item.joinDate),
    status: mapStatus(item.status),
    address: item.address,
    avatarName: item.avatarName ?? "",
    attachmentNames: [],
  };
}

function mapEmployeeToApi(data: EmployeeInput) {
  const departmentId = DEPARTMENT_ID_MAP[data.department];

  if (!departmentId) {
    throw new Error(`Phòng ban không hợp lệ: ${data.department}`);
  }

  return {
    employeeCode: data.employeeCode?.trim() || undefined,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    gender: GENDER_TO_API[data.gender ?? "Khác"] ?? "OTHER",
    birthDate: data.birthDate || undefined,
    departmentId,
    position: data.position.trim(),
    role: ROLE_TO_API[data.role ?? ""] ?? data.role ?? undefined,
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchEmployees() {
      try {
        setLoading(true);
        setError(null);

        const data = await requestApi<ApiEmployee[]>("/employees");

        if (isMounted) {
          setEmployeeList(data.map(mapEmployeeFromApi));
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách nhân viên.",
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

  const addEmployee = async (data: EmployeeInput) => {
    setError(null);

    try {
      const created = await requestApi<ApiEmployee>("/employees", {
        method: "POST",
        body: JSON.stringify(mapEmployeeToApi(data)),
      });

      setEmployeeList((prev) => [mapEmployeeFromApi(created), ...prev]);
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
          body: JSON.stringify(mapEmployeeToApi(data)),
        },
      );

      setEmployeeList((prev) =>
        prev.map((employee) =>
          employee.id === id
            ? {
                ...mapEmployeeFromApi(updated),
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
