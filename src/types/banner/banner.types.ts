import { ITranslationMap } from "../api.types";

export enum EBannerPlatform {
  WEB = "web",
  MOBILE = "mobile",
  BOTH = "both",
}

export enum EBannerStoreScope {
  MAIN = "main",
  RTC = "rtc",
  ALL = "all",
}

export const BANNER_STORE_SCOPE_OPTIONS = [
  { value: EBannerStoreScope.MAIN, label: "Main Store (sartajfoods.jp)" },
  { value: EBannerStoreScope.RTC, label: "Ready to Cook Store (rtc.sartajfoods.jp)" },
  { value: EBannerStoreScope.ALL, label: "All Stores" },
] as const;

export const BANNER_PLATFORM_OPTIONS = [
  { value: EBannerPlatform.BOTH, label: "Both Website & Mobile App" },
  { value: EBannerPlatform.WEB, label: "Website only" },
  { value: EBannerPlatform.MOBILE, label: "Mobile App only" },
] as const;

export interface IBanner {
  _id: string;
  title: ITranslationMap;
  image: string;
  link?: string;
  targetPlatform: EBannerPlatform | "web" | "mobile" | "both";
  storeScope?: EBannerStoreScope | "main" | "rtc" | "all";
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBannerPayload {
  title: ITranslationMap;
  image: File | null;
  link?: string;
  targetPlatform?: EBannerPlatform | "web" | "mobile" | "both";
  storeScope?: EBannerStoreScope | "main" | "rtc" | "all";
  isActive?: boolean;
}

export interface UpdateBannerPayload extends Partial<CreateBannerPayload> {
  existingImage?: string;
}

export interface BannerListResponse {
  banners: IBanner[];
  total: number;
  page: number;
  limit: number;
}

export interface BannerFilters {
  search?: string;
  page?: number;
  limit?: number;
}

export type BannerFormValues = {
  title: ITranslationMap;
  link?: string;
  targetPlatform: EBannerPlatform | "web" | "mobile" | "both";
  storeScope: EBannerStoreScope | "main" | "rtc" | "all";
  image?: File | null;
  existingImage?: string | null;
  isActive: boolean;
};

export type BannerFormProps = {
  initialValues: BannerFormValues;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit: (values: BannerFormValues) => void | Promise<void>;
};
