export const DEPARTMENT_CODE_MAP: Record<string, string> = {
  ENG: "IT",
  HR: "HR",
  PROD: "Product",
};

export const DEPARTMENT_NAME_MAP: Record<string, string> = {
  Engineering: "IT",
  "Human Resources": "HR",
  Product: "Product",
};

export const mapDepartmentCode = (code: string) =>
  DEPARTMENT_CODE_MAP[code] ?? code;

export const mapDepartmentName = (name: string) =>
  DEPARTMENT_NAME_MAP[name] ?? name;
