export type EmployeeStatus =
  | "Đang làm việc"
  | "Tạm nghỉ"
  | "Đã nghỉ";

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  department: string;
  position: string;
  joinDate: string;
  status: EmployeeStatus;
}