
"use client";

import { useState } from "react";
import type {
  Employee,
  EmployeeGender,
  EmployeeStatus,
} from "@/types/employee";

type EmployeeFormData = Omit<Employee, "id">;

interface EmployeeFormProps {
  form_type: "add" | "edit";
  initialData?: Employee;
  onSave: (employee: EmployeeFormData) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

// Chuẩn hóa ngày để hiển thị đúng trong input type="date"
function normalizeDate(date?: string) {
  if (!date) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  const parts = date.split(/[-/]/);

  if (parts.length === 3) {
    const [day, month, year] = parts;
    if (year.length === 4) {
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
  }

  return "";
}

export default function EmployeeForm({
  form_type,
  initialData,
  onSave,
  onCancel,
  onDelete,
}: EmployeeFormProps) {
  const isEdit = form_type === "edit";

  const nameParts = initialData?.name.trim().split(/\s+/) ?? [];
  const initialFirstName = nameParts.pop() ?? "";
  const initialLastName = nameParts.join(" ");

  const [formData, setFormData] = useState<EmployeeFormData>({
    name: initialLastName,
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    gender: initialData?.gender ?? "Nam",
    birthDate: normalizeDate(initialData?.birthDate),
    employeeCode: initialData?.employeeCode ?? "",
    department: initialData?.department ?? "",
    position: initialData?.position ?? "",
    role: initialData?.role ?? initialData?.position ?? "",
    manager: initialData?.manager ?? "",
    joinDate: normalizeDate(initialData?.joinDate),
    status: initialData?.status ?? "Đang làm việc",
    address: initialData?.address ?? "",
    avatarName: initialData?.avatarName ?? "",
    attachmentNames: initialData?.attachmentNames ?? [],
  });

  const [firstName, setFirstName] = useState(initialFirstName);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  const today = new Date().toISOString().split("T")[0];

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700";

  const handleChange = <K extends keyof EmployeeFormData>(
    field: K,
    value: EmployeeFormData[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const phoneRegex = /^(0[0-9]{9}|\+84[0-9]{9})$/;

    if (!phoneRegex.test(formData.phone.trim())) {
      alert("Số điện thoại không hợp lệ. Vui lòng nhập 10 số hoặc dạng +84.");
      return;
    }

    if (formData.birthDate && formData.birthDate > today) {
      alert("Ngày sinh không được lớn hơn ngày hiện tại.");
      return;
    }

    const employeeData: EmployeeFormData = {
      ...formData,
      name: `${formData.name.trim()} ${firstName.trim()}`.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
      position: formData.position || formData.role || "",
      role: formData.role || formData.position || "",
      address: formData.address.trim(),
      avatarName: avatar?.name ?? formData.avatarName,
      // Giữ giấy tờ cũ và bổ sung giấy tờ mới
      attachmentNames: [
        ...(formData.attachmentNames ?? []),
        ...files.map((file) => file.name),
      ],
    };

    onSave(employeeData);
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...selectedFiles]);
    e.target.value = "";
  };

  const removeOldAttachment = (fileName: string) => {
    handleChange(
      "attachmentNames",
      (formData.attachmentNames ?? []).filter(
        (name) => name !== fileName
      )
    );
  };

  const removeNewAttachment = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Tiêu đề */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="text-xl text-gray-500 hover:text-indigo-600"
        >
          ←
        </button>

        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            {isEdit ? "Chỉnh sửa nhân viên" : "Thêm mới nhân viên"}
          </h2>

          <p className="text-sm text-gray-500">
            {isEdit
              ? "Cập nhật thông tin nhân viên"
              : "Thêm thông tin nhân viên mới vào hệ thống"}
          </p>
        </div>
      </div>

      {/* Nội dung form */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">

        {/* Cột trái */}
        <div className="space-y-4 xl:col-span-8">

          {/* Hồ sơ nhân viên */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-semibold text-gray-800">
              Hồ sơ nhân viên
            </h3>

            {/* Avatar */}
            <div className="mb-5 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-2xl text-indigo-600">
                👤
              </div>

              <label className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
                Tải ảnh lên

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    setAvatar(e.target.files?.[0] ?? null)
                  }
                />
              </label>

              <span className="text-xs text-gray-500">
                {avatar?.name ||
                  formData.avatarName ||
                  "Chưa có ảnh đại diện"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* Họ và tên đệm */}
              <div>
                <label className={labelClass}>
                  Họ và tên đệm *
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) =>
                    handleChange("name", e.target.value)
                  }
                  placeholder="Nhập họ và tên đệm"
                  className={inputClass}
                />
              </div>

