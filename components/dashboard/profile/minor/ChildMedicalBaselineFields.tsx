"use client";

import React from "react";
import { Check } from "lucide-react";
import {
  BLOOD_GENOTYPES,
  BLOOD_GROUPS,
  BREASTFEEDING_OPTIONS,
  STANDARD_NPI_VACCINES,
  type BreastfeedingOption,
  type ChildMedicalBaselineDto,
} from "@/lib/types/profile";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
  ProfileToggleRow,
} from "../ProfileFormPrimitives";

export interface ChildMedicalBaselineFormValues {
  breastfeedingStatus: BreastfeedingOption;
  hasImmunization: boolean;
  administeredVaccines: string[];
  hasHmo: boolean;
  hmoProvider: string;
  bloodGenotype: string;
  bloodGroup: string;
  hasCongenitalCondition: boolean;
  congenitalConditionDetails: string;
}

export function baselineDtoToFormValues(
  dto?: ChildMedicalBaselineDto | null
): ChildMedicalBaselineFormValues {
  return {
    breastfeedingStatus: dto?.isBreastfeeding ? "YES" : "NO",
    hasImmunization: Boolean(dto?.hasImmunization),
    administeredVaccines: Array.isArray(dto?.administeredVaccines)
      ? dto.administeredVaccines
      : [],
    hasHmo: Boolean(dto?.hasHmo),
    hmoProvider: dto?.hmoProvider ?? "",
    bloodGenotype: dto?.bloodGenotype || "AA",
    bloodGroup: dto?.bloodGroup || "O+",
    hasCongenitalCondition: Boolean(dto?.hasCongenitalCondition),
    congenitalConditionDetails: dto?.congenitalConditionDetails ?? "",
  };
}

export function formValuesToBaselinePayload(
  values: ChildMedicalBaselineFormValues,
  childAge: number,
  citizenCode?: string | null
): ChildMedicalBaselineDto {
  return {
    ...(citizenCode ? { citizenCode } : {}),
    ...(childAge <= 2
      ? { isBreastfeeding: values.breastfeedingStatus !== "NO" }
      : {}),
    hasImmunization: values.hasImmunization,
    administeredVaccines: values.hasImmunization ? values.administeredVaccines : [],
    hasHmo: values.hasHmo,
    hmoProvider: values.hasHmo && values.hmoProvider.trim() ? values.hmoProvider.trim() : null,
    bloodGenotype: values.bloodGenotype || null,
    bloodGroup: values.bloodGroup || null,
    hasCongenitalCondition: values.hasCongenitalCondition,
    congenitalConditionDetails:
      values.hasCongenitalCondition && values.congenitalConditionDetails.trim()
        ? values.congenitalConditionDetails.trim()
        : null,
    parentConsentGiven: true,
    consentTimestamp: new Date().toISOString(),
    isSkipped: false,
  };
}

interface ChildMedicalBaselineFieldsProps {
  values: ChildMedicalBaselineFormValues;
  childAge: number;
  vaccineError?: string | null;
  onChange: (next: ChildMedicalBaselineFormValues) => void;
}

