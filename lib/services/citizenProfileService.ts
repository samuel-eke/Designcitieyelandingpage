/**
 * CitiEye Core Citizen Profile, Lifecycle & NIN Governance API Service
 */

import axios from "axios";
import { apiClient } from "@/lib/api";
import { isHttpNotFound } from "@/lib/utils/profileUtils";
import type {
  CitizenDependentDto,
  CitizenLifecycleStatusDto,
  CitizenProfileDto,
} from "@/lib/types/profile";

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | string | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      const msg = data.message ?? data.error;
      if (typeof msg === "string" && msg.trim()) return msg;
    }
    if (error.message) return error.message;
  } else if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

function parseOptionalInt(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = typeof val === "number" ? Math.trunc(val) : Number.parseInt(String(val), 10);
  return Number.isFinite(n) ? n : null;
}

function parseOptionalBool(val: unknown): boolean | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val !== 0;
  if (typeof val === "string") {
    const lower = val.toLowerCase();
    if (lower === "true" || lower === "1" || lower === "yes") return true;
    if (lower === "false" || lower === "0" || lower === "no") return false;
  }
  return null;
}

function parseOptionalString(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val);
  return s.length > 0 ? s : null;
}

function computeAgeFromIso(dob: string | null): number {
  if (!dob) return 0;
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const m = today.getMonth() - parsed.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return Math.max(0, age);
}

/**
 * Normalizes both camelCase and snake_case JSON payloads returned by
 * GET /api/citizen/profile (mirroring mobile CitizenProfileModel.fromJson).
 */
export function normalizeCitizenProfile(raw: Record<string, unknown>): CitizenProfileDto {
  const dob = parseOptionalString(raw.dateOfBirth ?? raw.date_of_birth ?? raw.dob);
  const age = parseOptionalInt(raw.age) ?? computeAgeFromIso(dob);

  const cohortType = parseOptionalString(raw.cohortType ?? raw.cohort_type);
  const cohort = parseOptionalString(raw.cohort);

  const isMinor =
    parseOptionalBool(raw.isMinor ?? raw.is_minor) ??
    ((age > 0 ? age < 18 : false) ||
      cohortType === "MINOR" ||
      cohort === "MINOR");

  const isInGracePeriod =
    parseOptionalBool(raw.isInGracePeriod ?? raw.is_in_grace_period) ??
    (age >= 16 && age < 18);

  const nin = parseOptionalString(raw.nin);
  const hasNin =
    parseOptionalBool(raw.hasNin ?? raw.has_nin) ??
    Boolean(nin && nin.trim().length > 0);

  return {
    id: parseOptionalInt(raw.id),
    citizenCode: String(raw.citizenCode ?? raw.citizen_code ?? ""),
    firstName: String(raw.firstName ?? raw.first_name ?? ""),
    middleName: parseOptionalString(raw.middleName ?? raw.middle_name),
    lastName: String(raw.lastName ?? raw.last_name ?? ""),
    email: parseOptionalString(raw.email),
    phoneNumber: parseOptionalString(raw.phoneNumber ?? raw.phone_number),
    nin,
    parentNin: parseOptionalString(raw.parentNin ?? raw.parent_nin),
    gender: parseOptionalString(raw.gender),
    address: parseOptionalString(raw.address),
    stateOfResidence: parseOptionalString(raw.stateOfResidence ?? raw.state_of_residence),
    residenceLga: parseOptionalString(raw.residenceLga ?? raw.residence_lga ?? raw.lga),
    stateOfOrigin: parseOptionalString(raw.stateOfOrigin ?? raw.state_of_origin),
    lga: parseOptionalString(raw.lga),
    hometown: parseOptionalString(raw.hometown),
    role: parseOptionalString(raw.role),
    dateOfBirth: dob,
    createdAt: parseOptionalString(raw.createdAt ?? raw.created_at),
    isMinor,
    isInGracePeriod,
    hasNin,
    cohortType,
    cohortName: parseOptionalString(raw.cohortName ?? raw.cohort_name),
    cohortDescription: parseOptionalString(raw.cohortDescription ?? raw.cohort_description),
    ageAtRegistration: parseOptionalInt(raw.ageAtRegistration ?? raw.age_at_registration),
    dependentsCount: parseOptionalInt(raw.dependentsCount ?? raw.dependents_count) ?? 0,
    age,
    schoolName: parseOptionalString(raw.schoolName ?? raw.school_name),
    currentClass: parseOptionalString(
      raw.currentClass ?? raw.current_class ?? raw.current_class_grade
    ),
    currentEducationalLevel: parseOptionalString(
      raw.currentEducationalLevel ?? raw.current_educational_level
    ),
    highestEducationalQualification: parseOptionalString(
      raw.highestEducationalQualification ?? raw.highest_educational_qualification
    ),
    courseOfStudy: parseOptionalString(raw.courseOfStudy ?? raw.course_of_study),
    universityAttended: parseOptionalString(raw.universityAttended ?? raw.university_attended),
    degreeAttained: parseOptionalString(raw.degreeAttained ?? raw.degree_attained),
    yearOfGraduation: parseOptionalInt(raw.yearOfGraduation ?? raw.year_of_graduation),
    bloodGroup: parseOptionalString(raw.bloodGroup ?? raw.blood_group),
    bloodGenotype: parseOptionalString(raw.bloodGenotype ?? raw.blood_genotype),
    isExpectantParent: parseOptionalBool(raw.isExpectantParent ?? raw.is_expectant_parent),
    isPregnant: parseOptionalBool(raw.isPregnant ?? raw.is_pregnant),
    householdSize: parseOptionalInt(raw.householdSize ?? raw.household_size),
    currentEmploymentStatus: parseOptionalString(
      raw.currentEmploymentStatus ??
        raw.current_employment_status ??
        raw.employmentStatus ??
        raw.employment_status ??
        raw.economicStatus
    ),
    placeOfEmploymentBusiness: parseOptionalString(
      raw.placeOfEmploymentBusiness ?? raw.place_of_employment_business
    ),
    nameOfEmployerBusiness: parseOptionalString(
      raw.nameOfEmployerBusiness ?? raw.name_of_employer_business
    ),
    natureOfBusinessJob: parseOptionalString(
      raw.natureOfBusinessJob ?? raw.nature_of_business_job
    ),
  };
}

