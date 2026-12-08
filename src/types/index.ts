export type UserRole = 'admin' | 'nurse' | 'mother';
export type Role = UserRole | 'evaluation';

export type RiskLevel = 'routine' | 'monitor' | 'urgent_consult' | 'emergency';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'active' | 'deactivated';
  avatar: string;
  phone: string;
  createdAt: string;
  lastLogin?: string;
  // Role-specific fields
  assignedNurseId?: string; // for mother
  assignedNurseName?: string;
  assignedFacilityId?: string;
  assignedFacilityName?: string;
  licenseNumber?: string; // for nurse
  department?: string; // for nurse
  dutyHours?: string; // for nurse
  gestationWeek?: number; // for mother
}

export interface MotherProfile {
  id: string;
  userId?: string;
  avatar?: string;
  name: string;
  age: number;
  phone: string;
  dueDate: string;
  gestationWeek: number;
  gestationRecordedWeek?: number;
  gestationRecordedOn?: string | null;
  gravida: number; // number of pregnancies
  para: number; // number of births
  bloodType: string;
  assignedNurseId: string;
  assignedNurseName?: string;
  assignedFacility: string;
  riskStatus: 'low' | 'moderate' | 'high';
  allergies: string[];
  medicalConditions: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  postpartumStatus?: {
    isPostpartum: boolean;
    babyBirthDate?: string;
    babyGender?: 'boy' | 'girl' | 'prefer_not_to_say';
    babyName?: string;
    monthPostpartum?: number; // 1 to 9 months
  };
}

export interface NurseAlert {
  id: string;
  patientId: string;
  patientName: string;
  type: 'red_flag_symptom' | 'missed_medication' | 'appointment_issue' | 'support_request';
  urgency: 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  isRead: boolean;
  isResolved: boolean;
}

export interface AiKnowledgeRule {
  id: string;
  category: 'clinical_protocol' | 'danger_sign' | 'nutrition' | 'non_diagnostic' | 'who_guideline';
  title: string;
  guideline: string;
  evidenceSource: string;
  isActive: boolean;
  isRedFlagTrigger: boolean;
  updatedAt: string;
}

export interface AiAuditLog {
  id: string;
  timestamp: string;
  motherId: string;
  motherName: string;
  gestationWeek: number;
  prompt: string;
  aiResponseSummary: string;
  nonDiagnosticScore: number; // e.g. 100%
  redFlagDetected: boolean;
  status: 'safe' | 'flagged' | 'reviewed';
}

export interface SystemActivityLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  actionType: 'login' | 'user_created' | 'user_status_changed' | 'symptom_logged' | 'appointment_scheduled' | 'nurse_review' | 'emergency_sos' | 'content_updated';
  description: string;
}

export interface AdminReport {
  id: string;
  title: string;
  generatedAt: string;
  period: string;
  totalMothers: number;
  highRiskCount: number;
  totalAppointments: number;
  symptomsLogged: number;
  averageResponseTimeMinutes: number;
  medicationAdherenceRate: number;
  aiQueriesAuditCount: number;
  safetyScore: number;
}

export interface SymptomLog {
  id: string;
  timestamp: string;
  symptomName: string;
  category: 'digestive' | 'pain' | 'neurological' | 'respiratory' | 'fetal' | 'bleeding' | 'systemic' | 'other';
  severity: 'mild' | 'moderate' | 'severe';
  notes: string;
  gestationWeek: number;
  aiAssessment?: {
    riskCategory: RiskLevel;
    explanation: string;
    safeReliefTips: string[];
    whenToContactClinic: string;
    suggestedNurseQuestions: string[];
  };
  reviewedByNurse: boolean;
  nurseReviewNote?: string;
  reviewedAt?: string;
}

export interface Appointment {
  id: string;
  title: string;
  type: 'anc_visit' | 'ultrasound' | 'lab_test' | 'postnatal_checkup' | 'specialist';
  date: string;
  time: string;
  facility: string;
  providerName: string;
  status: 'upcoming' | 'completed' | 'cancelled' | 'rescheduled' | 'missed';
  notes?: string;
  followUpInstructions?: string;
  recommendedWeek?: number; // e.g. WHO ANC 1-8 week milestone
  isWhoMandatory?: boolean;
}

export interface Medication {
  id: string;
  patientId?: string;
  name: string;
  dosage: string;
  frequency: string;
  timeOfDay: string[]; // e.g., ['08:00', '20:00']
  purpose: string;
  safetyCategory: 'A' | 'B' | 'C';
  takenToday: boolean[]; // tracks each dose for today
  lastTakenDate?: string;
  streakDays: number;
}

export interface KickSession {
  id: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  kickCount: number; // standard: reach 10 kicks
  notes?: string;
}

export interface ContractionLog {
  id: string;
  startTime: string;
  durationSeconds: number;
  intervalMinutes: number;
  intensity: 'mild' | 'moderate' | 'strong';
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'mother' | 'nurse' | 'system';
  content: string;
  timestamp: string;
  isUrgent?: boolean;
  isAudio?: boolean;
  audioDuration?: string;
  read: boolean;
}

export interface Nurse {
  id: string;
  userId?: number;
  name: string;
  title: string;
  facility: string;
  department: string;
  phone: string;
  avatar: string;
  isOnline: boolean;
  dutyHours: string;
  activePatientsCount: number;
}

export interface HealthcareFacility {
  id: string;
  name: string;
  distanceKm: number;
  estimatedDriveTimeMins: number;
  emergencyHotline: string;
  address: string;
  maternityBedsAvailable: number;
  hasNicUnit: boolean;
  open24Hours: boolean;
}

export interface EducationalArticle {
  id: string;
  title: string;
  category: 'danger_signs' | 'nutrition' | 'labor_prep' | 'mental_health' | 'postpartum_9months' | 'baby_care';
  readTime: string;
  summary: string;
  content: string[];
  keyTakeaways: string[];
  evidenceSource: string; // e.g. "WHO Maternal Health Guidelines 2024"
  dangerSign?: boolean;
}

export interface EvaluationMetric {
  id: string;
  category: 'usability' | 'task_completion' | 'information_accuracy' | 'access_time';
  name: string;
  target: string;
  actual: string;
  status: 'met' | 'exceeds' | 'attention';
  benchmarkComparison: string;
  detail: string;
}
