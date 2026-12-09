"use client";

import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface UnsavedChangesDialogProps {
  open: boolean;
  currentTabLabel: string;
  onStay: () => void;
  onDiscard: () => void;
}

export function UnsavedChangesDialog({
  open,
  currentTabLabel,
  onStay,
  onDiscard,
}: UnsavedChangesDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onStay()}>
      <AlertDialogContent className="bg-white rounded-2xl border border-stone-200">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif text-stone-900">
            Discard unsaved changes?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-stone-600 leading-relaxed">
            You have unsaved edits in the <strong>{currentTabLabel}</strong> tab. If you switch
            tabs now, those changes will be lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={onStay}
            className="rounded-xl border-stone-200 text-xs font-semibold cursor-pointer"
          >
            Stay &amp; Keep Editing
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onDiscard}
            className="rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
          >
            Discard Changes
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
