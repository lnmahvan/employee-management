export type EmployeeGender = "Nam" | "Nữ";

export type EmployeeStatus = "Đang làm việc" | "Đã nghỉ việc";

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender?: EmployeeGender;
  department: string;
  position: string;
  joinDate: string;
  status: EmployeeStatus;
  address: string;
}
