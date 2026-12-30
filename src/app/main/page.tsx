"use client";

import { useMemo } from "react";
import { useEmployees } from "@/contexts/EmployeeContext";

export default function DashboardPage() {
  const { employeeList, loading, error } = useEmployees();

  const statistics = useMemo(() => {
    const working = employeeList.filter(
      (employee) => employee.status === "Đang làm việc"
    ).length;

    const resigned = employeeList.filter(
      (employee) => employee.status === "Đã nghỉ việc"
    ).length;

    const departmentCounts = employeeList.reduce(
      (result, employee) => {
        const department = employee.department || "Chưa phân phòng ban";
        result[department] = (result[department] || 0) + 1;
        return result;
      },
      {} as Record<string, number>
    );

    return {
      total: employeeList.length,
      working,
      resigned,
      departments: Object.entries(departmentCounts).sort(
        (a, b) => b[1] - a[1]
      ),
    };
  }, [employeeList]);

  if (loading) {
    return <p className="rounded-lg bg-white p-6 text-gray-500">
      Đang tải dữ liệu Dashboard...
    </p>;
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
        Không thể tải dữ liệu: {error}
      </div>
    );
  }

  const cards = [
    {
      title: "Tổng nhân viên",
      value: statistics.total,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "Đang làm việc",
      value: statistics.working,
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Đã nghỉ việc",
      value: statistics.resigned,
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Phòng ban",
      value: statistics.departments.length,
      color: "bg-orange-50 text-orange-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          Tổng quan nhân sự
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Thống kê nhân viên theo dữ liệu hiện tại của hệ thống.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{card.title}</p>
            <p className={`mt-3 inline-flex rounded-lg px-3 py-2 text-2xl font-bold ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-lg font-bold text-gray-800">
          Nhân viên theo phòng ban
        </h3>

        {statistics.departments.length === 0 ? (
          <p className="text-sm text-gray-500">
            Chưa có dữ liệu phòng ban.
          </p>
        ) : (
          <div className="space-y-5">
            {statistics.departments.map(([department, count]) => {
              const percentage =
                statistics.total === 0
                  ? 0
                  : (count / statistics.total) * 100;

              return (
                <div key={department}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-gray-700">
                      {department}
                    </span>
                    <span className="text-gray-500">
                      {count} nhân viên ({percentage.toFixed(1)}%)
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}