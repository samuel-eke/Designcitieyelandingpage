/**
 * CitiEye Adult Profile Track API Service
 *
 * Wraps /api/adult/education/*, /api/adult/economic/*, /api/adult/family/profile,
 * and /api/adult/maternal/profile, plus browser-local extended employment details.
 */

import { apiClient } from "@/lib/api";
import {
  isHttpNotFound,
  readLocalJson,
  writeLocalJson,
} from "@/lib/utils/profileUtils";
import type {
  AdultBusinessPayload,
  AdultEconomicProfileDto,
  AdultEmploymentLocalDetails,
  AdultEmploymentPayload,
  AdultFamilyProfileDto,
  AdultFamilyProfilePayload,
  AdultHmoPayload,
  AdultMaternalProfileDto,
  AdultMaternalProfilePayload,
  AdultRetirementPayload,
  AdultSemesterResultUploadInput,
  AdultTertiaryProfileDto,
  AdultTertiaryProfilePayload,
  AdultVocationalPayload,
} from "@/lib/types/profile";

// ── Tertiary Education ──────────────────────────────────────────────────────

export async function getAdultTertiaryProfile(): Promise<AdultTertiaryProfileDto | null> {
  try {
    const res = await apiClient.get<AdultTertiaryProfileDto>("/api/adult/education/profile");
    return res.data ?? null;
  } catch (err) {
    if (isHttpNotFound(err)) return null;
    throw err;
  }
}

export async function saveAdultTertiaryProfile(
  payload: AdultTertiaryProfilePayload
): Promise<AdultTertiaryProfileDto> {
  const res = await apiClient.post<AdultTertiaryProfileDto>("/api/adult/education/profile", payload);
  return res.data;
}

export async function submitAdultSemesterResult(
  input: AdultSemesterResultUploadInput
): Promise<Record<string, unknown>> {
  const formData = new FormData();
  formData.append("file", input.file);
  if (input.gpa !== undefined && Number.isFinite(input.gpa)) {
    formData.append("gpa", String(input.gpa));
  }
  if (input.dateOfIssuance?.trim()) {
    formData.append("dateOfIssuance", input.dateOfIssuance.trim());
  }
  if (input.notes?.trim()) {
    formData.append("notes", input.notes.trim());
  }

  const res = await apiClient.post<Record<string, unknown>>(
    "/api/adult/education/semester-result",
    formData
  );
  return res.data;
}

export async function advanceAdultSemester(
  targetSemester: string
): Promise<AdultTertiaryProfileDto> {
  const res = await apiClient.post<AdultTertiaryProfileDto>(
    "/api/adult/education/advance-semester",
    { targetSemester }
  );
  return res.data;
}

export async function advanceAdultLevel(
  targetLevel: string,
  nextAcademicSession: string
): Promise<AdultTertiaryProfileDto> {
  const res = await apiClient.post<AdultTertiaryProfileDto>(
    "/api/adult/education/advance-level",
    { targetLevel, nextAcademicSession }
  );
  return res.data;
}

// ── Economic Status Matrix (Shared GET + Granular PATCHes) ──────────────────

export async function getAdultEconomicProfile(): Promise<AdultEconomicProfileDto | null> {
  try {
    const res = await apiClient.get<AdultEconomicProfileDto>("/api/adult/economic/profile");
    return res.data ?? null;
  } catch (err) {
    if (isHttpNotFound(err)) return null;
    throw err;
  }
}

export async function patchAdultHmo(payload: AdultHmoPayload): Promise<AdultEconomicProfileDto> {
  const res = await apiClient.patch<AdultEconomicProfileDto>("/api/adult/economic/hmo", payload);
  return res.data;
}

export async function patchAdultEmployment(
  payload: AdultEmploymentPayload
): Promise<AdultEconomicProfileDto> {
  const res = await apiClient.patch<AdultEconomicProfileDto>(
    "/api/adult/economic/employment",
    payload
  );
  return res.data;
}

export async function patchAdultVocational(
  payload: AdultVocationalPayload
): Promise<AdultEconomicProfileDto> {
  const res = await apiClient.patch<AdultEconomicProfileDto>(
    "/api/adult/economic/vocational",
    payload
  );
  return res.data;
}

export async function patchAdultBusiness(
  payload: AdultBusinessPayload
): Promise<AdultEconomicProfileDto> {
  const res = await apiClient.patch<AdultEconomicProfileDto>(
    "/api/adult/economic/business",
    payload
  );
  return res.data;
}

export async function patchAdultRetirement(
  payload: AdultRetirementPayload
): Promise<AdultEconomicProfileDto> {
  const res = await apiClient.patch<AdultEconomicProfileDto>(
    "/api/adult/economic/retirement",
    payload
  );
  return res.data;
}

// ── Family Demographics ─────────────────────────────────────────────────────

export async function getAdultFamilyProfile(): Promise<AdultFamilyProfileDto | null> {
  try {
    const res = await apiClient.get<AdultFamilyProfileDto>("/api/adult/family/profile");
    return res.data ?? null;
  } catch (err) {
    if (isHttpNotFound(err)) return null;
    throw err;
  }
}

export async function saveAdultFamilyProfile(
  payload: AdultFamilyProfilePayload
): Promise<AdultFamilyProfileDto> {
  const res = await apiClient.post<AdultFamilyProfileDto>("/api/adult/family/profile", payload);
  return res.data;
}

// ── Maternal Health (Female Citizens) ───────────────────────────────────────

export async function getAdultMaternalProfile(): Promise<AdultMaternalProfileDto | null> {
  try {
    const res = await apiClient.get<AdultMaternalProfileDto>("/api/adult/maternal/profile");
    return res.data ?? null;
  } catch (err) {
    if (isHttpNotFound(err)) return null;
    throw err;
  }
}

export async function saveAdultMaternalProfile(
  payload: AdultMaternalProfilePayload
): Promise<AdultMaternalProfileDto> {
  const res = await apiClient.post<AdultMaternalProfileDto>("/api/adult/maternal/profile", payload);
  return res.data;
}

// ── Local-Only Extended Employment Details (mirrors mobile SecureStorage) ───

function localEmploymentStorageKey(citizenCode: string): string {
  return `citi_adult_employment_${citizenCode.trim()}`;
}

export function getLocalEmploymentDetails(
  citizenCode: string
): AdultEmploymentLocalDetails | null {
  if (!citizenCode.trim()) return null;
  const parsed = readLocalJson<Partial<AdultEmploymentLocalDetails>>(
    localEmploymentStorageKey(citizenCode)
  );
  if (!parsed) return null;
  return {
    employmentMode:
      parsed.employmentMode === "employed" ||
      parsed.employmentMode === "learningSkill" ||
      parsed.employmentMode === "unemployed"
        ? parsed.employmentMode
        : "unemployed",
    employmentSector: parsed.employmentSector === "informal" ? "informal" : "formal",
    jobIndustry: typeof parsed.jobIndustry === "string" ? parsed.jobIndustry : "",
    jobRole: typeof parsed.jobRole === "string" ? parsed.jobRole : "",
  };
}

export function saveLocalEmploymentDetails(
  citizenCode: string,
  details: AdultEmploymentLocalDetails
): void {
  if (!citizenCode.trim()) return;
  writeLocalJson(localEmploymentStorageKey(citizenCode), details);
}
