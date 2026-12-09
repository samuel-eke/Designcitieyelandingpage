/**
 * CitiEye Child / Minor Profile & Demography API Service
 *
 * Wraps /api/child/education/* and /api/child/health/* endpoints with
 * unified ?childCode= forwarding for parent-managed dependents, plus
 * browser-local persistence for minor behavioural observations.
 */

import { apiClient } from "@/lib/api";
import {
  getCurrentAcademicSession,
  getTodayIsoDate,
  isHttpNotFound,
  readLocalJson,
  writeLocalJson,
} from "@/lib/utils/profileUtils";
import type {
  BehaviouralTraitObservation,
  ChildAcademicProfileDto,
  ChildAcademicProfilePayload,
  ChildClinicalEncounterDto,
  ChildClinicalEncounterPayload,
  ChildImmunizationDto,
  ChildImmunizationInput,
  ChildMedicalBaselineDto,
  ChildPromoteClassPayload,
  ChildTermResultDto,
  ChildTermResultUploadInput,
  StandoutTraitCategoryId,
} from "@/lib/types/profile";

function buildChildParams(childCode?: string | null): Record<string, string> | undefined {
  const trimmed = childCode?.trim();
  return trimmed ? { childCode: trimmed } : undefined;
}

function appendChildCode(formData: FormData, childCode?: string | null): void {
  const trimmed = childCode?.trim();
  if (trimmed) {
    formData.append("childCode", trimmed);
  }
}

function emptyChildAcademicProfile(childCode?: string | null): ChildAcademicProfileDto {
  return {
    citizenCode: childCode?.trim() ?? "",
    schoolName: "",
    currentClass: "",
    currentTerm: 1,
    academicSession: "",
    termResults: [],
  };
}

function normalizeAcademicProfile(
  raw: Partial<ChildAcademicProfileDto> | null | undefined,
  childCode?: string | null
): ChildAcademicProfileDto {
  if (!raw) return emptyChildAcademicProfile(childCode);
  return {
    id: raw.id ?? null,
    citizenCode: raw.citizenCode ?? childCode?.trim() ?? "",
    schoolName: raw.schoolName ?? "",
    enrollmentDate: raw.enrollmentDate ?? null,
    currentClass: raw.currentClass ?? "",
    currentTerm: typeof raw.currentTerm === "number" ? raw.currentTerm : 1,
    academicSession: raw.academicSession ?? "",
    schoolState: raw.schoolState ?? null,
    schoolLga: raw.schoolLga ?? null,
    termResults: Array.isArray(raw.termResults) ? raw.termResults : [],
  };
}

// ── Term & Promotion Gate Helpers ───────────────────────────────────────────

export function hasTermResult(
  profile: ChildAcademicProfileDto | null | undefined,
  termNumber: number
): boolean {
  if (!profile) return false;
  return profile.termResults.some((r) => r.termNumber === termNumber);
}

export function getTermResult(
  profile: ChildAcademicProfileDto | null | undefined,
  termNumber: number
): ChildTermResultDto | undefined {
  return profile?.termResults.find((r) => r.termNumber === termNumber);
}

export function canPromoteChild(
  profile: ChildAcademicProfileDto | null | undefined
): boolean {
  return (
    hasTermResult(profile, 1) &&
    hasTermResult(profile, 2) &&
    hasTermResult(profile, 3)
  );
}

export function isMinorAcademicIncomplete(
  profile: ChildAcademicProfileDto | null | undefined
): boolean {
  if (!profile) return true;
  return (
    !profile.schoolName.trim() ||
    !profile.currentClass.trim() ||
    profile.currentClass.toUpperCase() === "NOT_ENROLLED"
  );
}

// ── Child Basic Education (/api/child/education/*) ──────────────────────────

export async function getChildAcademicProfile(
  childCode?: string | null
): Promise<ChildAcademicProfileDto> {
  try {
    const res = await apiClient.get<ChildAcademicProfileDto>("/api/child/education/profile", {
      params: buildChildParams(childCode),
    });
    return normalizeAcademicProfile(res.data, childCode);
  } catch (err) {
    if (isHttpNotFound(err)) return emptyChildAcademicProfile(childCode);
    throw err;
  }
}

