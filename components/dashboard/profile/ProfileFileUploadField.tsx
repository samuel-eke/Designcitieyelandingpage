"use client";

import React, { useRef, useState } from "react";
import { CloudUpload, FileText, X } from "lucide-react";

type UploadAccent = "sky" | "green" | "emerald";

const ACCENT_STYLES: Record<
  UploadAccent,
  {
    dropzone: string;
    icon: string;
    cta: string;
    preview: string;
    previewIcon: string;
  }
> = {
  sky: {
    dropzone: "border-sky-300 bg-sky-50/40 hover:bg-sky-50",
    icon: "text-sky-700",
    cta: "text-sky-900",
    preview: "bg-sky-50 border-sky-200",
    previewIcon: "text-sky-700",
  },
  green: {
    dropzone: "border-green-300 bg-green-50/40 hover:bg-green-50",
    icon: "text-green-700",
    cta: "text-green-900",
    preview: "bg-green-50 border-green-200",
    previewIcon: "text-green-700",
  },
  emerald: {
    dropzone: "border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50",
    icon: "text-emerald-700",
    cta: "text-emerald-900",
    preview: "bg-emerald-50 border-emerald-200",
    previewIcon: "text-emerald-700",
  },
};

interface ProfileFileUploadFieldProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  accept: string;
  allowedExtensions: string[];
  maxSizeMb?: number;
  label?: string;
  ctaText: string;
  helperText?: string;
  accent?: UploadAccent;
  error?: string | null;
  onError?: (msg: string | null) => void;
  required?: boolean;
}

export function ProfileFileUploadField({
  file,
  onFileChange,
  accept,
  allowedExtensions,
  maxSizeMb = 10,
  label,
  ctaText,
  helperText,
  accent = "sky",
  error,
  onError,
  required = false,
}: ProfileFileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalError, setInternalError] = useState<string | null>(null);
  const styles = ACCENT_STYLES[accent];

  const reportError = (msg: string | null) => {
    setInternalError(msg);
    onError?.(msg);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const lowerName = selected.name.toLowerCase();
    const isAllowed = allowedExtensions.some((ext) =>
      lowerName.endsWith(ext.toLowerCase())
    );
    if (!isAllowed) {
      reportError(
        `Unsupported file format. Allowed: ${allowedExtensions.join(", ").toUpperCase()}.`
      );
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (selected.size > maxSizeMb * 1024 * 1024) {
      reportError(`File exceeds the ${maxSizeMb} MB maximum size limit.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    reportError(null);
    onFileChange(selected);
  };

  const handleClear = () => {
    reportError(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const displayedError = error ?? internalError;

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-bold text-stone-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />

      {file ? (
        <div
          className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${styles.preview}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className={`w-5 h-5 shrink-0 ${styles.previewIcon}`} />
            <div className="min-w-0">
              <p className="text-xs font-bold text-stone-900 truncate">{file.name}</p>
              <p className="text-[11px] text-stone-500">
                {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg text-stone-500 hover:bg-white hover:text-red-600 cursor-pointer"
            aria-label="Remove selected file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`w-full p-5 rounded-xl border-2 border-dashed transition-colors flex flex-col items-center gap-1.5 text-center cursor-pointer ${styles.dropzone}`}
        >
          <CloudUpload className={`w-6 h-6 ${styles.icon}`} />
          <span className={`text-xs font-bold ${styles.cta}`}>{ctaText}</span>
          <span className="text-[11px] text-stone-500">
            {helperText ?? `Maximum file size: ${maxSizeMb} MB`}
          </span>
        </button>
      )}

      {displayedError && (
        <p className="text-xs text-red-600 font-medium">{displayedError}</p>
      )}
    </div>
  );
}
