"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";

export interface ProfileSubTabItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

interface ProfileSubTabBarProps<T extends string> {
  tabs: ReadonlyArray<ProfileSubTabItem<T>>;
  activeTab: T;
  isCurrentTabDirty?: boolean;
  onSelectTab: (tab: T) => void;
  ariaLabel?: string;
}

export function ProfileSubTabBar<T extends string>({
  tabs,
  activeTab,
  isCurrentTabDirty = false,
  onSelectTab,
  ariaLabel = "Citizen Profile Sections",
}: ProfileSubTabBarProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none bg-white border border-stone-200/80 rounded-2xl p-1.5 shadow-sm"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onSelectTab(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
              isActive
                ? "bg-green-700 text-white shadow-sm shadow-green-700/20"
                : "text-stone-600 hover:bg-stone-100/80 hover:text-stone-900"
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-stone-400"}`}
            />
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {tab.badge}
              </span>
            )}
            {isActive && isCurrentTabDirty && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-amber-300"
                title="Unsaved changes"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
