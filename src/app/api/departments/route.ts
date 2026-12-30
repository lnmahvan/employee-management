
import { NextResponse } from "next/server";

const DEPARTMENTS_QUERY = `
  query GetDepartments {
    allDepartments(orderBy: CODE_ASC) {
      nodes {
        id
        code
        name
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
        query: DEPARTMENTS_QUERY,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    const result = await response.json();

    if (!response.ok || result.errors) {
      console.error("GraphQL departments error:", result.errors);

      return NextResponse.json(
        { message: "Không thể lấy danh sách phòng ban" },
        { status: 502 },
      );
    }

    return NextResponse.json(result.data.allDepartments.nodes);
  } catch (error) {
    console.error("Get departments error:", error);

    return NextResponse.json(
      { message: "Lỗi kết nối đến GraphQL Server" },
      { status: 500 },
    );
  }
}
