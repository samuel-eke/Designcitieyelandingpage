/**
 * Shared DRY Utilities for Citizen Profile (Adult & Minor/Dependent Workflows)
 */

import axios from "axios";

const sessionPromptedFallback = new Set<string>();

/** Returns true when an Axios error represents an HTTP 404 Not Found response. */
export function isHttpNotFound(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

/** SSR-safe localStorage JSON reader. */
export function readLocalJson<T>(key: string): T | null {
  if (typeof window === "undefined" || !key.trim()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** SSR-safe localStorage JSON writer. */
export function writeLocalJson<T>(key: string, value: T): void {
  if (typeof window === "undefined" || !key.trim()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/** Checks if a one-time-per-session prompt key has already been shown. */
export function hasSessionPrompted(key: string): boolean {
  if (!key.trim()) return true;
  if (sessionPromptedFallback.has(key)) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

/** Marks a one-time-per-session prompt key as shown. */
export function markSessionPrompted(key: string): void {
  if (!key.trim()) return;
  sessionPromptedFallback.add(key);
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Ignore storage access errors; in-memory Set still guards this session
  }
}

/** Returns today's date formatted as YYYY-MM-DD in local time. */
export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Returns the current academic session string (e.g. "2026/2027"). */
export function getCurrentAcademicSession(): string {
  const year = new Date().getFullYear();
  return `${year}/${year + 1}`;
}

/** Increments an academic session string (e.g. "2025/2026" -> "2026/2027"). */
export function computeNextAcademicSession(session: string): string {
  const parts = session.trim().split("/");
  if (parts.length === 2) {
    const y1 = Number.parseInt(parts[0], 10);
    const y2 = Number.parseInt(parts[1], 10);
    if (Number.isFinite(y1) && Number.isFinite(y2)) {
      return `${y1 + 1}/${y2 + 1}`;
    }
  }
  const now = new Date().getFullYear();
  return `${now + 1}/${now + 2}`;
}

/** Resolves the next sequential value in an ordered `{ value }` ladder. */
export function getNextInLadder<T extends { value: string }>(
  ladder: readonly T[],
  currentValue: string
): string {
  const normalized = currentValue.trim().toUpperCase();
  const idx = ladder.findIndex((item) => item.value.toUpperCase() === normalized);
  if (idx >= 0 && idx < ladder.length - 1) {
    return ladder[idx + 1].value;
  }
  return idx === ladder.length - 1
    ? ladder[idx].value
    : (ladder[0]?.value ?? currentValue);
}

/** Computes up to two uppercase initials from a full name. */
export function getInitials(name: string, fallback = "CE"): string {
  const trimmed = name.trim();
  if (!trimmed) return fallback;
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

const VOCATIONAL_ELIGIBLE_MINOR_CLASSES = new Set(["JSS_3", "SS_1", "SS_2", "SS_3"]);

/**
 * Mirrors mobile MinorSetupWizardModal._isVocationalEligible:
 * unlocked when minor age > 12 and placed in JSS 3 or Senior Secondary.
 */
export function isMinorVocationalEligible(
  age: number,
  currentClass?: string | null
): boolean {
  if (age <= 12 || !currentClass) return false;
  return VOCATIONAL_ELIGIBLE_MINOR_CLASSES.has(currentClass.trim().toUpperCase());
}
