import axiosInstance from "@/lib/api/axios";
import { ErrorLogLevel, ErrorLogType } from "@/constants/errorLog.constants";
import { ErrorLogItem, ErrorLogPagination } from "@/types/errorLog.types";

export interface FetchErrorLogsParams {
  page?: number;
  limit?: number;
  type?: ErrorLogType | "";
  level?: ErrorLogLevel | "";
}

export interface ErrorLogListData {
  logs: ErrorLogItem[];
  pagination: ErrorLogPagination;
}

export const ErrorLogService = {
  getErrorLogs: async (
    params: FetchErrorLogsParams,
  ): Promise<ErrorLogListData> => {
    const query: Record<string, string | number> = {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
    };
    if (params.type) query.type = params.type;
    if (params.level) query.level = params.level;

    const data = await axiosInstance.get<ErrorLogListData, ErrorLogListData>(
      "/admin/error-logs",
      { params: query },
    );
    return (
      data ?? {
        logs: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
      }
    );
  },

  toggleResolve: async (id: string): Promise<ErrorLogItem> => {
    return axiosInstance.patch<ErrorLogItem, ErrorLogItem>(
      `/admin/error-logs/${id}/resolve`,
    );
  },
};
