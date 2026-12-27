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
  name: string | null;
  phone: string | null;
  role: "patient" | "doctor" | "clinic" | "admin";
  status: string;
  clinicId: string | null;
  verificationState: string;
};

/** Signed-in user projected into the client session context. */
export type NavSession = {
  id: string;
  role: SessionUser["role"];
  displayName: string;
  phone: string | null;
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

export type AppointmentStatus =
  | "pending_approval"
  | "confirmed"
  | "declined"
  | "expired"
  | "cancelled_patient"
  | "cancelled_provider"
  | "completed"
  | "no_show"
  | "rescheduled";

export type PaymentStatus = "not_recorded" | "pending_at_clinic" | "paid_at_clinic" | "waived";

export type AppointmentStatusHistoryEntry = {
  fromStatus: AppointmentStatus | null;
  toStatus: AppointmentStatus;
  actorRole: string;
  reason: string | null;
  createdAt: string;
};

export type Appointment = {
  id: string;
  reference: string;
  patientId: string;
  patientName: string | null;
  doctorId: string;
  doctorName: string | null;
  clinicId: string | null;
  locationType: "clinic" | "independent";
  location: { name: string; address: DoctorAddress; contactPhone: string };
  startAt: string;
  endAt: string;
  localDate: string;
  timeZone: string;
  bookingMode: "instant" | "approval";
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  consultationFeeMinor: number | null;
  policyVersion: string;
  requestedAt: string;
  confirmedAt: string | null;
  expiresAt: string | null;
  declinedAt: string | null;
  declineReason: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  completedAt: string | null;
  noShowAt: string | null;
  rescheduledFromId: string | null;
  rescheduledToId: string | null;
  createdAt: string;
  updatedAt: string;
  revision: number;
  statusHistory?: AppointmentStatusHistoryEntry[];
};

export type AppointmentSummary = {
  id: string;
  reference: string;
  patientName: string | null;
  doctorName: string | null;
  clinicName: string | null;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  bookingMode: "instant" | "approval";
};

export type PatientProfile = {
  id: string;
  displayName: string | null;
  phone: string | null;
  preferredLanguage: "bn" | "en" | null;
  status: string;
  verificationState: string;
  deactivatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MyClinic = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: DoctorAddress;
  contact: { phone: string; email: string | null };
  status: string;
  verificationStatus: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
};

export type ClinicMember = {
  id: string;
  clinicId: string;
  userId: string;
  displayName: string | null;
  userRole: string | null;
  userStatus: string | null;
  role: "owner" | "manager" | "staff";
  status: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
};

export type ClinicDoctor = {
  doctorId: string;
  displayName: string;
  verificationStatus: string;
  membershipId: string;
  status: string;
};

export type AvailabilityRule = {
  id: string;
  doctorId: string;
  locationKey: string;
  weekday: number;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  bufferMinutes: number;
  bookingMode: "instant" | "approval" | "inherit";
  active: boolean;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
};

export type BlockedDate = {
  id: string;
  doctorId: string;
  locationKey: string;
  startAt: string;
  endAt: string;
  category: "leave" | "holiday" | "emergency" | "other";
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InAppNotification = {
  id: string;
  userId: string;
  eventType: string;
  channel: "in_app";
  status: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  sentAt: string | null;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  displayName: string | null;
  email: string | null;
  role: SessionUser["role"];
  status: string;
  clinicId: string | null;
  verificationState: string;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminDashboardMetrics = {
  usersTotal: number;
  doctorsByVerification: Record<string, number>;
  clinicsTotal: number;
  appointmentsByStatus: Record<string, number>;
  pendingRequests: number;
  pendingVerifications: number;
  complaintsOpen: number;
};

export type AdminClinic = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: DoctorAddress;
  contact: { phone: string; email: string | null };
  status: string;
  verificationStatus: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
};

export type VerificationQueueEntry = {
  doctorId: string;
  displayName: string;
  verificationStatus: string;
  submittedAt: string | null;
  updatedAt: string;
};

export type VerificationDetail = {
  doctorId: string;
  displayName: string | null;
  bio: string | null;
  qualifications: Qualification[];
  independentPractice: IndependentPractice | null;
  defaultBookingMode: "instant" | "approval" | null;
  consultationFeeMinor: number | null;
  verificationStatus: string | null;
  verificationSubmittedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  rejectionReason: string | null;
  documents: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    status: string;
    createdAt: string;
  }>;
};

export type PlatformConfigEntry = {
  key: string;
  value: unknown;
  revision: number;
  updatedAt: string;
};

export type AuditLogEntry = {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string | null;
  beforeValues: Record<string, unknown> | null;
  afterValues: Record<string, unknown> | null;
  createdAt: string;
};

export type Complaint = {
  id: string;
  reference: string;
  reporterId: string;
  targetType: string;
  targetId: string | null;
  subject: string;
  details: string;
  status: string;
  resolution: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
};

