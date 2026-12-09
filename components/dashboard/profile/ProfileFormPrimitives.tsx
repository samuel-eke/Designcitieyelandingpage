"use client";

import React from "react";
import { CheckCircle2, Loader2, Minus, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export const PROFILE_INPUT_CLASS =
  "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition-all placeholder:text-stone-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15 disabled:bg-stone-50 disabled:text-stone-500";

export const PROFILE_SELECT_CLASS =
  "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition-all focus:border-green-700 focus:ring-2 focus:ring-green-700/15 cursor-pointer disabled:bg-stone-50 disabled:text-stone-500";

interface TrackSectionHeaderProps {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
}

export function TrackSectionHeader({
  icon: Icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  badge,
}: TrackSectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
      <div className="flex items-start gap-3">
        <div className={`p-2.5 rounded-xl shrink-0 ${iconBg} ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold font-serif text-stone-900 leading-tight">
            {title}
          </h3>
          <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{subtitle}</p>
        </div>
      </div>
      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  );
}

interface ProfileSaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  saveLabel: string;
  savingLabel?: string;
  onReset?: () => void;
  disabled?: boolean;
}

export function ProfileSaveBar({
  isDirty,
  isSaving,
  saveLabel,
  savingLabel = "Saving...",
  onReset,
  disabled = false,
}: ProfileSaveBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100">
      <div className="text-xs">
        {isDirty ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            You have unsaved changes
          </span>
        ) : (
          <span className="text-stone-400">All changes synced</span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        {onReset && isDirty && (
          <button
            type="button"
            onClick={onReset}
            disabled={isSaving}
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Reset
          </button>
        )}
        <button
          type="submit"
          disabled={isSaving || disabled}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm shadow-green-700/20 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          <span>{isSaving ? savingLabel : saveLabel}</span>
        </button>
      </div>
    </div>
  );
}

interface NumberStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  label?: string;
}

export function NumberStepper({
  value,
  min = 0,
  max = 50,
  onChange,
  label,
}: NumberStepperProps) {
  return (
    <div className="inline-flex items-center gap-2 bg-white border border-stone-200 rounded-xl p-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={label ? `Decrease ${label}` : "Decrease"}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-100 disabled:opacity-35 cursor-pointer transition-colors"
      >
        <Minus className="w-4 h-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-bold text-stone-900 font-mono">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={label ? `Increase ${label}` : "Increase"}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-green-700 hover:bg-green-50 disabled:opacity-35 cursor-pointer transition-colors"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ProfileTabSkeleton() {
  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-sm space-y-5 animate-pulse">
      <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
        <div className="w-10 h-10 rounded-xl bg-stone-100" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-48 bg-stone-100 rounded" />
          <div className="h-3 w-72 bg-stone-100 rounded" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-11 bg-stone-100 rounded-xl" />
        <div className="h-11 bg-stone-100 rounded-xl" />
        <div className="h-11 bg-stone-100 rounded-xl" />
        <div className="h-11 bg-stone-100 rounded-xl" />
      </div>
    </div>
  );
}

export function ProfileInfoCell({
  label,
  value,
  mono = false,
  className = "",
}: {
  label: string;
  value?: string | null;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={`p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/60 ${className}`}>
      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
        {label}
      </span>
      <span className={`font-semibold text-stone-800 break-words ${mono ? "font-mono" : ""}`}>
        {value && value.trim() ? value : "—"}
      </span>
    </div>
  );
}

export function ProfileSummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <dt className="text-stone-500 font-medium">{label}</dt>
      <dd className="text-stone-900 font-semibold text-right">{value}</dd>
    </div>
  );
}

export function ProfileToggleRow({
  title,
  description,
  checked,
  onCheckedChange,
  accentClassName = "data-[state=checked]:bg-green-700",
  containerClassName = "bg-stone-50/80 border-stone-200/70",
}: {
  title: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  accentClassName?: string;
  containerClassName?: string;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${containerClassName}`}
    >
      <div>
        <p className="text-sm font-semibold text-stone-900">{title}</p>
        {description && (
          <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{description}</p>
        )}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={accentClassName}
      />
    </div>
  );
}

export function ProfileEmptyState({
  icon: Icon,
  title,
  description,
  action,
  iconBg = "bg-stone-100",
  iconColor = "text-stone-500",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  iconBg?: string;
  iconColor?: string;
}) {
  return (
    <div className="flex flex-col items-center text-center gap-2.5 p-6 rounded-2xl border border-dashed border-stone-200 bg-stone-50/50">
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${iconBg} ${iconColor}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-1 max-w-sm">
        <p className="text-sm font-bold text-stone-900">{title}</p>
        <p className="text-xs text-stone-500 leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
