"use client";

import type { ReactNode } from "react";
import { EmployeeProvider } from "@/contexts/EmployeeContext";

export default function Providers({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <EmployeeProvider>
      {children}
    </EmployeeProvider>
  );
}