/**
 * CitiEye Citizen Profile & Adult Track Domain Types
 *
 * Mirrors the live Spring Boot endpoints consumed by the Citieye citizen mobile app.
 */

export type AdultProfileSubTabId =
  | "overview"
  | "academics"
  | "health"
  | "job"
  | "business"
  | "family"
  | "senior";

// ── Core Citizen Profile (GET /api/citizen/profile) ─────────────────────────

export interface CitizenProfileDto {
  id?: number | null;
  citizenCode: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  email?: string | null;
  phoneNumber?: string | null;
  nin?: string | null;
  parentNin?: string | null;
  gender?: string | null;
  address?: string | null;
  stateOfResidence?: string | null;
  residenceLga?: string | null;
  stateOfOrigin?: string | null;
  lga?: string | null;
  hometown?: string | null;
  role?: string | null;
  dateOfBirth?: string | null;
  createdAt?: string | null;

  // Lifecycle & Cohort
  isMinor: boolean;
  isInGracePeriod: boolean;
  hasNin: boolean;
  cohortType?: string | null;
  cohortName?: string | null;
  cohortDescription?: string | null;
  ageAtRegistration?: number | null;
  dependentsCount: number;
  age: number;

  // Academic / Scholastic summary
  schoolName?: string | null;
  currentClass?: string | null;
  currentEducationalLevel?: string | null;
  highestEducationalQualification?: string | null;
  courseOfStudy?: string | null;
  universityAttended?: string | null;
  degreeAttained?: string | null;
  yearOfGraduation?: number | null;

  // Health / Clinical vitals
  bloodGroup?: string | null;
  bloodGenotype?: string | null;
  isExpectantParent?: boolean | null;
  isPregnant?: boolean | null;
  householdSize?: number | null;

  // Economic / Employment summary
  currentEmploymentStatus?: string | null;
  placeOfEmploymentBusiness?: string | null;
  nameOfEmployerBusiness?: string | null;
  natureOfBusinessJob?: string | null;
}

// ── Lifecycle Status & Dependents ───────────────────────────────────────────

export interface CitizenLifecycleStatusDto {
  citizenCode: string;
  age: number;
  dateOfBirth: string;
  gender?: string | null;
  cohort: string;
  isMinor: boolean;
  isInGracePeriod: boolean;
  isAdult: boolean;
  hasNin: boolean;
  isNinRequired: boolean;
  canUpdateAdultProfile: boolean;
  parentNin?: string | null;
  dependentsCount: number;
  transitionMessage?: string | null;
}

export interface CitizenDependentDto {
  citizenCode: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  isMinor: boolean;
  registeredAt?: string | null;
  currentClass?: string | null;
}

// ── Adult Tertiary Education (/api/adult/education/*) ───────────────────────

export const TERTIARY_INSTITUTION_TYPES = [
  { value: "FEDERAL", label: "Federal Institution" },
  { value: "STATE", label: "State Institution" },
  { value: "PRIVATE", label: "Private Institution" },
] as const;

export const TERTIARY_LEVELS = [
  { value: "100_LEVEL", label: "100 Level" },
  { value: "200_LEVEL", label: "200 Level" },
  { value: "300_LEVEL", label: "300 Level" },
  { value: "400_LEVEL", label: "400 Level" },
  { value: "500_LEVEL", label: "500 Level" },
  { value: "600_LEVEL", label: "600 Level" },
  { value: "ND_1", label: "ND 1" },
  { value: "ND_2", label: "ND 2" },
  { value: "HND_1", label: "HND 1" },
  { value: "HND_2", label: "HND 2" },
] as const;

export const TERTIARY_SEMESTERS = [
  { value: "FIRST_SEMESTER", label: "1st Semester" },
  { value: "SECOND_SEMESTER", label: "2nd Semester" },
] as const;

