"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable, Column } from "@/components/common/DataTable";
import { FilterBar, FilterConfig } from "@/components/common/FilterBar";
import { Pagination } from "@/components/common/Pagination";
import {
  ERROR_LOG_LEVELS,
  ERROR_LOG_TYPES,
  ErrorLogLevel,
  ErrorLogType,
} from "@/constants/errorLog.constants";
import { ErrorLogService } from "@/services/errorLog.service";
import { ErrorLogItem } from "@/types/errorLog.types";

const LEVEL_BADGE_CLASS: Record<ErrorLogLevel, string> = {
  low: "bg-gray-100 text-gray-700",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

export default function BackendErrorsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState<number>(1);
  const [levelFilter, setLevelFilter] = useState<ErrorLogLevel | "">("");
  const [typeFilter, setTypeFilter] = useState<ErrorLogType | "">("");
  const [selectedLog, setSelectedLog] = useState<ErrorLogItem | null>(null);

  const queryKey = ["backend-errors", page, levelFilter, typeFilter] as const;

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey,
    queryFn: () =>
      ErrorLogService.getErrorLogs({
        page,
        limit: 10,
        level: levelFilter,
        type: typeFilter,
      }),
  });

  const toggleResolveMutation = useMutation({
    mutationFn: (id: string) => ErrorLogService.toggleResolve(id),
    onSuccess: (res, id) => {
      queryClient.invalidateQueries({ queryKey: ["backend-errors"] });
      if (selectedLog?._id === id) {
        setSelectedLog(res);
      }
    },
  });

  const logs = data?.logs ?? [];
  const pagination = data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };

  const filters: FilterConfig[] = [
    {
      key: "level",
      label: "Level",
      value: levelFilter || "all",
      placeholder: "All Levels",
      onChange: (value) => {
        setLevelFilter(value === "all" ? "" : (value as ErrorLogLevel));
        setPage(1);
      },
      options: [
        { label: "All Levels", value: "all" },
        ...ERROR_LOG_LEVELS.map((lvl) => ({
          label: lvl.toUpperCase(),
          value: lvl,
        })),
      ],
    },
    {
      key: "type",
      label: "Type",
      value: typeFilter || "all",
      placeholder: "All Types",
      onChange: (value) => {
        setTypeFilter(value === "all" ? "" : (value as ErrorLogType));
        setPage(1);
      },
      options: [
        { label: "All Types", value: "all" },
        ...ERROR_LOG_TYPES.map((t) => ({
          label: t,
          value: t,
        })),
      ],
    },
  ];

  const handleResetFilters = () => {
    setLevelFilter("");
    setTypeFilter("");
    setPage(1);
  };

  const columns: Column<ErrorLogItem>[] = [
    {
      key: "createdAt",
      label: "Time",
      render: (value: string) => (
        <span className="whitespace-nowrap text-gray-500">
          {new Date(value).toLocaleString()}
        </span>
      ),
    },
    {
      key: "level",
      label: "Level",
      render: (value: ErrorLogLevel) => (
        <span
          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${
            LEVEL_BADGE_CLASS[value] || "bg-gray-100 text-gray-700"
          }`}>
          {value}
        </span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (value: string) => (
        <span className="font-medium text-gray-800">{value}</span>
      ),
    },
    {
      key: "source",
      label: "Source",
      render: (value: string) => <span className="text-gray-600">{value}</span>,
    },
    {
      key: "message",
      label: "Message",
      render: (value: string) => (
        <span className="block max-w-md truncate text-gray-900" title={value}>
          {value}
        </span>
      ),
    },
    {
      key: "resolved",
      label: "Status",
      render: (value: boolean) => (
        <span
          className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
            value ? "bg-green-100 text-green-800" : "bg-red-50 text-red-700"
          }`}>
          {value ? "Resolved" : "Open"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_: unknown, row: ErrorLogItem) => (
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedLog(row);
            }}
            className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700">
            Show Details
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleResolveMutation.mutate(row._id);
            }}
            disabled={toggleResolveMutation.isPending}
            className="px-3 py-1 text-xs font-medium border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50">
            {row.resolved ? "Reopen" : "Resolve"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Backend Errors</h1>
          <p className="text-sm text-gray-500">
            Total recorded: {pagination?.total}
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:opacity-50">
          {isFetching ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <FilterBar filters={filters} onReset={handleResetFilters} />

      <DataTable
        columns={columns}
        data={logs}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
      />

      <Pagination
        currentPage={pagination?.page}
        totalPages={pagination?.totalPages}
        onPageChange={setPage}
        isLoading={isFetching}
      />

      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Error Details
                </h2>
                <p className="text-xs text-gray-500">
                  {selectedLog?.type} • {selectedLog?.level.toUpperCase()} •{" "}
                  {selectedLog?.source} •{" "}
                  {new Date(selectedLog?.createdAt)?.toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-gray-500 hover:text-gray-800 text-sm font-medium">
                Close
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              <div>
                <h3 className="font-semibold text-gray-700 mb-1">Message</h3>
                <p className="p-3 bg-gray-50 rounded border border-gray-200 text-gray-900 break-words">
                  {selectedLog?.message}
                </p>
              </div>

              {selectedLog?.stack && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-1">
                    Stack Trace
                  </h3>
                  <pre className="p-3 bg-gray-900 text-gray-100 rounded text-xs overflow-x-auto whitespace-pre-wrap">
                    {selectedLog?.stack}
                  </pre>
                </div>
              )}

              {selectedLog?.request && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-1">Request</h3>
                  <pre className="p-3 bg-gray-50 rounded border border-gray-200 text-xs overflow-x-auto">
                    {JSON.stringify(selectedLog?.request, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog?.context && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-1">Context</h3>
                  <pre className="p-3 bg-gray-50 rounded border border-gray-200 text-xs overflow-x-auto">
                    {JSON.stringify(selectedLog?.context, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