export async function saveChildAcademicProfile(
  payload: ChildAcademicProfilePayload,
  childCode?: string | null
): Promise<ChildAcademicProfileDto> {
  const defaultSchool =
    payload.currentClass === "NOT_ENROLLED" ? "Home / Not Enrolled" : "Enrolled School";

  const body = {
    schoolName: payload.schoolName.trim() || defaultSchool,
    enrollmentDate: payload.enrollmentDate?.trim() || getTodayIsoDate(),
    currentClass: payload.currentClass,
    currentTerm: payload.currentTerm ?? 1,
    academicSession: payload.academicSession.trim() || getCurrentAcademicSession(),
    ...(payload.schoolState ? { schoolState: payload.schoolState } : {}),
    ...(payload.schoolLga ? { schoolLga: payload.schoolLga } : {}),
  };

  const res = await apiClient.post<ChildAcademicProfileDto>(
    "/api/child/education/profile",
    body,
    { params: buildChildParams(childCode) }
  );
  return normalizeAcademicProfile(res.data, childCode);
}

export async function submitChildTermResult(
  input: ChildTermResultUploadInput
): Promise<ChildTermResultDto> {
  const formData = new FormData();
  formData.append("termNumber", String(input.termNumber));
  formData.append("aggregateScore", String(input.aggregateScore));
  formData.append("file", input.file);
  if (input.dateOfIssuance?.trim()) {
    formData.append("dateOfIssuance", input.dateOfIssuance.trim());
  }
  if (input.notes?.trim()) {
    formData.append("notes", input.notes.trim());
  }
  appendChildCode(formData, input.childCode);

  const res = await apiClient.post<ChildTermResultDto>(
    "/api/child/education/term-result",
    formData
  );
  return res.data;
}

export async function advanceChildTerm(
  targetTerm: number,
  childCode?: string | null
): Promise<ChildAcademicProfileDto> {
  const res = await apiClient.post<ChildAcademicProfileDto>(
    "/api/child/education/advance-term",
    { targetTerm },
    { params: buildChildParams(childCode) }
  );
  return normalizeAcademicProfile(res.data, childCode);
}

export async function promoteChildClass(
  payload: ChildPromoteClassPayload,
  childCode?: string | null
): Promise<ChildAcademicProfileDto> {
  const res = await apiClient.post<ChildAcademicProfileDto>(
    "/api/child/education/promote",
    {
      targetClass: payload.targetClass,
      nextAcademicSession: payload.nextAcademicSession.trim(),
    },
    { params: buildChildParams(childCode) }
  );
  return normalizeAcademicProfile(res.data, childCode);
}

// ── Child Pediatric Health (/api/child/health/*) ────────────────────────────

export async function getChildImmunizations(
  childCode?: string | null
): Promise<ChildImmunizationDto[]> {
  try {
    const res = await apiClient.get<ChildImmunizationDto[]>(
      "/api/child/health/immunizations",
      { params: buildChildParams(childCode) }
    );
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    if (isHttpNotFound(err)) return [];
    throw err;
  }
}

export async function logChildImmunization(
  input: ChildImmunizationInput
): Promise<ChildImmunizationDto> {
  const formData = new FormData();
  formData.append("vaccineName", input.vaccineName.trim());
  formData.append("dateAdministered", input.dateAdministered.trim());
  formData.append("facilityName", input.facilityName.trim());
  if (input.batchNumber?.trim()) {
    formData.append("batchNumber", input.batchNumber.trim());
  }
  if (input.cardPhoto) {
    formData.append("cardPhoto", input.cardPhoto);
  }
  appendChildCode(formData, input.childCode);

  const res = await apiClient.post<ChildImmunizationDto>(
    "/api/child/health/immunizations",
    formData
  );
  return res.data;
}

export async function getChildClinicalEncounters(
  childCode?: string | null
): Promise<ChildClinicalEncounterDto[]> {
  try {
    const res = await apiClient.get<ChildClinicalEncounterDto[]>(
      "/api/child/health/encounters",
      { params: buildChildParams(childCode) }
    );
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    if (isHttpNotFound(err)) return [];
    throw err;
  }
}

