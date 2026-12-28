
import { NextResponse } from "next/server";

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
        createdAt
        updatedAt
      }
    }
  }
`;

export async function GET() {
  try {
    const graphqlUrl = process.env.GRAPHQL_URL;

    if (!graphqlUrl) {
      throw new Error("Thiếu biến môi trường GRAPHQL_URL");
    }

    const response = await fetch(graphqlUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: EMPLOYEES_QUERY,
      }),
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || result.errors) {
      return NextResponse.json(
        {
          message: "Không thể lấy danh sách nhân viên",
          errors: result.errors ?? [],
        },
        { status: 502 },
      );
    }

    return NextResponse.json(result.data.allEmployees.nodes);
  } catch (error) {
    console.error("Get employees error:", error);

    return NextResponse.json(
      { message: "Lỗi kết nối đến GraphQL Server" },
      { status: 500 },
    );
  }
}