export async function getCitizenProfile(): Promise<CitizenProfileDto> {
  const res = await apiClient.get<Record<string, unknown>>("/api/citizen/profile");
  const payload =
    res.data && typeof res.data === "object"
      ? (res.data as Record<string, unknown>)
      : {};
  return normalizeCitizenProfile(payload);
}

export async function getLifecycleStatus(): Promise<CitizenLifecycleStatusDto> {
  const res = await apiClient.get<CitizenLifecycleStatusDto>("/api/citizen/lifecycle-status");
  return res.data;
}

export async function getCitizenDependents(): Promise<CitizenDependentDto[]> {
  try {
    const res = await apiClient.get<CitizenDependentDto[]>("/api/citizen/dependents");
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    if (isHttpNotFound(err)) {
      return [];
    }
    throw err;
  }
}

export async function upgradeAdultNin(nin: string): Promise<{ token: string | null; raw: unknown }> {
  const res = await apiClient.put("/api/citizen/nin-upgrade", { nin: nin.trim() });
  const data = res.data as Record<string, unknown> | undefined;
  const token =
    data && typeof data === "object"
      ? typeof data.data === "string"
        ? data.data
        : typeof data.token === "string"
          ? data.token
          : typeof data.accessToken === "string"
            ? data.accessToken
            : null
      : null;
  return { token, raw: res.data };
}

export function formatCitizenFullName(profile: Pick<CitizenProfileDto, "firstName" | "middleName" | "lastName">): string {
  const parts = [profile.firstName, profile.middleName, profile.lastName]
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p));
  return parts.length > 0 ? parts.join(" ") : "Citizen";
}

export function maskNin(nin?: string | null): string {
  if (!nin || !nin.trim()) return "—";
  const trimmed = nin.trim();
  if (trimmed.length <= 4) return trimmed;
  return `•••• ••• ${trimmed.slice(-4)}`;
}

export function formatLocationDisplay(profile: Pick<CitizenProfileDto, "residenceLga" | "stateOfResidence">): string {
  const lga = profile.residenceLga?.trim();
  const state = profile.stateOfResidence?.trim();
  if (lga && state) return `${lga}, ${state}`;
  return state || lga || "Nigeria";
}

export function formatOriginDisplay(profile: Pick<CitizenProfileDto, "hometown" | "lga" | "stateOfOrigin">): string {
  const parts = [profile.hometown, profile.lga, profile.stateOfOrigin]
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p));
  return parts.length > 0 ? parts.join(", ") : "—";
}

export function formatStatusLabel(raw?: string | null, fallback = "—"): string {
  if (!raw || !raw.trim()) return fallback;
  return raw
    .replace(/_/g, " ")
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}
