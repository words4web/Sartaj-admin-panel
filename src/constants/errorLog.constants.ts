export const ERROR_LOG_TYPES = [
  "payments",
  "orders",
  "products",
  "mail",
  "sms",
  "notifications",
  "auth",
  "wallet",
  "loyalty",
  "storage",
  "cache",
  "database",
  "worker",
  "system",
] as const;

export type ErrorLogType = (typeof ERROR_LOG_TYPES)[number];

export const ERROR_LOG_LEVELS = ["low", "medium", "high", "critical"] as const;

export type ErrorLogLevel = (typeof ERROR_LOG_LEVELS)[number];

export const ERROR_LOG_SOURCES = [
  "http",
  "worker",
  "service",
  "process",
  "logger",
] as const;

export type ErrorLogSource = (typeof ERROR_LOG_SOURCES)[number];
