"use client";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import StatCard from "@/components/dashboard/StatCard";
import EmployeeTable from "@/components/employees/EmployeeTable";
import { employees } from "@/data/employees";
import type { Employee } from "@/types/employee";
import { useState } from "react";
import { Users, UserCheck, Coffee, UserMinus } from "lucide-react";

const getEmployeeStats = (employeeList: Employee[]) => {
  return {
    total: employeeList.length,
    working: employeeList.filter(
      (employee) => employee.status === "Đang làm việc",
    ).length,
    onLeave: employeeList.filter((employee) => employee.status === "Tạm nghỉ")
      .length,
    resigned: employeeList.filter((employee) => employee.status === "Đã nghỉ")
      .length,
  };
};

export default function Home() {
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees);

  const statsData = getEmployeeStats(employeeList);
  const stats = [
    {
      title: "Tổng nhân viên",
      value: statsData.total,
      description: "Tổng số nhân viên trong hệ thống",
      icon: <Users size={24} />,
    },
    {
      title: "Đang làm việc",
      value: statsData.working,
      description: "Nhân viên đang làm việc",
      icon: <UserCheck size={24} />,
    },
    {
      title: "Tạm nghỉ",
      value: statsData.onLeave,
      description: "Nhân viên đang tạm nghỉ",
      icon: <Coffee size={24} />,
    },
    {
      title: "Đã nghỉ",
      value: statsData.resigned,
      description: "Nhân viên đã nghỉ việc",
      icon: <UserMinus size={24} />,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <main className="min-w-0 flex-1 p-6">
        <Header />

        <div className="mt-6">
          <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
          <p className="mt-1 mb-6 text-gray-500">
            Tổng quan tình hình nhân sự doanh nghiệp.
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item, index) => (
              <StatCard
                key={index}
                title={item.title}
                value={item.value}
                description={item.description}
                icon={item.icon}
              />
            ))}
          </div>

          <div className="mt-6 w-full min-w-0">
            <EmployeeTable
              employeeList={employeeList}
              setEmployeeList={setEmployeeList}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
