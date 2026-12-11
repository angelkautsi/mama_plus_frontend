import type {
  Appointment,
  AdminReport,
  AiAuditLog,
  AiKnowledgeRule,
  ContractionLog,
  EducationalArticle,
  HealthcareFacility,
  KickSession,
  Medication,
  Message,
  MotherProfile,
  Nurse,
  NurseAlert,
  SymptomLog,
  SystemActivityLog,
  UserAccount,
} from '../types';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL
  || (import.meta.env.PROD
    ? 'https://mamaplusbackend-production.up.railway.app'
    : '/api')
).replace(/\/+$/, '');
const TOKEN_KEY = 'mama_plus_access_token';

export { API_BASE_URL };

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface PatientProfileResponse extends MotherProfile {
  email: string;
  address: string;
}

export interface PatientProfileUpdateRequest {
  fullName?: string;
  age?: number;
  phoneNumber?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  dueDate?: string;
  gravida?: number;
  para?: number;
  bloodType?: string;
  allergies?: string[];
  medicalConditions?: string[];
}

export interface PatientRegistrationDetails {
  phoneNumber?: string;
  age?: number;
  dueDate?: string;
  gestationWeek?: number;
  gravida?: number;
  para?: number;
  bloodType?: string;
  allergies?: string[];
  medicalConditions?: string[];
}

export interface BackendUser {
  user_id: number;
  username: string;
  email: string;
  role: 'patient' | 'nurse' | 'admin';
  is_active: boolean;
  created_at: string;
  profile_picture?: string | null;
}

export interface UserProfileUpdateRequest {
  username?: string;
  email?: string;
  profile_picture?: string | null;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  targetType: string | null;
  targetId: number | null;
  createdAt: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

function numericId(value: string, prefix: string): string {
  const id = value.startsWith(`${prefix}-`) ? value.slice(prefix.length + 1) : value;
  if (!/^\d+$/.test(id)) {
    throw new Error(`Cannot use local demo ID "${value}" with the backend.`);
  }
  return id;
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (authenticated) {
    const token = getToken();

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const responseText = await response.text();
  let data: unknown = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const errorDetail =
      typeof data === 'object' && data !== null && 'detail' in data
        ? data.detail
        : undefined;

    throw new ApiError(
      typeof errorDetail === 'string'
        ? errorDetail
        : `Request failed with status ${response.status}`,
      response.status
    );
  }

  return data as T;
}

export function loginUser(
  identifier: string,
  password: string
): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/users/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
}

