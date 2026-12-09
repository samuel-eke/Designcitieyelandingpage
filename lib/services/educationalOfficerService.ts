/**
 * Admin Education Jurisdiction & School Management API Service
 * Used by Super Admin to manage schools, view student records, and bind officer jurisdictions.
 */

import { apiClient } from "@/lib/api";
import type {
  School,
  SchoolRequest,
  StudentRecord,
  OfficerSchoolAssignment,
  OfficerAssignmentRequest,
} from "@/lib/types/educationOfficer";

/**
 * Register a primary school.
 */
export async function createSchool(data: SchoolRequest): Promise<School> {
  const response = await apiClient.post<School>(
    "/api/field-officers/education/schools",
    data
  );
  return response.data;
}

/**
 * Fetch schools (optional LGA filter).
 */
export async function getSchools(lga?: string): Promise<School[]> {
  const params = lga ? `?lga=${encodeURIComponent(lga)}` : "";
  const response = await apiClient.get<School[]>(
    `/api/field-officers/education/schools${params}`
  );
  return response.data;
}

/**
 * Fetch student records (optional schoolId / LGA filters).
 */
export async function getStudentRecords(
  schoolId?: number,
  lga?: string
): Promise<StudentRecord[]> {
  const queryParams = new URLSearchParams();
  if (schoolId) queryParams.set("schoolId", String(schoolId));
  if (lga) queryParams.set("lga", lga);
  const query = queryParams.toString() ? `?${queryParams.toString()}` : "";

  const response = await apiClient.get<StudentRecord[]>(
    `/api/field-officers/education/students${query}`
  );
  return response.data;
}

/**
 * Assign an educational officer to a school and LGA jurisdiction.
 * Accessible strictly to Super Administrators.
 */
export async function assignOfficerToSchool(
  data: OfficerAssignmentRequest
): Promise<OfficerSchoolAssignment> {
  const response = await apiClient.post<OfficerSchoolAssignment>(
    "/api/field-officers/education/assignments",
    data
  );
  return response.data;
}

/**
 * Super Admin: Retrieve school assignments across all officers or for a specific officer.
 */
export async function getSchoolAssignments(
  officerCode?: string
): Promise<OfficerSchoolAssignment[]> {
  const params = officerCode ? `?officerCode=${encodeURIComponent(officerCode)}` : "";
  const response = await apiClient.get<OfficerSchoolAssignment[]>(
    `/api/field-officers/education/assignments${params}`
  );
  return response.data;
}
