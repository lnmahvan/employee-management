
"use client";

import { useEffect, useState } from "react";
import type { Department } from "@/types/department";

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchDepartments() {
      try {
        const response = await fetch("/api/departments", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Không thể tải danh sách phòng ban");
        }

        const data: Department[] = await response.json();

        if (isMounted) {
          setDepartments(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Lỗi tải phòng ban",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchDepartments();

    return () => {
      isMounted = false;
    };
  }, []);

  return { departments, loading, error };
}