export function requestPasswordReset(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/users/password-reset/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function confirmPasswordReset(
  token: string,
  password: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/users/password-reset/confirm', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
}

export function getCurrentUser(): Promise<BackendUser> {
  return apiRequest<BackendUser>('/users/me', {}, true);
}

export function updateMyProfile(
  updates: UserProfileUpdateRequest
): Promise<BackendUser> {
  return apiRequest<BackendUser>('/users/me', {
    method: 'PUT',
    body: JSON.stringify(updates),
  }, true);
}

export function registerPatient(
  username: string,
  fullName: string,
  email: string,
  password: string,
  details: PatientRegistrationDetails = {}
): Promise<BackendUser> {
  return apiRequest<BackendUser>('/users/register', {
    method: 'POST',
    body: JSON.stringify({ username, fullName, email, password, ...details }),
  });
}

export function getPatientProfile(): Promise<PatientProfileResponse> {
  return apiRequest<PatientProfileResponse>('/patients/me/profile', {}, true);
}

export function updatePatientProfile(
  updates: PatientProfileUpdateRequest
): Promise<PatientProfileResponse> {
  return apiRequest<PatientProfileResponse>('/patients/me/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  }, true);
}

export function updateBackendPatientProfile(
  patientId: string,
  updates: PatientProfileUpdateRequest & { riskStatus?: string }
): Promise<PatientProfileResponse> {
  return apiRequest<PatientProfileResponse>(
    `/patients/${numericId(patientId, 'patient')}/profile`,
    { method: 'PATCH', body: JSON.stringify(updates) },
    true
  );
}

export function getPatients(): Promise<PatientProfileResponse[]> {
  return apiRequest<PatientProfileResponse[]>('/patients', {}, true);
}

export function getSymptoms(patientId?: string): Promise<SymptomLog[]> {
  const query = patientId
    ? `?patient_id=${numericId(patientId, 'patient')}`
    : '';
  return apiRequest<SymptomLog[]>(`/symptoms${query}`, {}, true);
}

export function createSymptom(
  symptom: Omit<SymptomLog, 'id' | 'timestamp' | 'reviewedByNurse'>
): Promise<SymptomLog> {
  return apiRequest<SymptomLog>('/symptoms', {
    method: 'POST',
    body: JSON.stringify(symptom),
  }, true);
}

export function reviewSymptom(
  symptomId: string,
  note: string
): Promise<SymptomLog> {
  return apiRequest<SymptomLog>(
    `/symptoms/${numericId(symptomId, 'sym')}/review`,
    { method: 'PATCH', body: JSON.stringify({ note }) },
    true
  );
}

export function getAppointments(patientId?: string): Promise<Appointment[]> {
  const query = patientId
    ? `?patient_id=${numericId(patientId, 'patient')}`
    : '';
  return apiRequest<Appointment[]>(`/appointments${query}`, {}, true);
}

export function createAppointment(
  appointment: Omit<Appointment, 'id'>,
  patientId?: string
): Promise<Appointment> {
  return apiRequest<Appointment>('/appointments', {
    method: 'POST',
    body: JSON.stringify({
      title: appointment.title,
      appointmentType: appointment.type,
      date: appointment.date,
      time: appointment.time,
      facility: appointment.facility,
      providerName: appointment.providerName,
      status: appointment.status,
      notes: appointment.notes,
      followUpInstructions: appointment.followUpInstructions,
      patientId: patientId ? numericId(patientId, 'patient') : undefined,
    }),
  }, true);
}

export function updateAppointment(
  appointmentId: string,
  updates: Partial<Appointment>
): Promise<Appointment> {
  return apiRequest<Appointment>(
    `/appointments/${numericId(appointmentId, 'apt')}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        title: updates.title,
        appointmentType: updates.type,
        date: updates.date,
        time: updates.time,
        facility: updates.facility,
        providerName: updates.providerName,
        status: updates.status,
        notes: updates.notes,
        followUpInstructions: updates.followUpInstructions,
      }),
    },
    true
  );
}

export function getMessages(patientId?: string): Promise<Message[]> {
  const query = patientId
    ? `?patient_id=${numericId(patientId, 'patient')}`
    : '';
  return apiRequest<Message[]>(`/messages${query}`, {}, true);
}

export function sendClinicalMessage(
  content: string,
  isUrgent = false,
  patientId?: string,
  isAudio = false,
  audioDuration?: string
): Promise<Message> {
  return apiRequest<Message>('/messages', {
    method: 'POST',
    body: JSON.stringify({
      content,
      isUrgent,
      isAudio,
      audioDuration,
      patientId: patientId ? numericId(patientId, 'patient') : undefined,
    }),
  }, true);
}

export function markClinicalMessageRead(messageId: string): Promise<void> {
  return apiRequest<void>(
    `/messages/${numericId(messageId, 'msg')}/read`,
    { method: 'PATCH' },
    true
  );
}

export function getNotifications(): Promise<AppNotification[]> {
  return apiRequest<AppNotification[]>('/notifications', {}, true);
}

export function markNotificationRead(
  notificationId: string
): Promise<AppNotification> {
  return apiRequest<AppNotification>(
    `/notifications/${numericId(notificationId, 'notification')}/read`,
    { method: 'PATCH' },
    true
  );
}

export function getMedications(patientId?: string): Promise<Medication[]> {
  const query = patientId
    ? `?patient_id=${numericId(patientId, 'patient')}`
    : '';
  return apiRequest<Medication[]>(`/medications${query}`, {}, true);
}

export function assignMedication(
  patientId: string,
  medication: Omit<Medication, 'id' | 'takenToday' | 'streakDays'>
): Promise<Medication> {
  return apiRequest<Medication>(
    `/patients/${numericId(patientId, 'patient')}/medications`,
    { method: 'POST', body: JSON.stringify(medication) },
    true
  );
}

export function updateMedication(
  medicationId: string,
  updates: Partial<Pick<
    Medication,
    'name' | 'dosage' | 'frequency' | 'timeOfDay' | 'purpose' | 'safetyCategory'
  >>
): Promise<Medication> {
  return apiRequest<Medication>(
    `/medications/${numericId(medicationId, 'med')}`,
    { method: 'PATCH', body: JSON.stringify(updates) },
    true
  );
}

export function updateMedicationDose(
  medicationId: string,
  doseIndex: number,
  taken: boolean
): Promise<Medication> {
  return apiRequest<Medication>(
    `/medications/${numericId(medicationId, 'med')}/dose`,
    { method: 'PATCH', body: JSON.stringify({ doseIndex, taken }) },
    true
  );
}

export function getNurseAlerts(): Promise<NurseAlert[]> {
  return apiRequest<NurseAlert[]>('/alerts', {}, true);
}

export function updateNurseAlert(
  alertId: string,
  updates: Partial<Pick<NurseAlert, 'isRead' | 'isResolved'>>
): Promise<NurseAlert> {
  return apiRequest<NurseAlert>(
    `/alerts/${numericId(alertId, 'alt')}`,
    { method: 'PATCH', body: JSON.stringify(updates) },
    true
  );
}

export function createEmergencyAlert(notes?: string): Promise<void> {
  return apiRequest<void>('/emergency-alerts', {
    method: 'POST',
    body: JSON.stringify({ notes }),
  }, true);
}

export function createKickSession(
  session: Omit<KickSession, 'id'>
): Promise<KickSession> {
  return apiRequest<KickSession>('/kick-sessions', {
    method: 'POST',
    body: JSON.stringify(session),
  }, true);
}

export function getKickSessions(): Promise<KickSession[]> {
  return apiRequest<KickSession[]>('/kick-sessions', {}, true);
}

export function createContraction(
  durationSeconds: number,
  intervalMinutes: number,
  intensity: ContractionLog['intensity']
): Promise<ContractionLog> {
  return apiRequest<ContractionLog>('/contractions', {
    method: 'POST',
    body: JSON.stringify({ durationSeconds, intervalMinutes, intensity }),
  }, true);
}

export function getContractions(): Promise<ContractionLog[]> {
  return apiRequest<ContractionLog[]>('/contractions', {}, true);
}

export function getFacilities(): Promise<HealthcareFacility[]> {
  return apiRequest<HealthcareFacility[]>('/facilities', {}, true);
}

export function createBackendFacility(
  facility: Omit<HealthcareFacility, 'id'>
): Promise<HealthcareFacility> {
  return apiRequest<HealthcareFacility>('/facilities', {
    method: 'POST',
    body: JSON.stringify({
      name: facility.name,
      address: facility.address,
      phone: facility.emergencyHotline,
      distanceKm: facility.distanceKm,
      estimatedDriveTimeMins: facility.estimatedDriveTimeMins,
      emergencyHotline: facility.emergencyHotline,
      maternityBedsAvailable: facility.maternityBedsAvailable,
      hasNicUnit: facility.hasNicUnit,
      open24Hours: facility.open24Hours,
    }),
  }, true);
}

export function updateBackendFacility(
  facilityId: string,
  updates: Partial<HealthcareFacility>
): Promise<HealthcareFacility> {
  return apiRequest<HealthcareFacility>(
    `/facilities/${numericId(facilityId, 'facility')}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        address: updates.address,
        emergencyHotline: updates.emergencyHotline,
        maternityBedsAvailable: updates.maternityBedsAvailable,
        hasNicUnit: updates.hasNicUnit,
        open24Hours: updates.open24Hours,
        distanceKm: updates.distanceKm,
        estimatedDriveTimeMins: updates.estimatedDriveTimeMins,
      }),
    },
    true
  );
}