export function ChildMedicalBaselineFields({
  values,
  childAge,
  vaccineError,
  onChange,
}: ChildMedicalBaselineFieldsProps) {
  const toggleVaccine = (vaccine: string) => {
    const exists = values.administeredVaccines.includes(vaccine);
    const nextVaccines = exists
      ? values.administeredVaccines.filter((v) => v !== vaccine)
      : [...values.administeredVaccines, vaccine];
    onChange({ ...values, administeredVaccines: nextVaccines });
  };

  return (
    <div className="space-y-4">
      {/* Infant Breastfeeding status (only when childAge <= 2) */}
      {childAge <= 2 && (
        <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/70 space-y-2.5">
          <label className="block text-xs font-bold text-stone-800">
            Is baby currently breastfeeding? <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {BREASTFEEDING_OPTIONS.map((opt) => {
              const selected = values.breastfeedingStatus === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onChange({ ...values, breastfeedingStatus: opt.value })
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selected
                      ? "bg-green-700 text-white border-green-700"
                      : "bg-white text-stone-700 border-stone-200 hover:border-green-400"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Immunization Toggle & NPI Multi-Select */}
      <div className="space-y-2.5">
        <ProfileToggleRow
          title="Has your child been immunized?"
          description="Carried out routine National Programme on Immunization (NPI) vaccinations."
          checked={values.hasImmunization}
          onCheckedChange={(checked) =>
            onChange({
              ...values,
              hasImmunization: checked,
              administeredVaccines: checked ? values.administeredVaccines : [],
            })
          }
        />

        {values.hasImmunization && (
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-stone-800">
                Select administered vaccines <span className="text-red-500">*</span>
              </span>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...values,
                      administeredVaccines: [...STANDARD_NPI_VACCINES],
                    })
                  }
                  className="font-bold text-green-700 hover:text-green-800 cursor-pointer"
                >
                  Select All Standard NPI
                </button>
                <span className="text-stone-300">•</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...values, administeredVaccines: [] })}
                  className="font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {STANDARD_NPI_VACCINES.map((vac) => {
                const selected = values.administeredVaccines.includes(vac);
                return (
                  <button
                    key={vac}
                    type="button"
                    onClick={() => toggleVaccine(vac)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                      selected
                        ? "bg-green-700 text-white border-green-700 shadow-xs"
                        : "bg-white text-stone-700 border-stone-200 hover:border-green-400"
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                    <span>{vac}</span>
                  </button>
                );
              })}
            </div>

            {vaccineError && (
              <p className="text-xs text-red-600 font-medium">{vaccineError}</p>
            )}
          </div>
        )}
      </div>

      {/* Health Insurance / HMO */}
      <div className="space-y-2.5">
        <ProfileToggleRow
          title="Health Insurance / HMO Coverage"
          description="Indicate whether the minor is covered under a family or pediatric HMO plan."
          checked={values.hasHmo}
          onCheckedChange={(checked) =>
            onChange({
              ...values,
              hasHmo: checked,
              hmoProvider: checked ? values.hmoProvider : "",
            })
          }
        />

        {values.hasHmo && (
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              HMO Provider Name
            </label>
            <input
              type="text"
              value={values.hmoProvider}
              onChange={(e) => onChange({ ...values, hmoProvider: e.target.value })}
              placeholder="e.g. Reliance, Hygeia, AXA Mansard"
              className={PROFILE_INPUT_CLASS}
            />
          </div>
        )}
      </div>

      {/* Blood Genotype & Blood Group */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-stone-700">Blood Genotype</label>
          <select
            value={values.bloodGenotype}
            onChange={(e) => onChange({ ...values, bloodGenotype: e.target.value })}
            className={PROFILE_SELECT_CLASS}
          >
            {BLOOD_GENOTYPES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-stone-700">Blood Group</label>
          <select
            value={values.bloodGroup}
            onChange={(e) => onChange({ ...values, bloodGroup: e.target.value })}
            className={PROFILE_SELECT_CLASS}
          >
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Congenital Conditions */}
      <div className="space-y-2.5">
        <ProfileToggleRow
          title="Any health complications found at birth?"
          description="Record congenital or neonatal conditions for pediatric care readiness."
          checked={values.hasCongenitalCondition}
          onCheckedChange={(checked) =>
            onChange({
              ...values,
              hasCongenitalCondition: checked,
              congenitalConditionDetails: checked
                ? values.congenitalConditionDetails
                : "",
            })
          }
        />

        {values.hasCongenitalCondition && (
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Condition Details
            </label>
            <input
              type="text"
              value={values.congenitalConditionDetails}
              onChange={(e) =>
                onChange({ ...values, congenitalConditionDetails: e.target.value })
              }
              placeholder="e.g. Neonatal Jaundice, G6PD"
              className={PROFILE_INPUT_CLASS}
            />
          </div>
        )}
      </div>
    </div>
  );
}
