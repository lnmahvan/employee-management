// Danh sách phòng ban dùng chung cho bộ lọc, form Thêm và form Sửa.
export const EMPLOYEE_DEPARTMENTS = [
  "IT",
  "HR",
  "Marketing",
  "Finance",
  "Operations",
  "Product",
  "Sales",
] as const;

export type EmployeeDepartment = (typeof EMPLOYEE_DEPARTMENTS)[number];