export function getNurses(): Promise<Nurse[]> {
  return apiRequest<Nurse[]>('/nurses', {}, true);
}

export function getEducationalArticles(): Promise<EducationalArticle[]> {
  return apiRequest<EducationalArticle[]>('/articles', {}, true);
}

export function createEducationalArticle(
  article: Omit<EducationalArticle, 'id'>
): Promise<EducationalArticle> {
  return apiRequest<EducationalArticle>('/articles', {
    method: 'POST',
    body: JSON.stringify(article),
  }, true);
}

export function updateEducationalArticle(
  articleId: string,
  updates: Partial<EducationalArticle>
): Promise<EducationalArticle> {
  return apiRequest<EducationalArticle>(
    `/articles/${numericId(articleId, 'art')}`,
    { method: 'PATCH', body: JSON.stringify(updates) },
    true
  );
}

export function deleteEducationalArticle(articleId: string): Promise<void> {
  return apiRequest<void>(
    `/articles/${numericId(articleId, 'art')}`,
    { method: 'DELETE' },
    true
  );
}

export function getKnowledgeRules(): Promise<AiKnowledgeRule[]> {
  return apiRequest<AiKnowledgeRule[]>('/admin/knowledge-rules', {}, true);
}

export function createKnowledgeRule(
  rule: Omit<AiKnowledgeRule, 'id' | 'updatedAt'>
): Promise<AiKnowledgeRule> {
  return apiRequest<AiKnowledgeRule>('/admin/knowledge-rules', {
    method: 'POST',
    body: JSON.stringify(rule),
  }, true);
}

