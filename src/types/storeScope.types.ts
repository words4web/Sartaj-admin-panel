export enum EStoreScope {
  MAIN = "main",
  RTC = "rtc",
}

export const DEFAULT_STORE_SCOPE = EStoreScope.MAIN;

export const STORE_SCOPE_OPTIONS = [
  { value: EStoreScope.MAIN, label: "Main Store" },
  { value: EStoreScope.RTC, label: "RTC Store" },
] as const;