export async function logChildClinicalEncounter(
  payload: ChildClinicalEncounterPayload,
  childCode?: string | null
): Promise<ChildClinicalEncounterDto> {
  const body = {
    hospitalName: payload.hospitalName.trim(),
    visitDate: payload.visitDate.trim(),
    ailment: payload.ailment.trim(),
    ...(payload.treatmentNotes?.trim()
      ? { treatmentNotes: payload.treatmentNotes.trim() }
      : {}),
  };

  const res = await apiClient.post<ChildClinicalEncounterDto>(
    "/api/child/health/encounters",
    body,
    { params: buildChildParams(childCode) }
  );
  return res.data;
}

export async function getChildMedicalBaseline(
  childCode?: string | null
): Promise<ChildMedicalBaselineDto | null> {
  try {
    const res = await apiClient.get<ChildMedicalBaselineDto>(
      "/api/child/health/medical-baseline",
      { params: buildChildParams(childCode) }
    );
    if (!res.data || typeof res.data !== "object") return null;
    return {
      ...res.data,
      administeredVaccines: Array.isArray(res.data.administeredVaccines)
        ? res.data.administeredVaccines
        : [],
      hasImmunization: Boolean(res.data.hasImmunization),
      hasHmo: Boolean(res.data.hasHmo),
      hasCongenitalCondition: Boolean(res.data.hasCongenitalCondition),
      parentConsentGiven: Boolean(res.data.parentConsentGiven),
      isSkipped: Boolean(res.data.isSkipped),
    };
  } catch (err) {
    if (isHttpNotFound(err)) return null;
    throw err;
  }
}

export async function saveChildMedicalBaseline(
  baseline: ChildMedicalBaselineDto,
  childCode?: string | null
): Promise<ChildMedicalBaselineDto> {
  const res = await apiClient.post<ChildMedicalBaselineDto>(
    "/api/child/health/medical-baseline",
    baseline,
    { params: buildChildParams(childCode) }
  );
  return res.data ?? baseline;
}

// ── Local-Only Minor Behavioural Traits (mirrors mobile SecureStorage) ──────

const VALID_TRAIT_CATEGORIES = new Set<StandoutTraitCategoryId>([
  "leadership",
  "creativity",
  "stem",
  "diligence",
  "civic",
  "integrity",
]);

function localTraitsStorageKey(citizenCode: string): string {
  return `citi_child_traits_${citizenCode.trim()}`;
}

export function getLocalBehaviouralTraits(
  citizenCode: string
): BehaviouralTraitObservation[] {
  if (!citizenCode.trim()) return [];
  const raw = readLocalJson<unknown[]>(localTraitsStorageKey(citizenCode));
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => {
      const cat = String(item.category ?? "leadership").toLowerCase() as StandoutTraitCategoryId;
      return {
        id: String(item.id ?? `${Date.now()}`),
        citizenCode: String(item.citizenCode ?? citizenCode),
        category: VALID_TRAIT_CATEGORIES.has(cat) ? cat : "leadership",
        note: String(item.note ?? ""),
        observerRole: String(item.observerRole ?? "Guardian Observation"),
        dateRecorded: String(item.dateRecorded ?? new Date().toISOString()),
      };
    });
}

export function addLocalBehaviouralTrait(
  citizenCode: string,
  observation: Omit<BehaviouralTraitObservation, "id" | "citizenCode" | "dateRecorded">
): BehaviouralTraitObservation[] {
  if (!citizenCode.trim()) return [];
  const existing = getLocalBehaviouralTraits(citizenCode);
  const nextEntry: BehaviouralTraitObservation = {
    id: `${Date.now()}`,
    citizenCode: citizenCode.trim(),
    category: observation.category,
    note: observation.note.trim(),
    observerRole: observation.observerRole,
    dateRecorded: new Date().toISOString(),
  };
  const updated = [nextEntry, ...existing];
  writeLocalJson(localTraitsStorageKey(citizenCode), updated);
  return updated;
}