export function updateKnowledgeRule(
  ruleId: string,
  updates: Partial<AiKnowledgeRule>
): Promise<AiKnowledgeRule> {
  return apiRequest<AiKnowledgeRule>(
    `/admin/knowledge-rules/${numericId(ruleId, 'rule')}`,
    { method: 'PATCH', body: JSON.stringify(updates) },
    true
  );
}

export function getAiAuditLogs(): Promise<AiAuditLog[]> {
  return apiRequest<AiAuditLog[]>('/admin/ai-audits', {}, true);
}

export function createAiAuditLog(
  audit: Omit<AiAuditLog, 'id' | 'timestamp' | 'motherId' | 'motherName' | 'status'>
): Promise<AiAuditLog> {
  return apiRequest<AiAuditLog>('/ai-audits', {
    method: 'POST',
    body: JSON.stringify({
      gestationWeek: audit.gestationWeek,
      prompt: audit.prompt,
      responseSummary: audit.aiResponseSummary,
      nonDiagnosticScore: audit.nonDiagnosticScore,
      redFlagDetected: audit.redFlagDetected,
    }),
  }, true);
}

export function updateAiAuditLog(
  auditId: string,
  status: AiAuditLog['status']
): Promise<void> {
  return apiRequest<void>(
    `/admin/ai-audits/${numericId(auditId, 'audit')}`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
    true
  );
}

export function createSystemActivity(
  activity: Pick<SystemActivityLog, 'actionType' | 'description'>
): Promise<SystemActivityLog> {
  return apiRequest<SystemActivityLog>('/system/activity', {
    method: 'POST',
    body: JSON.stringify({
      actionType: activity.actionType,
      description: activity.description,
    }),
  }, true);
}

export function getSystemActivity(): Promise<SystemActivityLog[]> {
  return apiRequest<SystemActivityLog[]>('/admin/activity', {}, true);
}

export function createAdminReport(): Promise<AdminReport> {
  return apiRequest<AdminReport>('/admin/reports', {
    method: 'POST',
    body: JSON.stringify({ title: 'MAMA+ Administrative & Clinical Triage Operational Report' }),
  }, true);
}

export function getAdminReports(): Promise<AdminReport[]> {
  return apiRequest<AdminReport[]>('/admin/reports', {}, true);
}

export function assignNurse(
  patientId: string,
  nurseId: string,
  facilityId?: string
): Promise<PatientProfileResponse> {
  return apiRequest<PatientProfileResponse>(
    `/patients/${numericId(patientId, 'patient')}/nurse`,
    {
      method: 'PUT',
      body: JSON.stringify({
        nurseId: Number(numericId(nurseId, 'nurse')),
        facilityId: facilityId ? Number(numericId(facilityId, 'facility')) : undefined,
      }),
    },
    true
  );
}

export function getAdminUsers(): Promise<BackendUser[]> {
  return apiRequest<BackendUser[]>('/admin/users', {}, true);
}

export function createAdminUser(user: {
  username: string;
  fullName?: string;
  email: string;
  password: string;
  role: 'patient' | 'nurse' | 'admin';
  phoneNumber?: string;
  department?: string;
  facilityId?: number;
  professionalRegistrationNumber?: string;
  gestationWeek?: number;
  assignedNurseId?: number;
  age?: number;
  dueDate?: string;
  gravida?: number;
  para?: number;
  bloodType?: string;
  allergies?: string[];
  medicalConditions?: string[];
}): Promise<BackendUser> {
  return apiRequest<BackendUser>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(user),
  }, true);
}

export function updateBackendUser(
  userId: string,
  updates: { username?: string; email?: string; is_active?: boolean }
): Promise<BackendUser> {
  return apiRequest<BackendUser>(
    `/admin/users/${numericId(userId, 'usr')}`,
    { method: 'PATCH', body: JSON.stringify(updates) },
    true
  );
}
