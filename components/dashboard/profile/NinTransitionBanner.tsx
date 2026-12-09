"use client";

import React from "react";
import { Clock, Lock, ShieldAlert } from "lucide-react";

interface NinTransitionBannerProps {
  isInGracePeriod: boolean;
  isHardBlocked: boolean;
  transitionMessage?: string | null;
  onOpenUpgrade: (mandatory: boolean) => void;
}

export function NinTransitionBanner({
  isInGracePeriod,
  isHardBlocked,
  transitionMessage,
  onOpenUpgrade,
}: NinTransitionBannerProps) {
  if (!isInGracePeriod && !isHardBlocked) return null;

  if (isHardBlocked) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-red-50 border border-red-200 shadow-sm">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 rounded-xl bg-red-100 text-red-700 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-sm font-bold text-red-900">
              Adult NIN Required (Age 18+)
            </h4>
            <p className="text-xs text-red-700 leading-relaxed">
              {transitionMessage ||
                "Adult profile updates and submissions are locked until your personal 11-digit National Identification Number (NIN) is linked."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenUpgrade(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          Unlock with NIN
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm">
      <div className="flex items-start gap-3 flex-1">
        <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
          <Clock className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <h4 className="text-sm font-bold text-amber-950">
            16–17 Transition Grace Period
          </h4>
          <p className="text-xs text-amber-800 leading-relaxed">
            {transitionMessage ||
              "Your services remain active. Submit your personal 11-digit Adult NIN before turning 18 to keep uninterrupted access."}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onOpenUpgrade(false)}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
      >
        Upgrade NIN
      </button>
    </div>
  );
}
