"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormInput } from "@/components/common/FormInput";
import { TranslationInput } from "@/components/common/TranslationInput";
import { CommonLoader } from "@/components/ui/common-loader";
import { CommonError } from "@/components/ui/common-error";
import {
  ECouponVisibility,
  CouponFormValues,
} from "@/types/coupon/coupon.types";
import { updateTranslationField } from "@/utils/translation.utils";

interface BasicInfoSectionProps {
  values: CouponFormValues;
  errors: any;
  setValues: (fn: (prev: CouponFormValues) => CouponFormValues) => void;
  superCategories: any[];
  isCategoriesLoading: boolean;
  isCategoriesError: boolean;
  refetchCategories: () => void;
}

export function BasicInfoSection({
  values,
  errors,
  setValues,
  superCategories,
  isCategoriesLoading,
  isCategoriesError,
  refetchCategories,
}: BasicInfoSectionProps) {
  const [emailInput, setEmailInput] = useState("");
  const isPrivate = values?.visibility === ECouponVisibility.PRIVATE;

  const addEmails = (raw: string) => {
    const parsed = raw
      .split(/[\s,]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (parsed.length === 0) return;
    setValues((prev) => ({
      ...prev,
      allowedEmails: [...new Set([...(prev.allowedEmails ?? []), ...parsed])],
    }));
  };

  const removeEmail = (email: string) => {
    setValues((prev) => ({
      ...prev,
      allowedEmails: (prev.allowedEmails ?? []).filter((e) => e !== email),
    }));
  };
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <TranslationInput
          title="Coupon Title"
          description="Provide the coupon title in all supported languages"
          fields={[{ key: "title", label: "Title", required: true }]}
          values={{ title: values?.title }}
          onChange={(field, lang, val) =>
            setValues((prev) =>
              updateTranslationField(prev, field as any, lang, val),
            )
          }
          errors={{ title: errors?.title }}
        />
      </div>

      <div className="p-4 rounded-xl border border-blue-100/50 space-y-4">
        <div className="space-y-2">
          <Label className="font-semibold">
            Target Super Category <span className="text-red-500">*</span>
          </Label>

          <div className="max-w-md [&>button]:h-[42px]!">
            {isCategoriesLoading ? (
              <div className=" flex items-center px-4 bg-white rounded-lg border border-gray-100">
                <CommonLoader fullScreen={false} />
              </div>
            ) : isCategoriesError ? (
              <div className="p-2 border border-red-200 rounded-lg bg-red-50 flex items-center justify-between">
                <span className="text-xs text-red-600">
                  Failed to load categories
                </span>
                <button
                  type="button"
                  onClick={() => refetchCategories()}
                  className="text-xs text-blue-600 hover:underline">
                  Retry
                </button>
              </div>
            ) : (
              <Select
                value={values?.superCategory}
                onValueChange={(val: string) =>
                  setValues((v) => ({ ...v, superCategory: val }))
                }>
                <SelectTrigger className="w-full rounded-lg border-gray-200 bg-white shadow-sm focus:ring-blue-500/20">
                  <SelectValue placeholder="Select super category" />
                </SelectTrigger>
                <SelectContent>
                  {superCategories?.map((sc: any) => (
                    <SelectItem key={sc?._id} value={sc?._id}>
                      {sc?.name || "Unnamed Category"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {errors?.superCategory && (
            <p className="text-red-500 text-xs mt-1">{errors?.superCategory}</p>
          )}
          <p className="text-[10px]">
            Assign this coupon to a specific platform segment
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormInput
          label="Coupon Code"
          required
          value={values?.code}
          onChange={(e) =>
            setValues((v) => ({
              ...v,
              code: e?.target?.value?.toUpperCase?.(),
            }))
          }
          placeholder="e.g. WELCOME20"
          error={errors?.code}
          className="py-0 shadow-sm h-[42px]!"
        />

        <div className="space-y-2 [&>button]:h-[42px]!">
          <Label className="text-sm font-medium text-gray-700">
            Visibility
          </Label>
          <Select
            value={values?.visibility}
            onValueChange={(val: ECouponVisibility) =>
              setValues((v) => ({
                ...v,
                visibility: val,
                ...(val === ECouponVisibility.PUBLIC
                  ? { isCustomerSpecific: false, allowedEmails: [] }
                  : {}),
              }))
            }>
            <SelectTrigger className="w-full rounded-lg border-gray-200 bg-white shadow-sm focus:ring-blue-500/20">
              <SelectValue placeholder="Select visibility" />
            </SelectTrigger>
            <SelectContent>
              {Object?.values?.(ECouponVisibility)?.map?.((v) => (
                <SelectItem key={v} value={v}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[10px]">
            Public coupons will be visible to coustomers mobile application.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/40 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-800">
              Customer Specific Coupon
            </Label>
            <p className="text-[11px] text-gray-500">
              {isPrivate
                ? "Restrict this coupon to specific customer email addresses."
                : "Only available when Visibility is set to Private."}
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(values?.isCustomerSpecific)}
            disabled={!isPrivate}
            onChange={(e) => {
              const checked = e.target.checked;
              setValues((v) => ({
                ...v,
                isCustomerSpecific: checked,
                ...(checked ? {} : { allowedEmails: [] }),
              }));
            }}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {errors?.isCustomerSpecific && (
          <p className="text-red-500 text-xs">{errors.isCustomerSpecific}</p>
        )}

        {isPrivate && values?.isCustomerSpecific && (
          <div className="space-y-3 pt-2 border-t border-gray-200">
            <Label className="text-xs font-semibold text-gray-700">
              Allowed Customer Emails <span className="text-red-500">*</span>
            </Label>
            <div className="flex gap-2">
              <input
                type="text"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addEmails(emailInput);
                    setEmailInput("");
                  }
                }}
                placeholder="Paste comma-separated emails and press Enter or Add"
                className="flex-1 h-9 text-xs border border-gray-200 rounded-lg px-3 bg-white shadow-none focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40"
              />
              <button
                type="button"
                onClick={() => {
                  addEmails(emailInput);
                  setEmailInput("");
                }}
                className="h-9 px-3 text-xs font-semibold rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors shrink-0">
                Add
              </button>
            </div>

            {(values?.allowedEmails?.length ?? 0) > 0 && (
              <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto p-2 border border-gray-100 rounded-lg bg-white shadow-inner">
                {values?.allowedEmails?.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1 text-[11px] font-medium bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-full">
                    {email}
                    <button
                      type="button"
                      onClick={() => removeEmail(email)}
                      className="ml-0.5 text-primary/60 hover:text-primary transition-colors leading-none"
                      aria-label={`Remove email ${email}`}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {errors?.allowedEmails && (
              <p className="text-red-500 text-xs">{errors.allowedEmails}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
