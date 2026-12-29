import { NextResponse } from "next/server";

const FIELDS = `rowId employeeCode name email phone gender birthDate departmentId position role managerId joinDate status address avatarName`;
const GET_QUERY = `query GetEmployee($rowId: String!) { employeeByRowId(rowId: $rowId) { ${FIELDS} } }`;
const UPDATE_MUTATION = `mutation UpdateEmployee($input: UpdateEmployeeByRowIdInput!) { updateEmployeeByRowId(input: $input) { employee { ${FIELDS} } } }`;
const DELETE_MUTATION = `mutation DeleteEmployee($input: DeleteEmployeeByRowIdInput!) { deleteEmployeeByRowId(input: $input) { deletedEmployeeId } }`;

const DEPARTMENT_IDS: Record<string, string> = {
  IT: "DEPT-ENG01",
  HR: "DEPT-HR01",
  Product: "DEPT-PROD01",
};
const ROLES: Record<string, string> = {
  "Nhân viên": "STAFF",
  "Thực tập sinh": "INTERN",
  "Trưởng nhóm": "LEAD",
  "Quản lý": "MANAGER",
  "Quản trị viên": "ADMIN",
};
const GENDERS: Record<string, string> = {
  Nam: "MALE",
  Nữ: "FEMALE",
  Khác: "OTHER",
};
const STATUSES: Record<string, string> = {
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
  manager?: string;
  joinDate?: string;
  status?: string;
  address?: string;
  avatarName?: string;
};

async function callGraphQL(query: string, variables?: Record<string, unknown>) {
  const url = process.env.GRAPHQL_URL;
  if (!url)
    throw new Error("Thiếu biến môi trường GRAPHQL_URL trong file .env");
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || result.errors?.length) {
    const message = result.errors
      ?.map((e: { message?: string }) => e.message)
      .filter(Boolean)
      .join("; ");
    throw new Error(message || `GraphQL trả về HTTP ${response.status}`);
  }
  return result.data;
}

function toEmployeePatch(employee: EmployeePayload) {
  const patch: Record<string, unknown> = {};
  if (employee.employeeCode !== undefined)
    patch.employeeCode = employee.employeeCode.trim();
  if (employee.name !== undefined) patch.name = employee.name.trim();
  if (employee.email !== undefined)
    patch.email = employee.email.trim().toLowerCase();
  if (employee.phone !== undefined) patch.phone = employee.phone.trim();
  if (employee.gender !== undefined)
    patch.gender = GENDERS[employee.gender] ?? employee.gender;
  if (employee.birthDate !== undefined)
    patch.birthDate = employee.birthDate || null;
  if (employee.department !== undefined) {
    const departmentId = DEPARTMENT_IDS[employee.department];
    if (!departmentId)
      throw new Error(`Phòng ban không hợp lệ: ${employee.department}.`);
    patch.departmentId = departmentId;
  }
  if (employee.position !== undefined)
    patch.position = employee.position.trim();
  if (employee.role !== undefined)
    patch.role = ROLES[employee.role] ?? employee.role;
  // Không cập nhật managerId tại đây: form chỉ có tên quản lý dạng text, không có rowId.
  if (employee.joinDate !== undefined) patch.joinDate = employee.joinDate;
  if (employee.status !== undefined)
    patch.status = STATUSES[employee.status] ?? employee.status;
  if (employee.address !== undefined) patch.address = employee.address.trim();
  if (employee.avatarName !== undefined)
    patch.avatarName = employee.avatarName || null;
  return patch;
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const data = await callGraphQL(GET_QUERY, { rowId: id });
    const employee = data?.employeeByRowId;
    if (!employee)
      return NextResponse.json(
        { message: "Không tìm thấy nhân viên." },
        { status: 404 },
      );
    return NextResponse.json(employee);
  } catch (error) {
    console.error("GET /api/employees/[id] error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Không thể tải nhân viên.",
      },
      { status: 502 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const employee = body?.data as EmployeePayload | undefined;
    if (!employee)
      return NextResponse.json(
        { message: "Request thiếu dữ liệu nhân viên (data)." },
        { status: 400 },
      );

    const employeePatch = toEmployeePatch(employee);
    if (Object.keys(employeePatch).length === 0) {
      return NextResponse.json(
        { message: "Không có trường nào cần cập nhật." },
        { status: 400 },
      );
    }

    const data = await callGraphQL(UPDATE_MUTATION, {
      input: { rowId: id, employeePatch },
    });
    const updatedEmployee = data?.updateEmployeeByRowId?.employee;
    if (!updatedEmployee)
      return NextResponse.json(
        { message: "Không tìm thấy nhân viên để cập nhật." },
        { status: 404 },
      );
    return NextResponse.json(updatedEmployee);
  } catch (error) {
    console.error("PATCH /api/employees/[id] error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Không thể cập nhật nhân viên.",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const data = await callGraphQL(DELETE_MUTATION, { input: { rowId: id } });
    const deletedEmployeeId = data?.deleteEmployeeByRowId?.deletedEmployeeId;
    if (!deletedEmployeeId)
      return NextResponse.json(
        { message: "Không tìm thấy nhân viên để xóa." },
        { status: 404 },
      );
    return NextResponse.json({ deletedEmployeeId });
  } catch (error) {
    console.error("DELETE /api/employees/[id] error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Không thể xóa nhân viên.",
      },
      { status: 400 },
    );
  }
}
