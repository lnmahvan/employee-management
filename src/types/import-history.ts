export type ImportHistoryStatus = "Chờ xử lý" | "Hợp lệ" | "Không hợp lệ";

export interface ImportHistory {
  id: string;
  fileName: string;
  
  status: ImportHistoryStatus;
  createdAt: string;
}