export interface AdultTertiaryProfileDto {
  id?: number | null;
  institutionName?: string | null;
  institutionType?: string | null;
  courseOfStudy?: string | null;
  durationOfCourseYears?: number | null;
  currentLevel?: string | null;
  currentSemester?: string | null;
  academicSession?: string | null;
  cgpa?: number | null;
  semesterResults?: Array<{
    id?: number;
    level?: string;
    semester?: string;
    academicSession?: string;
    gpa?: number | null;
    transcriptUrl?: string | null;
    dateOfIssuance?: string | null;
    notes?: string | null;
  }>;
}

export interface AdultTertiaryProfilePayload {
  institutionName: string;
  institutionType: string;
  courseOfStudy: string;
  durationOfCourseYears: number;
  currentLevel: string;
  currentSemester: string;
  academicSession: string;
}

export interface AdultSemesterResultUploadInput {
  file: File;
  gpa?: number;
  dateOfIssuance?: string;
  notes?: string;
}

// ── Adult Economic Profile (/api/adult/economic/*) ──────────────────────────

export const EMPLOYMENT_NATURES = [
  { value: "FULL_TIME", label: "Full-Time" },
  { value: "PART_TIME", label: "Part-Time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "GIG_FREELANCE", label: "Gig / Freelance" },
] as const;

export type EmploymentNature = (typeof EMPLOYMENT_NATURES)[number]["value"];

export type AdultEmploymentMode = "learningSkill" | "employed" | "unemployed";
export type AdultEmploymentSector = "formal" | "informal";

export interface AdultEmploymentLocalDetails {
  employmentMode: AdultEmploymentMode;
  employmentSector: AdultEmploymentSector;
  jobIndustry: string;
  jobRole: string;
}

export interface AdultEconomicProfileDto {
  id?: number | null;
  // Health / HMO
  hasHmo?: boolean | null;
  hmoProviderName?: string | null;
  hmoPolicyNumber?: string | null;

  // Vocational training
  isUndergoingVocationalTraining?: boolean | null;
  vocationalTradeKind?: string | null;
  vocationalCenterName?: string | null;
  vocationalCenterLocation?: string | null;
  vocationalDurationMonths?: number | null;

  // Employment
  isEmployed?: boolean | null;
  employerName?: string | null;
  employerAddress?: string | null;
  natureOfEmployment?: string | null;

  // Business / CAC
  hasBusiness?: boolean | null;
  businessName?: string | null;
  businessNature?: string | null;
  isCacRegistered?: boolean | null;
  cacRegistrationNumber?: string | null;

  // Senior Welfare / Retirement
  isRetired?: boolean | null;
  pensionProviderName?: string | null;
  interestedInAdultCareHome?: boolean | null;
}

export interface AdultHmoPayload {
  hasHmo: boolean;
  hmoProviderName: string;
  hmoPolicyNumber: string;
}

export interface AdultVocationalPayload {
  isUndergoingVocationalTraining: boolean;
  vocationalTradeKind?: string;
  vocationalCenterLocation?: string;
  vocationalDurationMonths?: number;
}

export interface AdultEmploymentPayload {
  isEmployed: boolean;
  employerName?: string;
  employerAddress?: string;
  natureOfEmployment?: string;
}

export interface AdultBusinessPayload {
  hasBusiness: boolean;
  businessName: string;
  businessNature: string;
  isCacRegistered: boolean;
  cacRegistrationNumber: string;
}

export interface AdultRetirementPayload {
  isRetired: boolean;
  pensionProviderName: string;
  interestedInAdultCareHome: boolean;
}

// ── Adult Family Profile (/api/adult/family/profile) ────────────────────────

export const MARITAL_STATUSES = [
  { value: "SINGLE", label: "Single" },
  { value: "MARRIED", label: "Married" },
  { value: "DIVORCED", label: "Divorced" },
  { value: "WIDOWED", label: "Widowed" },
] as const;

export type MaritalStatus = (typeof MARITAL_STATUSES)[number]["value"];

export interface AdultFamilyProfileDto {
  maritalStatus?: string | null;
  numberOfWives?: number | null;
  hasChildren?: boolean | null;
  numberOfChildren?: number | null;
}

export interface AdultFamilyProfilePayload {
  maritalStatus: string;
  numberOfWives?: number;
  hasChildren: boolean;
  numberOfChildren: number;
}

// ── Adult Maternal Health (/api/adult/maternal/profile) ─────────────────────

export interface AdultMaternalProfileDto {
  isPregnant?: boolean | null;
  hasStartedAntenatal?: boolean | null;
  antenatalHospitalName?: string | null;
  estimatedDueDate?: string | null;
  trimester?: number | null;
  highRiskPregnancyFlag?: boolean | null;
  ancVisitsCount?: number | null;
  notes?: string | null;
}

export interface AdultMaternalProfilePayload {
  isPregnant: boolean;
  hasStartedAntenatal: boolean;
  antenatalHospitalName: string | null;
  estimatedDueDate: string | null;
  trimester: number;
  highRiskPregnancyFlag: boolean;
  ancVisitsCount: number;
  notes: string | null;
}

// ── Minor / Child Profile & Demography (/api/child/*) ───────────────────────

export type MinorProfileSubTabId = "overview" | "academics" | "health" | "traits";

export const BASIC_EDUCATION_LADDER = [
  { value: "NURSERY_1", label: "Nursery 1" },
  { value: "NURSERY_2", label: "Nursery 2" },
  { value: "NURSERY_3", label: "Nursery 3" },
  { value: "PRIMARY_1", label: "Primary 1" },
  { value: "PRIMARY_2", label: "Primary 2" },
  { value: "PRIMARY_3", label: "Primary 3" },
  { value: "PRIMARY_4", label: "Primary 4" },
  { value: "PRIMARY_5", label: "Primary 5" },
  { value: "PRIMARY_6", label: "Primary 6" },
  { value: "JSS_1", label: "JSS 1 (Junior Secondary)" },
  { value: "JSS_2", label: "JSS 2 (Junior Secondary)" },
  { value: "JSS_3", label: "JSS 3 (Junior Secondary)" },
  { value: "SS_1", label: "SS 1 (Senior Secondary)" },
  { value: "SS_2", label: "SS 2 (Senior Secondary)" },
  { value: "SS_3", label: "SS 3 (Senior Secondary)" },
] as const;

export const MINOR_SETUP_EDUCATION_LEVELS = [
  { value: "NOT_ENROLLED", label: "Creche / Not enrolled yet" },
  { value: "KINDERGARTEN", label: "Kindergarten" },
  ...BASIC_EDUCATION_LADDER,
] as const;

export const STANDARD_NPI_VACCINES = [
  "BCG (Tuberculosis)",
  "OPV (Oral Polio Vaccine)",
  "HepB 0 (Hepatitis B at birth)",
  "Pentavalent (DTP-HepB-Hib)",
  "PCV (Pneumococcal)",
  "Rotavirus",
  "Vitamin A",
  "Measles",
  "Yellow Fever",
  "Meningitis (Men A)",
  "HPV (Cervical Cancer protection)",
] as const;

export const BLOOD_GROUPS = [
  "O+",
  "O-",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "Unknown",
] as const;

export const BLOOD_GENOTYPES = ["AA", "AS", "SS", "AC", "SC", "Unknown"] as const;

export const BREASTFEEDING_OPTIONS = [
  { value: "YES", label: "Yes (Partial)" },
  { value: "EXCLUSIVE", label: "Exclusively Breastfeeding" },
  { value: "NO", label: "No / Weaned" },
] as const;

export type BreastfeedingOption = (typeof BREASTFEEDING_OPTIONS)[number]["value"];

export interface ChildTermResultDto {
  id?: number | null;
  academicClass: string;
  academicSession: string;
  termNumber: number;
  aggregateScore: number;
  reportCardFileUrl?: string | null;
  dateOfIssuance?: string | null;
  notes?: string | null;
}

export interface ChildAcademicProfileDto {
  id?: number | null;
  citizenCode: string;
  schoolName: string;
  enrollmentDate?: string | null;
  currentClass: string;
  currentTerm: number;
  academicSession: string;
  schoolState?: string | null;
  schoolLga?: string | null;
  termResults: ChildTermResultDto[];
}

export interface ChildAcademicProfilePayload {
  schoolName: string;
  enrollmentDate?: string;
  currentClass: string;
  currentTerm?: number;
  academicSession: string;
  schoolState?: string;
  schoolLga?: string;
}

export interface ChildTermResultUploadInput {
  termNumber: number;
  aggregateScore: number;
  file: File;
  dateOfIssuance?: string;
  notes?: string;
  childCode?: string | null;
}

export interface ChildPromoteClassPayload {
  targetClass: string;
  nextAcademicSession: string;
}

export interface ChildImmunizationDto {
  id?: number | null;
  vaccineName: string;
  dateAdministered: string;
  facilityName: string;
  batchNumber?: string | null;
  cardPhotoUrl?: string | null;
  isVerified: boolean;
}

export interface ChildImmunizationInput {
  vaccineName: string;
  dateAdministered: string;
  facilityName: string;
  batchNumber?: string;
  cardPhoto?: File | null;
  childCode?: string | null;
}

export interface ChildClinicalEncounterDto {
  id?: number | null;
  hospitalName: string;
  visitDate: string;
  ailment: string;
  treatmentNotes?: string | null;
}

export interface ChildClinicalEncounterPayload {
  hospitalName: string;
  visitDate: string;
  ailment: string;
  treatmentNotes?: string;
}

export interface ChildMedicalBaselineDto {
  id?: number | null;
  citizenCode?: string | null;
  isBreastfeeding?: boolean | null;
  hasImmunization: boolean;
  administeredVaccines: string[];
  hasHmo: boolean;
  hmoProvider?: string | null;
  bloodGenotype?: string | null;
  bloodGroup?: string | null;
  hasCongenitalCondition: boolean;
  congenitalConditionDetails?: string | null;
  parentConsentGiven: boolean;
  consentTimestamp?: string | null;
  isSkipped: boolean;
}

export type StandoutTraitCategoryId =
  | "leadership"
  | "creativity"
  | "stem"
  | "diligence"
  | "civic"
  | "integrity";

export const STANDOUT_TRAIT_CATEGORIES: ReadonlyArray<{
  key: StandoutTraitCategoryId;
  label: string;
  description: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}> = [
  {
    key: "leadership",
    label: "Leadership & Initiative",
    description: "Student leadership, team coordination, and civic initiative.",
    colorClass: "text-amber-700",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-200",
  },
  {
    key: "creativity",
    label: "Creativity & Arts",
    description: "Visual arts, storytelling, music, and design innovation.",
    colorClass: "text-violet-700",
    bgClass: "bg-violet-50",
    borderClass: "border-violet-200",
  },
  {
    key: "stem",
    label: "STEM & Logic Curiosity",
    description: "Mathematics, science experiments, coding, and problem solving.",
    colorClass: "text-sky-700",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-200",
  },
  {
    key: "diligence",
    label: "Diligence & Focus",
    description: "Consistent homework, scholastic focus, and academic persistence.",
    colorClass: "text-emerald-700",
    bgClass: "bg-emerald-50",
    borderClass: "border-emerald-200",
  },
  {
    key: "civic",
    label: "Civic Responsibility",
    description: "Community service, environmental care, and peer support.",
    colorClass: "text-green-700",
    bgClass: "bg-green-50",
    borderClass: "border-green-200",
  },
  {
    key: "integrity",
    label: "Integrity & Teamwork",
    description: "Fair play, academic honesty, and collaborative spirit.",
    colorClass: "text-indigo-700",
    bgClass: "bg-indigo-50",
    borderClass: "border-indigo-200",
  },
] as const;

export const OBSERVER_ROLES = [
  "Guardian Observation",
  "Teacher Endorsement",
  "Civic Mentor",
  "Self-Reflection",
] as const;

export type ObserverRole = (typeof OBSERVER_ROLES)[number];

export interface BehaviouralTraitObservation {
  id: string;
  citizenCode: string;
  category: StandoutTraitCategoryId;
  note: string;
  observerRole: string;
  dateRecorded: string;
}
