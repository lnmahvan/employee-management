export type EmployeeGender = "Nam" | "Nữ" | "Khác";

export type EmployeeStatus = "Đang làm việc" | "Tạm nghỉ" | "Đã nghỉ việc";

export interface Employee {
  id: string;

  name: string;
  email: string;
  phone: string;
  gender?: EmployeeGender;
  birthDate?: string;
  employeeCode?: string;

  department: string;
  position: string;
  role?: string;
  manager?: string;
  joinDate: string;
  status: EmployeeStatus;

  address: string;
  avatarName?: string;
  attachmentNames?: string[];
}
