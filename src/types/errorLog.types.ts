import {
  ErrorLogLevel,
  ErrorLogSource,
  ErrorLogType,
} from "@/constants/errorLog.constants";

export interface ErrorLogRequestInfo {
  method?: string;
  url?: string;
  ip?: string;
  userId?: string;
  userRole?: string;
  query?: Record<string, unknown>;
  params?: Record<string, unknown>;
  body?: Record<string, unknown>;
}

export interface ErrorLogItem {
  _id: string;
  type: ErrorLogType;
  level: ErrorLogLevel;
  source: ErrorLogSource;
  message: string;
  name?: string;
  stack?: string;
  statusCode?: number;
  isOperational?: boolean;
  request?: ErrorLogRequestInfo;
  context?: Record<string, unknown>;
  resolved: boolean;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ErrorLogPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ErrorLogListResponse {
  success: boolean;
  data: {
    logs: ErrorLogItem[];
    pagination: ErrorLogPagination;
  };
}
