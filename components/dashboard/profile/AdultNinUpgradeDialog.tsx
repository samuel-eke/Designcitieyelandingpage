"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Fingerprint, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpgradeAdultNinMutation } from "@/lib/hooks/useCitizenProfile";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";

interface AdultNinUpgradeDialogProps {
  open: boolean;
  mandatory: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdultNinUpgradeDialog({
  open,
  mandatory,
  onOpenChange,
}: AdultNinUpgradeDialogProps) {
  const [nin, setNin] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const upgradeMutation = useUpgradeAdultNinMutation();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && mandatory) return;
    if (!nextOpen) {
      setValidationError(null);
      setNin("");
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nin.trim();
    if (!/^\d{11}$/.test(cleaned)) {
      setValidationError("Please enter a valid 11-digit National Identification Number (NIN).");
      return;
    }

    setValidationError(null);
    try {
      await upgradeMutation.mutateAsync(cleaned);
      toast.success("Adult NIN linked and account upgraded successfully!");
      setNin("");
      onOpenChange(false);
    } catch (err) {
      const msg = extractApiErrorMessage(
        err,
        "Failed to verify and upgrade Adult NIN. Please check the 11 digits and try again."
      );
      setValidationError(msg);
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md rounded-2xl bg-white border border-stone-200"
        onPointerDownOutside={(e) => {
          if (mandatory) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (mandatory) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-stone-900">
            {mandatory ? "Action Required: Link Adult NIN" : "Upgrade to Adult NIN"}
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-500">
            {mandatory
              ? "As an adult citizen (18+), your personal 11-digit NIN is required before saving profile updates."
              : "Link your 11-digit Adult NIN during your 2-year transition window to keep uninterrupted access."}
          </DialogDescription>
        </DialogHeader>

        <div
          className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs ${
            mandatory
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          {mandatory ? (
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          )}
          <p className="leading-relaxed font-medium">
            {mandatory
              ? "Economic, family, health, and tertiary profile updates require verified individual NIN compliance."
              : "Upgrading your account now unlocks full adult civic services ahead of turning 18."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="adult-nin-upgrade-input"
              className="block text-xs font-bold text-stone-700"
            >
              11-Digit National Identification Number (NIN) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Fingerprint className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="adult-nin-upgrade-input"
                type="text"
                inputMode="numeric"
                maxLength={11}
                value={nin}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
                  setNin(digits);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. 12345678901"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm font-mono tracking-wider text-stone-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
              />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-red-600 font-medium">{validationError ?? ""}</span>
              <span className="text-stone-400 font-mono">{nin.length}/11</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            {!mandatory && (
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                disabled={upgradeMutation.isPending}
                className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                Later
              </button>
            )}
            <button
              type="submit"
              disabled={upgradeMutation.isPending || nin.length !== 11}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {upgradeMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {upgradeMutation.isPending ? "Verifying NIN..." : "Verify & Upgrade NIN"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
