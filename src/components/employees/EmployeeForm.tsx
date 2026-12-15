
"use client";

import { useState } from "react";
import type { Employee } from "@/types/employee";

type EmployeeFormData = Omit<Employee, "id">;

interface EmployeeFormProps {
  initialData?: Employee;
  onSave: (employee: EmployeeFormData) => void;
  onCancel: () => void;
}

export default function EmployeeForm({
  initialData,
  onSave,
  onCancel,
}: EmployeeFormProps) {
  const [formData, setFormData] = useState<EmployeeFormData>({
    name: initialData?.name ?? "",
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    department: initialData?.department ?? "",
    position: initialData?.position ?? "",
    joinDate: initialData?.joinDate ?? "",
    status: initialData?.status ?? "Đang làm việc",
    address: initialData?.address ?? "",
  });

  const isEditing = Boolean(initialData);

  const handleChange = (
    field: keyof EmployeeFormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    onSave({
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
      position: formData.position.trim(),
      address: formData.address.trim(),
    });
  };

  return (
    <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-5 text-lg font-semibold text-gray-800">
        {isEditing ? "Chỉnh sửa nhân viên" : "Thêm nhân viên mới"}
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Họ và tên *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Số điện thoại
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Phòng ban *
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => handleChange("department", e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Chức vụ *
            </label>
            <input
              type="text"
              value={formData.position}
              onChange={(e) => handleChange("position", e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Ngày vào làm *
            </label>
            <input
              type="date"
              value={formData.joinDate}
              onChange={(e) => handleChange("joinDate", e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Trạng thái
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleChange("status", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="Đang làm việc">Đang làm việc</option>
              <option value="Tạm nghỉ">Tạm nghỉ</option>
              <option value="Đã nghỉ">Đã nghỉ</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Địa chỉ
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => handleChange("address", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
          >
            Hủy
          </button>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            {isEditing ? "Lưu thay đổi" : "Lưu nhân viên"}
          </button>
        </div>
      </form>
    </div>
  );
}
