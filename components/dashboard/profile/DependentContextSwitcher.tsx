"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CitizenDependentDto } from "@/lib/types/profile";
import { formatStatusLabel } from "@/lib/services/citizenProfileService";
import { getInitials } from "@/lib/utils/profileUtils";

interface DependentContextSwitcherProps {
  parentCitizenCode: string;
  dependents: CitizenDependentDto[];
  activeDependent: CitizenDependentDto | null;
  onSelectDependent: (dependent: CitizenDependentDto | null) => void;
}

export function DependentContextSwitcher({
  parentCitizenCode,
  dependents,
  activeDependent,
  onSelectDependent,
}: DependentContextSwitcherProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
            activeDependent
              ? "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
              : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50"
          }`}
        >
          <Users className="w-3.5 h-3.5 text-green-700" />
          <span className="max-w-36 truncate">
            {activeDependent ? activeDependent.fullName : "Switch Dependent"}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 rounded-2xl bg-white border border-stone-200 p-2 shadow-lg"
      >
        <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2 py-1">
          Account Context
        </DropdownMenuLabel>

        <DropdownMenuItem
          onClick={() => onSelectDependent(null)}
          className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer ${
            activeDependent === null ? "bg-green-50 text-green-900" : ""
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-green-700 text-white flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-stone-900 truncate">
              My Adult Account (Parent Primary)
            </p>
            <p className="text-[10px] font-mono text-stone-500 truncate">
              {parentCitizenCode}
            </p>
          </div>
          {activeDependent === null && (
            <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
          )}
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1.5 bg-stone-100" />

        <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2 py-1">
          Linked Minor Dependents ({dependents.length})
        </DropdownMenuLabel>

        <div className="space-y-1 max-h-60 overflow-y-auto">
          {dependents.map((dep) => {
            const isSelected = activeDependent?.citizenCode === dep.citizenCode;
            const isMale = dep.gender?.toLowerCase() === "male";
            return (
              <DropdownMenuItem
                key={dep.citizenCode}
                onClick={() => onSelectDependent(dep)}
                className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer ${
                  isSelected ? "bg-green-50 text-green-900" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center text-[11px] font-bold shrink-0 ${
                    isMale ? "bg-sky-600" : "bg-amber-600"
                  }`}
                >
                  {getInitials(dep.fullName, "MN")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-stone-900 truncate">
                    {dep.fullName}
                  </p>
                  <p className="text-[10px] text-stone-500 truncate">
                    Age {dep.age} • {formatStatusLabel(dep.gender)} •{" "}
                    {dep.currentClass
                      ? dep.currentClass.replace(/_/g, " ")
                      : "Basic School"}
                  </p>
                </div>
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                )}
              </DropdownMenuItem>
            );
          })}
        </div>

        <DropdownMenuSeparator className="my-1.5 bg-stone-100" />

        <DropdownMenuItem asChild className="rounded-xl p-0">
          <Link
            href="/auth?mode=signup"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 text-xs font-bold text-green-700 hover:bg-green-50 rounded-xl cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register New Minor Dependent</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