              {/* Tên */}
              <div>
                <label className={labelClass}>Tên *</label>

                <input
                  type="text"
                  required
                  maxLength={50}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Nhập tên"
                  className={inputClass}
                />
              </div>

              {/* Ngày sinh */}
              <div>
                <label className={labelClass}>Ngày sinh *</label>

                <input
                  type="date"
                  required
                  max={today}
                  value={formData.birthDate ?? ""}
                  onChange={(e) =>
                    handleChange("birthDate", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              {/* Giới tính */}
              <div>
                <label className={labelClass}>Giới tính</label>

                <select
                  value={formData.gender ?? "Nam"}
                  onChange={(e) =>
                    handleChange(
                      "gender",
                      e.target.value as EmployeeGender
                    )
                  }
                  className={inputClass}
                >
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>

              {/* Ngày bắt đầu làm việc */}
              <div>
                <label className={labelClass}>
                  Ngày bắt đầu làm việc *
                </label>

                <input
                  type="date"
                  required
                  value={formData.joinDate}
                  onChange={(e) =>
                    handleChange("joinDate", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              {/* Mã nhân viên */}
              <div>
                <label className={labelClass}>
                  Mã nhân viên *
                </label>

                <input
                  type="text"
                  required
                  readOnly={isEdit}
                  value={formData.employeeCode ?? ""}
                  onChange={(e) =>
                    handleChange("employeeCode", e.target.value)
                  }
                  placeholder="Nhập mã nhân viên"
                  className={`${inputClass} ${
                    isEdit ? "cursor-not-allowed bg-gray-100" : ""
                  }`}
                />
              </div>

              {/* Thuộc cấp */}
              <div>
                <label className={labelClass}>Thuộc cấp</label>

                <select
                  value={formData.manager ?? ""}
                  onChange={(e) =>
                    handleChange("manager", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Vui lòng chọn</option>
                  <option value="Tiểu học">Tiểu học</option>
                  <option value="THCS">THCS</option>
                  <option value="THPT">THPT</option>
                  <option value="Quản lý">Quản lý</option>
                  <option value="Nhân viên">Nhân viên</option>
                  <option value="Trưởng phòng">Trưởng phòng</option>
                </select>
              </div>

              {/* Số điện thoại */}
              <div>
                <label className={labelClass}>
                  Số điện thoại *
                </label>

                <input
                  type="tel"
                  required
                  pattern="(0[0-9]{9}|\+84[0-9]{9})"
                  title="Nhập số điện thoại gồm 10 số hoặc dạng +84xxxxxxxxx"
                  value={formData.phone}
                  onChange={(e) =>
                    handleChange("phone", e.target.value)
                  }
                  placeholder="Nhập số điện thoại"
                  className={inputClass}
                />
              </div>

              {/* Địa chỉ */}
              <div className="md:col-span-2">
                <label className={labelClass}>Địa chỉ *</label>

                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) =>
                    handleChange("address", e.target.value)
                  }
                  placeholder="Nhập địa chỉ"
                  className={inputClass}
                />
              </div>

              {/* Phòng ban */}
              <div className="md:col-span-2">
                <label className={labelClass}>Phòng ban *</label>

                <select
                  required
                  value={formData.department}
                  onChange={(e) =>
                    handleChange("department", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Lựa chọn</option>
                  <option value="Nhân sự">Nhân sự</option>
                  <option value="Kế toán">Kế toán</option>
                  <option value="Kỹ thuật">Kỹ thuật</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Kinh doanh">Kinh doanh</option>
                  <option value="Phòng dịch vụ">Phòng dịch vụ</option>
                </select>
              </div>
            </div>
          </section>

          {/* Giấy tờ đính kèm */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 font-semibold text-gray-800">
              Giấy tờ đính kèm
            </h3>

            <label className={labelClass}>
              Tải bản scan giấy tờ
            </label>

            <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-5 transition hover:border-indigo-400 hover:bg-indigo-50">
              <span className="mb-2 rounded-md border bg-white px-4 py-2 text-sm">
                Tải lên
              </span>

              <span className="text-sm text-gray-500">
                PDF, JPG, JPEG, PNG
              </span>

              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFiles}
                className="hidden"
              />
            </label>

            {/* Giấy tờ cũ */}
            {(formData.attachmentNames ?? []).length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Giấy tờ hiện có
                </p>

                <ul className="space-y-2">
                  {formData.attachmentNames?.map((fileName, index) => (
                    <li
                      key={`${fileName}-${index}`}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                    >
                      <span className="truncate">{fileName}</span>

                      <button
                        type="button"
                        onClick={() => removeOldAttachment(fileName)}
                        className="ml-3 text-red-500 hover:text-red-700"
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Giấy tờ mới */}
            {files.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Giấy tờ mới
                </p>

                <ul className="space-y-2">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2 text-sm"
                    >
                      <span className="truncate">{file.name}</span>

                      <button
                        type="button"
                        onClick={() => removeNewAttachment(index)}
                        className="ml-3 text-red-500 hover:text-red-700"
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* Cột phải */}
        <div className="space-y-4 xl:col-span-4">

          {/* Trạng thái làm việc: chỉ hiện khi Edit */}
          {isEdit && (
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 font-semibold text-gray-800">
                Trạng thái làm việc
              </h3>

              <label className={labelClass}>Trạng thái *</label>

              <select
                required
                value={formData.status}
                onChange={(e) =>
                  handleChange(
                    "status",
                    e.target.value as EmployeeStatus
                  )
                }
                className={inputClass}
              >
                <option value="Đang làm việc">
                  Đang làm việc
                </option>

                <option value="Đã nghỉ việc">
                  Đã nghỉ việc
                </option>
              </select>
            </section>
          )}

          {/* Tài khoản SSO */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-semibold text-gray-800">
              Tài khoản đăng nhập SSO
            </h3>

            <label className={labelClass}>Email *</label>

            <input
              type="email"
              required
              maxLength={150}
              value={formData.email}
              onChange={(e) =>
                handleChange("email", e.target.value)
              }
              placeholder="example@gmail.com"
              className={inputClass}
            />
          </section>

          {/* Vai trò */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-semibold text-gray-800">
              Vai trò khác
            </h3>

            <label className={labelClass}>Vai trò *</label>

            <select
              required
              value={formData.role || formData.position}
              onChange={(e) => {
                handleChange("role", e.target.value);
                handleChange("position", e.target.value);
              }}
              className={inputClass}
            >
              <option value="">Vui lòng chọn</option>
              <option value="Nhân viên">Nhân viên</option>
              <option value="Trưởng nhóm">Trưởng nhóm</option>
              <option value="Quản lý">Quản lý</option>
              <option value="Quản trị viên">Quản trị viên</option>
            </select>
          </section>
        </div>
      </div>

      {/* Nút thao tác */}
      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {isEdit && (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
            >
              Xóa bản ghi
            </button>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Hủy thay đổi
          </button>

          <button
            type="submit"
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
          >
            {isEdit ? "Cập nhật" : "Thêm mới"}
          </button>
        </div>
      </div>
    </form>
  );
}
