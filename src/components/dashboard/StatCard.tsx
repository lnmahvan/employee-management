import type { ReactNode } from "react";

type StatCardProps = {
  title: string;
  value: number;
  description: string;
  icon: ReactNode;
};

export default function StatCard({
  title,
  value,
  description,
  icon
}: StatCardProps) {

  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200">

      {/* Tiêu đề và icon */}
      <div className="flex items-center justify-between">

        <p className="text-sm text-gray-500">
          {title}
        </p>

        <div className="text-indigo-600">
          {icon}
        </div>

      </div>

      {/* Giá trị */}
      <h2 className="text-3xl font-bold mt-3">
        {value}
      </h2>

      {/* Mô tả */}
      <p className="text-sm text-gray-400 mt-1">
        {description}
      </p>

    </div>
  );
}