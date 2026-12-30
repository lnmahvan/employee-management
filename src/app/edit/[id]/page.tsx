"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import EmployeeForm, {
  type EmployeeFormSubmitPayload,
} from "@/components/employees/EmployeeForm";
import { useEmployees } from "@/contexts/EmployeeContext";
import type { Employee } from "@/types/employee";
import { Suspense } from "react";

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

const DEPARTMENT_MAP: Record<string, string> = {
  "DEPT-ENG01": "IT",
  "DEPT-HR01": "HR",
  "DEPT-PROD01": "Product",
};

function mapApiEmployee(item: ApiEmployee): Employee {
  const roles: Record<string, string> = {
    MANAGER: "Quản lý",
    INTERN: "Thực tập sinh",
    STAFF: "Nhân viên",
    LEAD: "Trưởng nhóm",
    ADMIN: "Quản trị viên",
  };
  const genders: Record<string, "Nam" | "Nữ" | "Khác"> = {
    MALE: "Nam",
    FEMALE: "Nữ",
    OTHER: "Khác",
  };
  const statuses: Record<string, Employee["status"]> = {
    ACTIVE: "Đang làm việc",
    RESIGNED: "Đã nghỉ việc",
  };

  return {
    id: item.rowId,
    employeeCode: item.employeeCode ?? "",
    name: item.name,
    email: item.email,
    phone: item.phone,
    gender: genders[item.gender ?? ""] ?? "Khác",
    birthDate: item.birthDate ?? "",
    department: DEPARTMENT_MAP[item.departmentId] ?? item.departmentId,
    position: item.position,
    role: roles[item.role ?? ""] ?? item.role ?? "",
    manager: "",
    joinDate: item.joinDate,
    status: statuses[item.status ?? ""] ?? "Đã nghỉ việc",
    address: item.address,
    avatarName: item.avatarName ?? "",
    attachmentNames: [],
  };
}

function EditEmployeeContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { getEmployeeById, updateEmployee, deleteEmployee } = useEmployees();

  const [employee, setEmployee] = useState<Employee | undefined>(() =>
    getEmployeeById(params.id),
  );
  const [isLoading, setIsLoading] = useState(!employee);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  useEffect(() => {
    if (employee) return;
    let cancelled = false;

    async function fetchEmployee() {
      try {
        setIsLoading(true);
        const API_URL = process.env.NEXT_PUBLIC_NEST_API_URL;

        const response = await fetch(
          `${API_URL}/employees/${encodeURIComponent(params.id)}`,
          {
            cache: "no-store",
          },
        );
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message ?? "Không thể tải nhân viên.");
        if (!cancelled) setEmployee(mapApiEmployee(result as ApiEmployee));
      } catch (error) {
        if (!cancelled) {
          setPageError(
            error instanceof Error ? error.message : "Không thể tải nhân viên.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchEmployee();
    return () => {
      cancelled = true;
    };
  }, [employee, params.id]);

  const handleSave = async (payload: EmployeeFormSubmitPayload) => {
    setIsSubmitting(true);
    setPageError(null);
    try {
      await updateEmployee(params.id, payload.data);
      router.push("/");
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật nhân viên.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!employee) return;
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa nhân viên ${employee.name}?`,
    );
    if (!confirmed) return;

    setIsSubmitting(true);
    setPageError(null);
    try {
      await deleteEmployee(employee.id);
      router.push("/");
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Không thể xóa nhân viên.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading)
    return (
      <p className="p-6 text-sm text-gray-500">
        Đang tải thông tin nhân viên...
      </p>
    );
  if (!employee) {
    return (
      <p role="alert" className="p-6 text-sm text-red-600">
        {pageError ?? "Không tìm thấy nhân viên."}
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      {pageError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {pageError}
        </p>
      )}
      <EmployeeForm
        key={employee.id}
        form_type="edit"
        initialData={employee}
        isSubmitting={isSubmitting}
        onSave={handleSave}
        onCancel={() => router.push("/")}
        onDelete={handleDelete}
      />
    </div>
  );
}
export default function EditEmployeePage() {
  return (
    <Suspense
      fallback={<div className="p-6">Đang tải thông tin nhân viên...</div>}
    >
      <EditEmployeeContent />
    </Suspense>
  );
}
