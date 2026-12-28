import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

const EMPLOYEES_QUERY = `
  query GetEmployees {
    allEmployees {
      nodes {
        rowId
        employeeCode
        name
        email
        phone
        gender
        birthDate
        departmentId
        position
        role
        managerId
        joinDate
        status
        address
        avatarName
      }
    }
  }
`;

const CREATE_EMPLOYEE_MUTATION = `
  mutation CreateEmployee($input: CreateEmployeeInput!) {
    createEmployee(input: $input) {
      employee {
        rowId
        employeeCode
        name
        email
        phone
        gender
        birthDate
        departmentId
        position
        role
        managerId
        joinDate
        status
        address
        avatarName
      }
    }
  }
`;

const DEPARTMENT_ID_MAP: Record<string, string> = {
  IT: "DEPT-ENG01",
  HR: "DEPT-HR01",
  Product: "DEPT-PROD01",
};

const ROLE_MAP: Record<string, string> = {
  "Nhân viên": "STAFF",
  "Thực tập sinh": "INTERN",
  "Trưởng nhóm": "LEAD",
  "Quản lý": "MANAGER",
  "Quản trị viên": "ADMIN",
};

const GENDER_MAP: Record<string, string> = {
  Nam: "MALE",
  Nữ: "FEMALE",
  Khác: "OTHER",
};

const STATUS_MAP: Record<string, string> = {
  "Đang làm việc": "ACTIVE",
  "Đã nghỉ việc": "RESIGNED",
};

type EmployeePayload = {
  employeeCode?: string;
  name?: string;
  email?: string;
  phone?: string;
  gender?: string;
  birthDate?: string;
  department?: string;
  position?: string;
  role?: string;
  joinDate?: string;
  status?: string;
  address?: string;
  avatarName?: string;
};

async function callGraphQL(query: string, variables?: Record<string, unknown>) {
  const graphqlUrl = process.env.GRAPHQL_URL;

  if (!graphqlUrl) {
    throw new Error("Thiếu biến môi trường GRAPHQL_URL trong file .env");
  }

  const response = await fetch(graphqlUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || result.errors?.length) {
    const details = result.errors
      ?.map((item: { message?: string }) => item.message)
      .filter(Boolean)
      .join("; ");
    throw new Error(details || `GraphQL trả về HTTP ${response.status}`);
  }

  return result.data;
}

export async function GET() {
  try {
    const data = await callGraphQL(EMPLOYEES_QUERY);
    return NextResponse.json(data?.allEmployees?.nodes ?? []);
  } catch (error) {
    console.error("GET /api/employees error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách nhân viên.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const employee = body?.data as EmployeePayload | undefined;

    if (!employee) {
      return NextResponse.json(
        { message: "Request thiếu dữ liệu nhân viên (data)." },
        { status: 400 },
      );
    }

    const requiredFields: Array<keyof EmployeePayload> = [
      "employeeCode",
      "name",
      "email",
      "phone",
      "department",
      "position",
      "joinDate",
      "address",
    ];
    const missingFields = requiredFields.filter(
      (field) => !String(employee[field] ?? "").trim(),
    );

    if (missingFields.length > 0) {
      return NextResponse.json(
        { message: `Thiếu trường bắt buộc: ${missingFields.join(", ")}.` },
        { status: 400 },
      );
    }

    const departmentId = DEPARTMENT_ID_MAP[employee.department!];
    if (!departmentId) {
      return NextResponse.json(
        { message: `Phòng ban không hợp lệ: ${employee.department}.` },
        { status: 400 },
      );
    }

    const variables = {
      input: {
        employee: {
          // Trong schema hiện tại, rowId là khóa chính được PostGraphile expose.
          rowId: `emp-${randomUUID()}`,
          employeeCode: employee.employeeCode!.trim(),
          name: employee.name!.trim(),
          email: employee.email!.trim().toLowerCase(),
          phone: employee.phone!.trim(),
          gender: GENDER_MAP[employee.gender ?? "Khác"] ?? "OTHER",
          birthDate: employee.birthDate || null,
          departmentId,
          position: employee.position!.trim(),
          role: ROLE_MAP[employee.role ?? ""] ?? employee.role ?? null,
          // Form hiện lưu tên/nhóm thuộc cấp, chưa có employee rowId để làm FK.
          managerId: null,
          joinDate: employee.joinDate,
          status: STATUS_MAP[employee.status ?? "Đang làm việc"] ?? "ACTIVE",
          address: employee.address!.trim(),
          avatarName: employee.avatarName || null,
        },
      },
    };

    const data = await callGraphQL(CREATE_EMPLOYEE_MUTATION, variables);
    const createdEmployee = data?.createEmployee?.employee;

    if (!createdEmployee) {
      throw new Error("GraphQL không trả về nhân viên vừa tạo.");
    }

    return NextResponse.json(createdEmployee, { status: 201 });
  } catch (error) {
    console.error("POST /api/employees error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Không thể thêm nhân viên.",
      },
      { status: 400 },
    );
  }
}
