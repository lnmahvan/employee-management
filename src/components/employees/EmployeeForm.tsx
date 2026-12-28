"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Select from "@/components/ui/Select";
import { useDepartments } from "@/hooks/useDepartments";
import { mapDepartmentCode } from "@/constants/employeeOptions";

import type {
  Employee,
  EmployeeGender,
  EmployeeStatus,
} from "@/types/employee";

export type EmployeeFormData = Omit<Employee, "id">;

export interface EmployeeFormSubmitPayload {
  data: EmployeeFormData;
  avatarFile: File | null;
  newFiles: File[];
  removedAttachmentNames: string[];
}

interface EmployeeFormValues extends EmployeeFormData {
  firstName: string;
}

interface EmployeeFormProps {
  form_type: "add" | "edit";
  initialData?: Employee;
  isSubmitting?: boolean;
  onSave: (payload: EmployeeFormSubmitPayload) => void | Promise<void>;
  onCancel: () => void;
  onDelete?: () => void | Promise<void>;
}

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
  isSubmitting = false,
  onSave,
  onCancel,
  onDelete,
}: EmployeeFormProps) {
  const isEdit = form_type === "edit";

  const {
    departments,
    loading: departmentsLoading,
    error: departmentsError,
  } = useDepartments();

  const departmentOptions = [
    { value: "", label: "Lựa chọn" },
    ...departments.map((department) => {
      const departmentName = mapDepartmentCode(department.code);

      return {
        value: departmentName,
        label: departmentName,
      };
    }),
  ];

  const nameParts = initialData?.name.trim().split(/\s+/) ?? [];
  const initialFirstName = nameParts.pop() ?? "";
  const initialLastName = nameParts.join(" ");

  const [avatar, setAvatar] = useState<File | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  // Chỉ đọc ngày hiện tại sau khi component mount để tránh lỗi prerender của Next.js.
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(new Date().toISOString().split("T")[0]);
  }, []);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    defaultValues: {
      name: initialLastName,
      firstName: initialFirstName,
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
    },
  });
  useEffect(() => {
    if (!isEdit || !initialData) return;

    const parts = initialData.name.trim().split(/\s+/);
    const firstName = parts.pop() ?? "";
    const lastName = parts.join(" ");

    reset({
      name: lastName,
      firstName,
      email: initialData.email ?? "",
      phone: initialData.phone ?? "",
      gender: initialData.gender ?? "Nam",
      birthDate: normalizeDate(initialData.birthDate),
      employeeCode: initialData.employeeCode ?? "",
      department: initialData.department ?? "",
      position: initialData.position ?? "",
      role: initialData.role ?? initialData.position ?? "",
      manager: initialData.manager ?? "",
      joinDate: normalizeDate(initialData.joinDate),
      status: initialData.status ?? "Đang làm việc",
      address: initialData.address ?? "",
      avatarName: initialData.avatarName ?? "",
      attachmentNames: initialData.attachmentNames ?? [],
    });

    setAvatar(null);
    setFiles([]);
  }, [isEdit, initialData, reset]);
  const avatarName = watch("avatarName");
  const attachmentNames = watch("attachmentNames") ?? [];

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
  const errorClass = "mt-1 text-xs text-red-600";
  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  const onSubmit = async (values: EmployeeFormValues) => {
    const { firstName, ...rest } = values;

    const originalAttachments = initialData?.attachmentNames ?? [];
    const keptAttachments = values.attachmentNames ?? [];
    const removedAttachmentNames = originalAttachments.filter(
      (name) => !keptAttachments.includes(name),
    );

    const employeeData: EmployeeFormData = {
      ...rest,
      name: `${values.name.trim()} ${firstName.trim()}`.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      department: values.department.trim(),
      position: values.position.trim(),
      role: values.role,
      address: values.address.trim(),
      avatarName:
        avatar?.name || values.avatarName || initialData?.avatarName || "",
      attachmentNames: [...keptAttachments, ...files.map((file) => file.name)],
    };

    await onSave({
      data: employeeData,
      avatarFile: avatar,
      newFiles: files,
      removedAttachmentNames,
    });
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...selectedFiles]);
    e.target.value = "";
  };

  const removeOldAttachment = (fileName: string) => {
    setValue(
      "attachmentNames",
      attachmentNames.filter((name) => name !== fileName),
    );
  };

  const removeNewAttachment = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Tiêu đề */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer text-xl text-gray-500 hover:text-indigo-600"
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
                  onChange={(e) => setAvatar(e.target.files?.[0] ?? null)}
                />
              </label>

              <span className="text-xs text-gray-500">
                {avatar?.name || avatarName || "Chưa có ảnh đại diện"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Họ và tên đệm */}
              <div>
                <label className={labelClass}>Họ và tên đệm *</label>
                <input
                  type="text"
                  placeholder="Nhập họ và tên đệm"
                  className={inputClass}
                  {...register("name", {
                    required: "Vui lòng nhập họ và tên đệm.",
                    maxLength: {
                      value: 100,
                      message: "Tối đa 100 ký tự.",
                    },
                  })}
                />
                {errors.name && (
                  <p className={errorClass}>{errors.name.message}</p>
                )}
              </div>

              {/* Tên */}
              <div>
                <label className={labelClass}>Tên *</label>
                <input
                  type="text"
                  placeholder="Nhập tên"
                  className={inputClass}
                  {...register("firstName", {
                    required: "Vui lòng nhập tên.",
                    maxLength: {
                      value: 50,
                      message: "Tối đa 50 ký tự.",
                    },
                  })}
                />
                {errors.firstName && (
                  <p className={errorClass}>{errors.firstName.message}</p>
                )}
              </div>

              {/* Ngày sinh */}
              <div>
                <label className={labelClass}>Ngày sinh *</label>
                <input
                  type="date"
                  max={today}
                  className={inputClass}
                  {...register("birthDate", {
                    required: "Vui lòng chọn ngày sinh.",
                    validate: (value) =>
                      !value || value <= today
                        ? true
                        : "Ngày sinh không được lớn hơn ngày hiện tại.",
                  })}
                />
                {errors.birthDate && (
                  <p className={errorClass}>{errors.birthDate.message}</p>
                )}
              </div>

              {/* Giới tính */}
              <div>
                <label className={labelClass}>Giới tính</label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select<EmployeeGender>
                      value={field.value ?? "Nam"}
                      onChange={field.onChange}
                      options={[
                        { value: "Nam", label: "Nam" },
                        { value: "Nữ", label: "Nữ" },
                        { value: "Khác", label: "Khác" },
                      ]}
                      className="w-full"
                    />
                  )}
                />
              </div>

              {/* Ngày bắt đầu làm việc */}
              <div>
                <label className={labelClass}>Ngày bắt đầu làm việc *</label>
                <input
                  type="date"
                  className={inputClass}
                  {...register("joinDate", {
                    required: "Vui lòng chọn ngày bắt đầu làm việc.",
                  })}
                />
                {errors.joinDate && (
                  <p className={errorClass}>{errors.joinDate.message}</p>
                )}
              </div>

              {/* Mã nhân viên */}
              <div>
                <label className={labelClass}>Mã nhân viên *</label>
                <input
                  type="text"
                  readOnly={isEdit}
                  placeholder="Nhập mã nhân viên"
                  className={`${inputClass} ${
                    isEdit ? "cursor-not-allowed bg-gray-100" : ""
                  }`}
                  {...register("employeeCode", {
                    required: "Vui lòng nhập mã nhân viên.",
                  })}
                />
                {errors.employeeCode && (
                  <p className={errorClass}>{errors.employeeCode.message}</p>
                )}
              </div>

              {/* Thuộc cấp */}
              <div>
                <label className={labelClass}>Thuộc cấp</label>
                <Controller
                  name="manager"
                  control={control}
                  render={({ field }) => (
                    <Select<string>
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      options={[
                        { value: "", label: "Vui lòng chọn" },
                        { value: "Tiểu học", label: "Tiểu học" },
                        { value: "THCS", label: "THCS" },
                        { value: "THPT", label: "THPT" },
                        { value: "Quản lý", label: "Quản lý" },
                        { value: "Nhân viên", label: "Nhân viên" },
                        { value: "Trưởng phòng", label: "Trưởng phòng" },
                      ]}
                      className="w-full"
                    />
                  )}
                />
              </div>

              {/* Số điện thoại */}
              <div>
                <label className={labelClass}>Số điện thoại *</label>
                <input
                  type="tel"
                  placeholder="Nhập số điện thoại"
                  className={inputClass}
                  {...register("phone", {
                    required: "Vui lòng nhập số điện thoại.",
                    pattern: {
                      value: /^(0[0-9]{9}|\+84[0-9]{9})$/,
                      message:
                        "Số điện thoại không hợp lệ. Nhập 10 số hoặc dạng +84.",
                    },
                  })}
                />
                {errors.phone && (
                  <p className={errorClass}>{errors.phone.message}</p>
                )}
              </div>

              {/* Địa chỉ */}
              <div className="md:col-span-2">
                <label className={labelClass}>Địa chỉ *</label>
                <input
                  type="text"
                  placeholder="Nhập địa chỉ"
                  className={inputClass}
                  {...register("address", {
                    required: "Vui lòng nhập địa chỉ.",
                  })}
                />
                {errors.address && (
                  <p className={errorClass}>{errors.address.message}</p>
                )}
              </div>

              {/* Chức danh / vị trí công việc */}
              <div className="md:col-span-2">
                <label className={labelClass}>Chức danh / vị trí công việc *</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Frontend Developer, Kế toán, Nhân viên nhân sự"
                  className={inputClass}
                  {...register("position", {
                    required: "Vui lòng nhập chức danh / vị trí công việc.",
                    maxLength: {
                      value: 100,
                      message: "Tối đa 100 ký tự.",
                    },
                  })}
                />
                {errors.position && (
                  <p className={errorClass}>{errors.position.message}</p>
                )}
              </div>

              {/* Phòng ban */}
              <div className="md:col-span-2">
                <label className={labelClass}>Phòng ban *</label>

                <Controller
                  name="department"
                  control={control}
                  rules={{ required: "Vui lòng chọn phòng ban." }}
                  render={({ field }) => (
                    <Select<string>
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      options={departmentOptions}
                      className="w-full"
                    />
                  )}
                />

                {departmentsLoading && (
                  <p className="mt-1 text-xs text-gray-500">
                    Đang tải danh sách phòng ban...
                  </p>
                )}

                {departmentsError && (
                  <p className={errorClass}>{departmentsError}</p>
                )}

                {errors.department && (
                  <p className={errorClass}>{errors.department.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Giấy tờ đính kèm */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 font-semibold text-gray-800">
              Giấy tờ đính kèm
            </h3>

            <label className={labelClass}>Tải bản scan giấy tờ</label>

            <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-5 transition hover:border-indigo-400 hover:bg-indigo-50">
              <span className="mb-2 rounded-md border bg-white px-4 py-2 text-sm">
                Tải lên
              </span>
              <span className="text-sm text-gray-500">PDF, JPG, JPEG, PNG</span>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFiles}
                className="hidden"
              />
            </label>

            {attachmentNames.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Giấy tờ hiện có
                </p>
                <ul className="space-y-2">
                  {attachmentNames.map((fileName, index) => (
                    <li
                      key={`${fileName}-${index}`}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                    >
                      <span className="truncate">{fileName}</span>
                      <button
                        type="button"
                        onClick={() => removeOldAttachment(fileName)}
                        className="ml-3 cursor-pointer text-red-500 hover:text-red-700"
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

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
                        className="ml-3 cursor-pointer text-red-500 hover:text-red-700"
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
          {isEdit && (
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 font-semibold text-gray-800">
                Trạng thái làm việc
              </h3>
              <label className={labelClass}>Trạng thái *</label>
              <Controller
                name="status"
                control={control}
                rules={{ required: "Vui lòng chọn trạng thái." }}
                render={({ field }) => (
                  <Select<EmployeeStatus>
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: "Đang làm việc", label: "Đang làm việc" },
                      { value: "Đã nghỉ việc", label: "Đã nghỉ việc" },
                    ]}
                    className="w-full"
                  />
                )}
              />
              {errors.status && (
                <p className={errorClass}>{errors.status.message}</p>
              )}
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
              placeholder="example@gmail.com"
              className={inputClass}
              {...register("email", {
                required: "Vui lòng nhập email.",
                maxLength: {
                  value: 150,
                  message: "Tối đa 150 ký tự.",
                },
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Email không hợp lệ.",
                },
              })}
            />
            {errors.email && (
              <p className={errorClass}>{errors.email.message}</p>
            )}
          </section>

          {/* Vai trò */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-semibold text-gray-800">
              Vai trò khác
            </h3>

            <label className={`${labelClass} mt-4`}>Vai trò *</label>
            <Controller
              name="role"
              control={control}
              rules={{ required: "Vui lòng chọn" }}
              render={({ field }) => (
                <Select<string>
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  options={[
                    { value: "", label: "Vui lòng chọn" },
                    { value: "Nhân viên", label: "Nhân viên" },
                    { value: "Thực tập sinh", label: "Thực tập sinh" },
                    { value: "Trưởng nhóm", label: "Trưởng nhóm" },
                    { value: "Quản lý", label: "Quản lý" },
                    { value: "Quản trị viên", label: "Quản trị viên" },
                  ]}
                  className="w-full"
                />
              )}
            />
            {errors.role && <p className={errorClass}>{errors.role.message}</p>}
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
              className="cursor-pointer rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
            >
              Xóa bản ghi
            </button>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Hủy thay đổi
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Đang lưu..." : isEdit ? "Cập nhật" : "Thêm mới"}
          </button>
        </div>
      </div>
    </form>
  );
}
