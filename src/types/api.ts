export type PageMeta = {
  requestId?: string;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type SpecialtySummary = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
};

export type ClinicSummary = {
  id: string;
  name: string;
  slug: string;
  city?: string;
};

/**
 * The documented DoctorSummary schema says specialties are strings, while the
 * current API returns specialty objects. Both are accepted here until the
 * contract is reconciled.
 */
export type DoctorSpecialty = string | { specialtyId: string; name: string; isPrimary: boolean };

export type DoctorSummary = {
  id: string;
  displayName: string;
  specialties: DoctorSpecialty[];
  clinics: Array<{ id: string; name: string; slug?: string; city?: string }>;
};

export type SessionUser = {
  id: string;
  role: "patient" | "doctor" | "clinic" | "admin";
  status: string;
  clinicId: string | null;
  verificationState: string;
};

export type Qualification = {
  degree: string;
  institution: string | null;
  year: number | null;
};

export type DoctorAddress = {
  line1: string;
  area: string;
  city: string;
  district: string;
  postalCode: string | null;
};

export type IndependentPractice = {
  name: string;
  address: DoctorAddress;
  contactPhone: string;
  active: boolean;
};

/** GET /api/v1/doctors/{doctorId} -> { data: DoctorPublic, meta: {} }. */
export type DoctorPublic = {
  id: string;
  displayName: string;
  bio: string | null;
  qualifications: Qualification[];
  independentPractice: IndependentPractice | null;
  bookingMode: "instant" | "approval";
  specialties: Array<{ specialtyId: string; name: string; isPrimary: boolean }>;
  clinics: Array<{ id: string; name: string; slug: string; city: string }>;
};

/** GET /api/v1/doctors/{doctorId}/availability -> { data: AvailabilitySlot[], meta: {} }. */
export type AvailabilitySlot = {
  startAt: string;
  endAt: string;
  clinicId: string | null;
  locationName: string;
  bookingMode: "instant" | "approval";
};

