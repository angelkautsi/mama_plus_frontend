import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  UserRole,
  Role,
  UserAccount,
  MotherProfile,
  Nurse,
  SymptomLog,
  Appointment,
  Medication,
  HealthcareFacility,
  EducationalArticle,
  EvaluationMetric,
  Message,
  KickSession,
  ContractionLog,
  NurseAlert,
  AiKnowledgeRule,
  AiAuditLog,
  SystemActivityLog,
  AdminReport
} from '../types';
import {
  initialUsers,
  initialNurse,
  initialNursesList,
  initialMotherProfile,
  otherPatientsInRoster,
  initialAppointments,
  initialMedications,
  initialSymptomLogs,
  initialFacilities,
  educationalArticles,
  initialEvaluationMetrics,
  initialNurseAlerts,
  initialAiKnowledgeRules,
  initialAiAuditLogs,
  initialSystemActivityLogs,
  initialAdminReports,
  HOSPITAL
} from '../data/mockData';
import { getCurrentGestationWeek } from '../utils/gestation';

import {
  assignNurse,
  createAppointment as createBackendAppointment,
  createAdminUser,
  createAdminReport as createBackendAdminReport,
  createAiAuditLog,
  createContraction,
  createBackendFacility,
  createEducationalArticle,
  createKnowledgeRule,
  createEmergencyAlert,
  createKickSession,
  assignMedication,
  createSystemActivity,
  createSymptom as createBackendSymptom,
  deleteEducationalArticle,
  getAdminUsers,
  getAdminReports,
  getAiAuditLogs,
  getAppointments,
  getContractions,
  getCurrentUser,
  getEducationalArticles,
  getFacilities,
  getKnowledgeRules,
  getKickSessions,
  getMedications,
  getMessages,
  getNurseAlerts,
  getNurses,
  getPatientProfile,
  getPatients,
  getSymptoms,
  getSystemActivity,
  getToken,
  loginUser,
  reviewSymptom,
  saveToken,
  sendClinicalMessage,
  updateAppointment as updateBackendAppointment,
  updateBackendFacility,
  updateBackendPatientProfile,
  updateEducationalArticle,
  updateKnowledgeRule,
  updateAiAuditLog,
  updateMedicationDose,
  updateMedication as updateBackendMedication,
  updateNurseAlert,
  updatePatientProfile,
  updateBackendUser,
  updateMyProfile,
  clearToken,
  ApiError,
} from '../services/api';

import type {
  BackendUser,
  PatientProfileResponse,
  PatientProfileUpdateRequest,
} from '../services/api';

interface MaternalCareContextType {
  // Authentication & Authorization
  currentUser: UserAccount;
  isAuthenticated: boolean;
  updateCurrentUserAvatar: (avatar: string | null) => Promise<void>;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  switchPersona: (userId: string) => void;
  canAccessRole: (targetRole: UserRole) => boolean;

  // Active Role and Navigation
  role: Role;
  setRole: (role: Role) => void;
  activeMotherTab: string;
  setActiveMotherTab: (tab: string) => void;
  activeNurseModule: string;
  setActiveNurseModule: (module: string) => void;
  activeAdminModule: string;
  setActiveAdminModule: (module: string) => void;
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;

  // Data Stores
  users: UserAccount[];
  nursesList: Nurse[];
  nurse: Nurse;
  mother: MotherProfile;
  roster: MotherProfile[];
  symptoms: SymptomLog[];
  appointments: Appointment[];
  medications: Medication[];
  facilities: HealthcareFacility[];
  messages: Message[];
  kickSessions: KickSession[];
  contractionLogs: ContractionLog[];
  articles: EducationalArticle[];
  evaluationMetrics: EvaluationMetric[];
  nurseAlerts: NurseAlert[];
  aiKnowledgeRules: AiKnowledgeRule[];
  aiAuditLogs: AiAuditLog[];
  activityLogs: SystemActivityLog[];
  adminReports: AdminReport[];

  // IT Admin Actions
  createUser: (userData: Omit<UserAccount, 'id' | 'createdAt'> & {
    password?: string;
    age?: number;
    dueDate?: string;
    gravida?: number;
    para?: number;
    bloodType?: string;
    allergies?: string[];
    medicalConditions?: string[];
  }) => void;
  updateUser: (userId: string, updates: Partial<UserAccount>) => void;
  toggleUserStatus: (userId: string) => void;
  registerNurse: (nurseData: Omit<Nurse, 'id' | 'activePatientsCount'> & {
    email?: string;
    password?: string;
  }) => Promise<void>;
  assignNurseToPatient: (patientId: string, nurseId: string) => void;
  updateFacility: (facilityId: string, updates: Partial<HealthcareFacility>) => Promise<void>;
  addArticle: (articleData: Omit<EducationalArticle, 'id'>) => Promise<void>;
  updateArticle: (articleId: string, updates: Partial<EducationalArticle>) => Promise<void>;
  deleteArticle: (articleId: string) => Promise<void>;
  toggleKnowledgeRule: (ruleId: string) => Promise<void>;
  addKnowledgeRule: (ruleData: Omit<AiKnowledgeRule, 'id' | 'updatedAt'>) => Promise<void>;
  flagAuditLog: (logId: string, status: 'safe' | 'flagged' | 'reviewed') => Promise<void>;
  recordAiAudit: (
    audit: Pick<AiAuditLog, 'gestationWeek' | 'prompt' | 'aiResponseSummary' | 'nonDiagnosticScore' | 'redFlagDetected'>
  ) => Promise<void>;
  generateAdminReport: () => Promise<AdminReport>;

  // Nurse Dashboard Actions
  nurseReviewSymptom: (symptomId: string, note: string) => Promise<void>;
  nurseCreateAppointment: (
    appointmentData: Omit<Appointment, 'id'>,
    patientId: string
  ) => Promise<void>;
  nurseUpdateAppointment: (appointmentId: string, updates: Partial<Appointment>) => Promise<void>;
  nurseSendPatientMessage: (patientId: string, text: string, isUrgent?: boolean) => Promise<void>;
  loadNursePatientMessages: (patientId: string) => Promise<void>;
  nurseUpdatePatientProfile: (patientId: string, updates: Partial<MotherProfile>) => Promise<void>;
  nurseAddMedication: (
    patientId: string,
    medication: Omit<Medication, 'id' | 'takenToday' | 'streakDays'>
  ) => Promise<void>;
  nurseUpdateMedication: (
    medicationId: string,
    updates: Partial<Pick<
      Medication,
      'name' | 'dosage' | 'frequency' | 'timeOfDay' | 'purpose' | 'safetyCategory'
    >>
  ) => Promise<void>;
  markAlertResolved: (alertId: string) => Promise<void>;
  markAlertRead: (alertId: string) => Promise<void>;

  // Mother Dashboard Actions
  refreshClinicalStatus: () => Promise<void>;
  addSymptom: (symptom: Omit<SymptomLog, 'id' | 'timestamp' | 'reviewedByNurse'>) => Promise<SymptomLog>;
  toggleMedicationDose: (medId: string, doseIndex: number) => Promise<void>;
  addAppointment: (apt: Omit<Appointment, 'id'>) => Promise<void>;
  updateAppointmentStatus: (aptId: string, status: Appointment['status']) => Promise<void>;
  sendMessage: (content: string, isUrgent?: boolean, isAudio?: boolean) => Promise<void>;
  logKickSession: (session: Omit<KickSession, 'id'>) => Promise<void>;
  addContraction: (durationSeconds: number, intervalMinutes: number, intensity: ContractionLog['intensity']) => Promise<void>;
  triggerEmergencyAlert: (notes?: string) => Promise<void>;
  updateMotherProfile: (updates: Partial<MotherProfile>) => Promise<void>;

  // Evaluation & System State
  completedEvaluationTasks: Record<string, boolean>;
  markTaskComplete: (taskId: string) => void;
  emergencyAlertActive: boolean;
  clearEmergencyAlert: () => void;
  resetDemoData: () => void;
  logSystemActivity: (actionType: SystemActivityLog['actionType'], description: string) => void;
}

const mapBackendUser = (user: BackendUser): UserAccount => ({
  id: String(user.user_id),
  email: user.email,
  name: user.username,
  role: user.role === 'patient' ? 'mother' : user.role,
  status: user.is_active ? 'active' : 'deactivated',
  avatar: user.profile_picture || '',
  phone: '',
  createdAt: user.created_at,
});

const mapBackendProfile = (profile: PatientProfileResponse): MotherProfile => ({
  id: profile.id,
  userId: profile.userId,
  avatar: profile.avatar || '',
  name: profile.name,
  age: profile.age,
  phone: profile.phone,
  dueDate: profile.dueDate,
  gestationWeek: profile.gestationWeek,
  gestationRecordedWeek: profile.gestationRecordedWeek ?? undefined,
  gestationRecordedOn: profile.gestationRecordedOn,
  gravida: profile.gravida,
  para: profile.para,
  bloodType: profile.bloodType,
  assignedNurseId: profile.assignedNurseId,
  assignedNurseName: profile.assignedNurseName,
  assignedFacility: profile.assignedFacility,
  riskStatus: profile.riskStatus,
  allergies: profile.allergies,
  medicalConditions: profile.medicalConditions,
  emergencyContact: profile.emergencyContact,
});

const unassignedNurse: Nurse = {
  id: '',
  name: 'Care team not assigned',
  title: 'Maternal care team',
  facility: '',
  department: '',
  phone: '',
  avatar: '',
  isOnline: false,
  dutyHours: '',
  activePatientsCount: 0,
};

const emptyPatientProfile = (): MotherProfile => ({
  id: '',
  name: '',
  age: 0,
  phone: '',
  dueDate: '',
  gestationWeek: 0,
  gravida: 0,
  para: 0,
  bloodType: '',
  assignedNurseId: '',
  assignedFacility: '',
  riskStatus: 'low',
  allergies: [],
  medicalConditions: [],
  emergencyContact: { name: '', relationship: '', phone: '' },
});

const MaternalCareContext = createContext<MaternalCareContextType | undefined>(undefined);

export const MaternalCareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. User & Authentication State
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('mama_users');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    const saved = localStorage.getItem('mama_current_user');
    return saved ? JSON.parse(saved) : initialUsers[3]; // Default to Amani Nduta (Pregnant Mother)
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Current active role based on user or explicit view mode
  const [role, setRoleState] = useState<Role>(() => {
    const saved = localStorage.getItem('mama_role') as Role;
    return saved || 'mother';
  });

  // Sub-modules navigation state
  const [activeMotherTab, setActiveMotherTab] = useState<string>('home');
  const [activeNurseModule, setActiveNurseModule] = useState<string>('dashboard');
  const [activeAdminModule, setActiveAdminModule] = useState<string>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('mother-01');
  const messageLoadSequence = useRef(0);
  const clinicalRefreshInFlight = useRef(false);
  const [emergencyAlertActive, setEmergencyAlertActive] = useState<boolean>(false);

  // Core Clinical Stores
  const [mother, setMother] = useState<MotherProfile>(() => {
    const saved = localStorage.getItem('mama_mother_profile');
    return saved ? JSON.parse(saved) : initialMotherProfile;
  });

  const [roster, setRoster] = useState<MotherProfile[]>(() => {
    const saved = localStorage.getItem('mama_roster');
    return saved ? JSON.parse(saved) : otherPatientsInRoster;
  });

  const [nursesList, setNursesList] = useState<Nurse[]>(() => {
    const saved = localStorage.getItem('mama_nurses_list');
    return saved ? JSON.parse(saved) : initialNursesList;
  });

  const [nurse, setNurse] = useState<Nurse>(initialNurse);

  const [symptoms, setSymptoms] = useState<SymptomLog[]>(() => {
    const saved = localStorage.getItem('mama_symptoms');
    return saved ? JSON.parse(saved) : initialSymptomLogs;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('mama_appointments');
    return saved ? JSON.parse(saved) : initialAppointments;
  });

  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem('mama_medications');
    return saved ? JSON.parse(saved) : initialMedications;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(`mama_messages:${currentUser.id}`);
    return saved ? JSON.parse(saved) : [];
  });
  const messageStorageOwner = useRef(currentUser.id);

  const [kickSessions, setKickSessions] = useState<KickSession[]>(() => {
    const saved = localStorage.getItem('mama_kick_sessions');
    return saved ? JSON.parse(saved) : [
      {
        id: 'kick-01',
        date: '2026-10-01',
        startTime: '03:15 PM',
        durationMinutes: 28,
        kickCount: 10,
        notes: 'Active kicking after drinking chilled orange juice.',
      },
      {
        id: 'kick-02',
        date: '2026-09-30',
        startTime: '08:30 PM',
        durationMinutes: 34,
        kickCount: 10,
        notes: 'Rhythmic rolls and strong kicks.',
      }
    ];
  });

  const [contractionLogs, setContractionLogs] = useState<ContractionLog[]>(() => {
    const saved = localStorage.getItem('mama_contractions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const updateGestationWeeks = () => {
      const updateProfile = (profile: MotherProfile): MotherProfile => {
        const gestationWeek = getCurrentGestationWeek(
          profile.gestationWeek,
          profile.gestationRecordedWeek,
          profile.gestationRecordedOn
        );
        return gestationWeek === profile.gestationWeek
          ? profile
          : { ...profile, gestationWeek };
      };
      setMother(updateProfile);
      setRoster(current => {
        let changed = false;
        const updated = current.map(profile => {
          const next = updateProfile(profile);
          if (next !== profile) changed = true;
          return next;
        });
        return changed ? updated : current;
      });
    };

    updateGestationWeeks();
    const intervalId = window.setInterval(updateGestationWeeks, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  // Single-hospital model: ignore any stale multi-facility data from previous versions
  const [facilities, setFacilities] = useState<HealthcareFacility[]>(() => {
    const saved = localStorage.getItem('mama_facilities');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as HealthcareFacility[];
        if (Array.isArray(parsed) && parsed.length === 1) return parsed;
      } catch { /* fall through to defaults */ }
    }
    return initialFacilities;
  });

  const [articles, setArticles] = useState<EducationalArticle[]>(() => {
    const saved = localStorage.getItem('mama_articles');
    return saved ? JSON.parse(saved) : educationalArticles;
  });

  const [evaluationMetrics] = useState<EvaluationMetric[]>(initialEvaluationMetrics);

  const [nurseAlerts, setNurseAlerts] = useState<NurseAlert[]>(() => {
    const saved = localStorage.getItem('mama_nurse_alerts');
    return saved ? JSON.parse(saved) : initialNurseAlerts;
  });

  const [aiKnowledgeRules, setAiKnowledgeRules] = useState<AiKnowledgeRule[]>(() => {
    const saved = localStorage.getItem('mama_ai_rules');
    return saved ? JSON.parse(saved) : initialAiKnowledgeRules;
  });

  const [aiAuditLogs, setAiAuditLogs] = useState<AiAuditLog[]>(() => {
    const saved = localStorage.getItem('mama_ai_audit_logs');
    return saved ? JSON.parse(saved) : initialAiAuditLogs;
  });

  const [activityLogs, setActivityLogs] = useState<SystemActivityLog[]>(() => {
    const saved = localStorage.getItem('mama_activity_logs');
    return saved ? JSON.parse(saved) : initialSystemActivityLogs;
  });

  const [adminReports, setAdminReports] = useState<AdminReport[]>(() => {
    const saved = localStorage.getItem('mama_admin_reports');
    return saved ? JSON.parse(saved) : initialAdminReports;
  });

  const [completedEvaluationTasks, setCompletedEvaluationTasks] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('mama_tasks');
    return saved ? JSON.parse(saved) : {
      'view_gestation': true,
      'log_symptom': true,
      'ask_ai': true,
      'contact_nurse': true,
      'medication_adherence': true,
      'emergency_access': true,
      'nurse_triage_review': true
    };
  });

  const hydrateBackendSession = async (backendUser: BackendUser) => {
    const frontendUser = mapBackendUser(backendUser);
    setCurrentUser(frontendUser);
    setRoleState(frontendUser.role);
    setIsAuthenticated(true);
    setUsers(prev => [
      frontendUser,
      ...prev.filter(user => user.id !== frontendUser.id),
    ]);

    const sharedData = await Promise.allSettled([
      getNurses(),
      getFacilities(),
      getEducationalArticles(),
    ]);
    const [nursesResult, facilitiesResult, articlesResult] = sharedData;
    const backendNurses = nursesResult.status === 'fulfilled'
      ? nursesResult.value
      : [];
    const loadedFacilities = facilitiesResult.status === 'fulfilled'
      ? facilitiesResult.value
      : [];
    const loadedArticles = articlesResult.status === 'fulfilled'
      ? articlesResult.value
      : [];
    const sharedFailures = sharedData.filter(
      result => result.status === 'rejected'
    );
    if (sharedFailures.length > 0) {
      console.error('Some shared patient portal data could not be loaded:', sharedFailures);
    }
    let backendFacilities = loadedFacilities;
    let backendArticles = loadedArticles;
    if (
      frontendUser.role === 'admin'
      && facilitiesResult.status === 'fulfilled'
      && backendFacilities.length === 0
    ) {
      try {
        const defaultFacility = initialFacilities[0];
        await createBackendFacility({
          name: defaultFacility.name,
          distanceKm: defaultFacility.distanceKm,
          estimatedDriveTimeMins: defaultFacility.estimatedDriveTimeMins,
          emergencyHotline: defaultFacility.emergencyHotline,
          address: defaultFacility.address,
          maternityBedsAvailable: defaultFacility.maternityBedsAvailable,
          hasNicUnit: defaultFacility.hasNicUnit,
          open24Hours: defaultFacility.open24Hours,
        });
        backendFacilities = await getFacilities();
      } catch (error) {
        reportBackendError('Initial facility setup', error);
      }
    }
    setNursesList(backendNurses);
    setFacilities(backendFacilities);
    setArticles(backendArticles);

    if (frontendUser.role === 'mother') {
      const profile = await getPatientProfile();
      const patientData = await Promise.allSettled([
        getSymptoms(),
        getAppointments(),
        getMedications(),
        getMessages(),
        getNurseAlerts(),
        getKickSessions(),
        getContractions(),
      ]);
      const [
        symptomsResult,
        appointmentsResult,
        medicationsResult,
        messagesResult,
        alertsResult,
        kickSessionsResult,
        contractionsResult,
      ] = patientData;
      const backendSymptoms = symptomsResult.status === 'fulfilled' ? symptomsResult.value : [];
      const backendAppointments = appointmentsResult.status === 'fulfilled' ? appointmentsResult.value : [];
      const backendMedications = medicationsResult.status === 'fulfilled' ? medicationsResult.value : [];
      const backendMessages = messagesResult.status === 'fulfilled' ? messagesResult.value : [];
      const backendAlerts = alertsResult.status === 'fulfilled' ? alertsResult.value : [];
      const backendKickSessions = kickSessionsResult.status === 'fulfilled' ? kickSessionsResult.value : [];
      const backendContractions = contractionsResult.status === 'fulfilled' ? contractionsResult.value : [];
      const patientDataFailures = patientData.filter(
        result => result.status === 'rejected'
      );
      if (patientDataFailures.length > 0) {
        console.error('Some patient records could not be loaded:', patientDataFailures);
      }
      const patientProfile = mapBackendProfile(profile);
      setMother(patientProfile);
      setNurse(
        backendNurses.find(item => item.id === patientProfile.assignedNurseId)
          || unassignedNurse
      );
      setRoster([patientProfile]);
      setSelectedPatientId(patientProfile.id);
      setSymptoms(backendSymptoms);
      setAppointments(backendAppointments);
      setMedications(backendMedications);
      setMessages(backendMessages);
      setNurseAlerts(backendAlerts);
      setKickSessions(backendKickSessions);
      setContractionLogs(backendContractions);
    } else {
      const staffData = await Promise.allSettled([
        getPatients(),
        getSymptoms(),
        getAppointments(),
        getNurseAlerts(),
        getMedications(),
      ]);
      const [
        patientsResult,
        symptomsResult,
        appointmentsResult,
        alertsResult,
        medicationsResult,
      ] = staffData;
      const backendPatients = patientsResult.status === 'fulfilled' ? patientsResult.value : [];
      const backendSymptoms = symptomsResult.status === 'fulfilled' ? symptomsResult.value : [];
      const backendAppointments = appointmentsResult.status === 'fulfilled' ? appointmentsResult.value : [];
      const backendAlerts = alertsResult.status === 'fulfilled' ? alertsResult.value : [];
      const backendMedications = medicationsResult.status === 'fulfilled' ? medicationsResult.value : [];
      const staffFailures = staffData.filter(result => result.status === 'rejected');
      if (staffFailures.length) {
        console.error('Some staff dashboard data could not be loaded:', staffFailures);
      }
      const patientProfiles = backendPatients.map(mapBackendProfile);
      setRoster(patientProfiles);
      setSymptoms(backendSymptoms);
      setAppointments(backendAppointments);
      setNurseAlerts(backendAlerts);
      setMedications(backendMedications);

      const selectedPatient = patientProfiles[0];
      setMother(selectedPatient || emptyPatientProfile());
      setNurse(unassignedNurse);
      if (selectedPatient) {
        setSelectedPatientId(selectedPatient.id);
        const assignedNurse = backendNurses.find(
          item => item.id === selectedPatient.assignedNurseId
        );
        if (assignedNurse) setNurse(assignedNurse);
        try {
          setMessages(await getMessages(selectedPatient.id));
        } catch (error) {
          console.error('The selected patient messages could not be loaded:', error);
          setMessages([]);
        }
      } else {
        setMessages([]);
      }

      if (frontendUser.role === 'nurse') {
        const signedInNurse = backendNurses.find(
          item => item.userId === backendUser.user_id
        );
        if (signedInNurse) setNurse(signedInNurse);
      } else {
        const adminData = await Promise.allSettled([
          getAdminUsers(),
          getKnowledgeRules(),
          getAiAuditLogs(),
          getSystemActivity(),
          getAdminReports(),
        ]);
        const [
          usersResult,
          knowledgeResult,
          auditsResult,
          activityResult,
          reportsResult,
        ] = adminData;
        const backendUsers = usersResult.status === 'fulfilled' ? usersResult.value : [];
        let backendKnowledgeRules = knowledgeResult.status === 'fulfilled' ? knowledgeResult.value : [];
        const backendAudits = auditsResult.status === 'fulfilled' ? auditsResult.value : [];
        const backendActivity = activityResult.status === 'fulfilled' ? activityResult.value : [];
        const backendReports = reportsResult.status === 'fulfilled' ? reportsResult.value : [];
        const adminFailures = adminData.filter(result => result.status === 'rejected');
        if (adminFailures.length) {
          console.error('Some administrator dashboard data could not be loaded:', adminFailures);
        }
        if (
          knowledgeResult.status === 'fulfilled'
          && backendKnowledgeRules.length === 0
        ) {
          for (const rule of initialAiKnowledgeRules) {
            await createKnowledgeRule(rule);
          }
          backendKnowledgeRules = await getKnowledgeRules();
        }
        if (
          articlesResult.status === 'fulfilled'
          && backendArticles.length === 0
        ) {
          for (const article of educationalArticles) {
            await createEducationalArticle(article);
          }
          backendArticles = await getEducationalArticles();
          setArticles(backendArticles);
        }
        if (usersResult.status === 'fulfilled') {
          setUsers(backendUsers.map(mapBackendUser));
        }
        setAiKnowledgeRules(backendKnowledgeRules);
        setAiAuditLogs(backendAudits);
        setActivityLogs(backendActivity);
        setAdminReports(backendReports);
      }
    }
  };

// Restore an existing backend session when the application starts
useEffect(() => {
  const token = getToken();

  if (!token) return;

  let cancelled = false;

  const restoreSession = async () => {
    let backendUser: BackendUser;
    try {
      backendUser = await getCurrentUser();
    } catch (error) {
      if (cancelled) return;

      if (error instanceof ApiError && error.status === 401) {
        clearToken();
        setIsAuthenticated(false);
      }
      console.error('Session validation failed:', error);
      return;
    }

    if (cancelled) return;
    const frontendUser = mapBackendUser(backendUser);
    setCurrentUser(frontendUser);
    setRoleState(frontendUser.role);
    setIsAuthenticated(true);
    try {
      await hydrateBackendSession(backendUser);
    } catch (error) {
      console.error('Session data hydration failed:', error);
    }
  };

  void restoreSession();

  return () => {
    cancelled = true;
  };
}, []);

  // LocalStorage Sync
  useEffect(() => {
    localStorage.setItem('mama_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('mama_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('mama_is_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('mama_role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('mama_mother_profile', JSON.stringify(mother));
  }, [mother]);

  useEffect(() => {
    localStorage.setItem('mama_roster', JSON.stringify(roster));
  }, [roster]);

  useEffect(() => {
    localStorage.setItem('mama_nurses_list', JSON.stringify(nursesList));
  }, [nursesList]);

  useEffect(() => {
    localStorage.setItem('mama_symptoms', JSON.stringify(symptoms));
  }, [symptoms]);

  useEffect(() => {
    localStorage.setItem('mama_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('mama_medications', JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    if (messageStorageOwner.current === currentUser.id) return;
    messageStorageOwner.current = currentUser.id;
    const saved = localStorage.getItem(`mama_messages:${currentUser.id}`);
    setMessages(saved ? JSON.parse(saved) : []);
  }, [currentUser.id]);

  useEffect(() => {
    if (currentUser.role !== 'nurse' && messageStorageOwner.current === currentUser.id) {
      localStorage.setItem(`mama_messages:${currentUser.id}`, JSON.stringify(messages));
    }
  }, [messages, currentUser.id, currentUser.role]);

  useEffect(() => {
    localStorage.setItem('mama_facilities', JSON.stringify(facilities));
  }, [facilities]);

  useEffect(() => {
    localStorage.setItem('mama_articles', JSON.stringify(articles));
  }, [articles]);

  useEffect(() => {
    localStorage.setItem('mama_nurse_alerts', JSON.stringify(nurseAlerts));
  }, [nurseAlerts]);

  useEffect(() => {
    localStorage.setItem('mama_ai_rules', JSON.stringify(aiKnowledgeRules));
  }, [aiKnowledgeRules]);

  useEffect(() => {
    localStorage.setItem('mama_ai_audit_logs', JSON.stringify(aiAuditLogs));
  }, [aiAuditLogs]);

  useEffect(() => {
    localStorage.setItem('mama_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('mama_admin_reports', JSON.stringify(adminReports));
  }, [adminReports]);

  useEffect(() => {
    localStorage.setItem('mama_kick_sessions', JSON.stringify(kickSessions));
  }, [kickSessions]);

  useEffect(() => {
    localStorage.setItem('mama_contractions', JSON.stringify(contractionLogs));
  }, [contractionLogs]);

  useEffect(() => {
    localStorage.setItem('mama_tasks', JSON.stringify(completedEvaluationTasks));
  }, [completedEvaluationTasks]);

  // System Activity Logger
  const logSystemActivity = (actionType: SystemActivityLog['actionType'], description: string) => {
    const newLog: SystemActivityLog = {
      id: `act-${Date.now()}`,
      timestamp: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      actionType,
      description,
    };
    setActivityLogs(prev => [newLog, ...prev]);
    if (getToken()) {
      void createSystemActivity({ actionType, description })
        .then(savedActivity => {
          setActivityLogs(prev => [
            savedActivity,
            ...prev.filter(item => item.id !== savedActivity.id),
          ]);
        })
        .catch(error => reportBackendError('Activity logging', error));
    }
  };

  const reportBackendError = (action: string, error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unexpected API error.';
    console.error(`${action} failed:`, error);
    window.alert(`${action} failed: ${message}`);
  };

  // Authentication & Switching

const login = async (
  email: string,
  password?: string
): Promise<boolean> => {
if (!password) {
  throw new Error('Please enter your password.');
}

  const tokenResponse = await loginUser(email, password);
  saveToken(tokenResponse.access_token);

  let backendUser: BackendUser;
  try {
    backendUser = await getCurrentUser();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearToken();
      setIsAuthenticated(false);
    }
    throw error;
  }

  const frontendUser = mapBackendUser(backendUser);
  setCurrentUser(frontendUser);
  setRoleState(frontendUser.role);
  setIsAuthenticated(true);
  try {
    await hydrateBackendSession(backendUser);
  } catch (error) {
    console.error('Signed-in session data could not be fully loaded:', error);
  }
  return true;
};

const logout = () => {
  clearToken();
  setIsAuthenticated(false);
  setRoleState('mother');
};

const updateCurrentUserAvatar = async (avatar: string | null): Promise<void> => {
  const updatedUser = getToken()
    ? mapBackendUser(await updateMyProfile({ profile_picture: avatar }))
    : { ...currentUser, avatar: avatar || '' };

  setCurrentUser(updatedUser);
  setUsers(prev => prev.map(user => (
    user.id === updatedUser.id ? updatedUser : user
  )));

  if (updatedUser.role === 'mother') {
    setMother(prev => ({ ...prev, avatar: updatedUser.avatar }));
    setRoster(prev => prev.map(patient => (
      patient.userId === updatedUser.id
        ? { ...patient, avatar: updatedUser.avatar }
        : patient
    )));
  }

  if (updatedUser.role === 'nurse') {
    setNurse(prev => (
      String(prev.userId) === updatedUser.id
        ? { ...prev, avatar: updatedUser.avatar }
        : prev
    ));
    setNursesList(prev => prev.map(item => (
      String(item.userId) === updatedUser.id
        ? { ...item, avatar: updatedUser.avatar }
        : item
    )));
  }
};

const switchPersona = (userId: string) => {
  // Persona switching is only allowed in the local demonstration mode
  if (getToken()) return;

  const target = users.find(u => u.id === userId);

  if (target) {
    setCurrentUser(target);
    setIsAuthenticated(true);
    setRoleState(target.role);

    logSystemActivity(
      'login',
      `Switched active session to ${target.name} (${target.role.toUpperCase()})`
    );
  }
};

const canAccessRole = (targetRole: UserRole): boolean => {
  if (!isAuthenticated) return false;

  if (currentUser.role === 'admin') return true;

  return currentUser.role === targetRole;
};

const setRole = (newRole: Role) => {
  // A real backend account cannot switch to another user's role
  if (getToken() && newRole !== currentUser.role) {
    return;
  }

  if (
    newRole !== 'evaluation' &&
    currentUser.role !== 'admin' &&
    currentUser.role !== newRole
  ) {
    return;
  }

  setRoleState(newRole);
};

  // IT Admin Actions
  const createUser = async (
    userData: Omit<UserAccount, 'id' | 'createdAt'> & {
      password?: string;
      age?: number;
      dueDate?: string;
      gravida?: number;
      para?: number;
      bloodType?: string;
      allergies?: string[];
      medicalConditions?: string[];
    }
  ) => {
    if (getToken()) {
      try {
        if (!userData.password) {
          throw new Error('A temporary password is required to create a backend account.');
        }
        const backendUser = await createAdminUser({
          username: userData.name,
          email: userData.email,
          password: userData.password,
          role: userData.role === 'mother' ? 'patient' : userData.role,
          phoneNumber: userData.phone,
          department: userData.department,
          facilityId: userData.assignedFacilityId
            ? Number(userData.assignedFacilityId.replace('facility-', ''))
            : undefined,
          gestationWeek: userData.gestationWeek,
          age: userData.age,
          dueDate: userData.dueDate || undefined,
          gravida: userData.gravida,
          para: userData.para,
          bloodType: userData.bloodType,
          allergies: userData.allergies,
          medicalConditions: userData.medicalConditions,
          assignedNurseId: userData.assignedNurseId
            ? Number(userData.assignedNurseId.replace('nurse-', ''))
            : undefined,
        });
        const createdUser = mapBackendUser(backendUser);
        setUsers(prev => [createdUser, ...prev]);
        if (createdUser.role === 'nurse') {
          const createdNurse = (await getNurses()).find(
            item => item.userId === backendUser.user_id
          );
          if (createdNurse) setNursesList(prev => [...prev, createdNurse]);
        }
        if (createdUser.role === 'mother') {
          const patientList = await getPatients();
          const profile = patientList.find(item => item.userId === createdUser.id);
          if (profile) setRoster(prev => [mapBackendProfile(profile), ...prev]);
        }
        logSystemActivity('user_created', `IT Admin created new ${createdUser.role} user: ${createdUser.name}`);
      } catch (error) {
        reportBackendError('User creation', error);
      }
      return;
    }
    const newId = `usr-${Date.now()}`;
    const newUser: UserAccount = {
      ...userData,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Never',
    };
    setUsers(prev => [newUser, ...prev]);

    // If mother, add to patient roster
    if (newUser.role === 'mother') {
      const newMother: MotherProfile = {
        id: `mother-${Date.now()}`,
        userId: newId,
        name: newUser.name,
        age: userData.age || 0,
        phone: newUser.phone,
        dueDate: userData.dueDate || '',
        gestationWeek: newUser.gestationWeek || 20,
        gravida: userData.gravida || 1,
        para: userData.para || 0,
        bloodType: userData.bloodType || '',
        assignedNurseId: newUser.assignedNurseId || 'nurse-01',
        assignedNurseName: newUser.assignedNurseName || 'Grace Mwangi, RN',
        assignedFacility: newUser.assignedFacilityName || 'St. Jude Maternal & Child Health Wing',
        riskStatus: 'low',
        allergies: userData.allergies || [],
        medicalConditions: userData.medicalConditions || [],
        emergencyContact: {
          name: 'Primary Contact',
          relationship: 'Family Member',
          phone: newUser.phone,
        }
      };
      setRoster(prev => [newMother, ...prev]);
    }

    // If nurse, add to nurses list
    if (newUser.role === 'nurse') {
      const newNurse: Nurse = {
        id: newId,
        name: newUser.name,
        title: newUser.department || 'Staff Midwife',
        facility: newUser.assignedFacilityName || 'St. Jude Maternal & Child Health Wing',
        department: newUser.department || 'Antenatal Care',
        phone: newUser.phone,
        avatar: newUser.avatar,
        isOnline: true,
        dutyHours: newUser.dutyHours || '08:00 - 17:00',
        activePatientsCount: 0,
      };
      setNursesList(prev => [...prev, newNurse]);
    }

    logSystemActivity('user_created', `IT Admin created new ${newUser.role} user: ${newUser.name}`);
  };

  const updateUser = async (userId: string, updates: Partial<UserAccount>) => {
    if (getToken()) {
      try {
        const savedUser = await updateBackendUser(userId, {
          username: updates.name,
          email: updates.email,
          is_active: updates.status
            ? updates.status === 'active'
            : undefined,
        });
        const updatedUser = mapBackendUser(savedUser);
        setUsers(prev => prev.map(user => user.id === userId ? updatedUser : user));
        logSystemActivity('content_updated', `IT Admin updated profile settings for user ID ${userId}`);
      } catch (error) {
        reportBackendError('User update', error);
      }
      return;
    }
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    logSystemActivity('content_updated', `IT Admin updated profile settings for user ID ${userId}`);
  };

  const toggleUserStatus = async (userId: string) => {
    if (getToken()) {
      const user = users.find(item => item.id === userId);
      if (!user) return;
      await updateUser(userId, {
        status: user.status === 'active' ? 'deactivated' : 'active',
      });
      return;
    }
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'active' ? 'deactivated' : 'active';
        logSystemActivity('user_status_changed', `IT Admin changed status of ${u.name} to ${nextStatus.toUpperCase()}`);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const registerNurse = async (
    nurseData: Omit<Nurse, 'id' | 'activePatientsCount'> & {
      email?: string;
      password?: string;
    }
  ) => {
    if (getToken()) {
      try {
        if (!nurseData.email || !nurseData.password) {
          throw new Error('Nurse email and initial password are required.');
        }
        const backendUser = await createAdminUser({
          username: nurseData.email.split('@')[0],
          email: nurseData.email,
          password: nurseData.password,
          role: 'nurse',
          phoneNumber: nurseData.phone,
          department: nurseData.department,
          facilityId: Number(facilities[0]?.id.replace('facility-', '')),
        });
        const createdNurse = (await getNurses()).find(
          item => item.userId === backendUser.user_id
        );
        if (!createdNurse) {
          throw new Error('The backend created the account but did not return its nurse profile.');
        }
        setNursesList(prev => [...prev, createdNurse]);
        setUsers(prev => [mapBackendUser(backendUser), ...prev]);
      } catch (error) {
        reportBackendError('Nurse registration', error);
      }
      return;
    }
    const newId = `nurse-${Date.now()}`;
    const newNurse: Nurse = {
      ...nurseData,
      id: newId,
      activePatientsCount: 0,
    };
    setNursesList(prev => [...prev, newNurse]);

    // Also register user account
    const nurseUser: UserAccount = {
      id: newId,
      name: nurseData.name,
      email: `${nurseData.name.toLowerCase().replace(/[^a-z]/g, '')}@mamaplus.health`,
      role: 'nurse',
      status: 'active',
      avatar: nurseData.avatar,
      phone: nurseData.phone,
      department: nurseData.department,
      assignedFacilityName: nurseData.facility,
      dutyHours: nurseData.dutyHours,
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Never',
    };
    setUsers(prev => [nurseUser, ...prev]);
    logSystemActivity('user_created', `Registered healthcare personnel: ${newNurse.name} (${newNurse.department})`);
  };

  const assignNurseToPatient = async (patientId: string, nurseId: string) => {
    if (getToken()) {
      try {
        const profile = await assignNurse(patientId, nurseId);
        const assignedProfile = mapBackendProfile(profile);
        setRoster(prev => prev.map(patient => patient.id === patientId ? assignedProfile : patient));
        if (mother.id === patientId) setMother(assignedProfile);
        logSystemActivity('content_updated', `Reassigned primary care nurse to ${profile.assignedNurseName} for patient ID ${patientId}`);
      } catch (error) {
        reportBackendError('Nurse assignment', error);
      }
      return;
    }
    const foundNurse = nursesList.find(n => n.id === nurseId) || nurse;
    setRoster(prev => prev.map(p => {
      if (p.id === patientId) {
        return {
          ...p,
          assignedNurseId: nurseId,
          assignedNurseName: foundNurse.name,
          assignedFacility: foundNurse.facility
        };
      }
      return p;
    }));

    if (mother.id === patientId) {
      setMother(prev => ({
        ...prev,
        assignedNurseId: nurseId,
        assignedNurseName: foundNurse.name,
        assignedFacility: foundNurse.facility
      }));
    }

    logSystemActivity('content_updated', `Reassigned primary care nurse to ${foundNurse.name} for patient ID ${patientId}`);
  };

  const updateFacility = async (facilityId: string, updates: Partial<HealthcareFacility>) => {
    if (getToken()) {
      try {
        const savedFacility = await updateBackendFacility(facilityId, updates);
        setFacilities(prev => prev.map(f => f.id === facilityId ? savedFacility : f));
        logSystemActivity('content_updated', `Updated facility information for ID ${facilityId}`);
      } catch (error) {
        reportBackendError('Facility update', error);
      }
      return;
    }
    setFacilities(prev => prev.map(f => f.id === facilityId ? { ...f, ...updates } : f));
    logSystemActivity('content_updated', `Updated facility information for ID ${facilityId}`);
  };

  const addArticle = async (articleData: Omit<EducationalArticle, 'id'>) => {
    if (getToken()) {
      try {
        const savedArticle = await createEducationalArticle(articleData);
        setArticles(prev => [savedArticle, ...prev]);
        logSystemActivity('content_updated', `Added maternal educational article: "${savedArticle.title}"`);
      } catch (error) {
        reportBackendError('Article creation', error);
      }
      return;
    }
    const newArt: EducationalArticle = {
      ...articleData,
      id: `art-${Date.now()}`,
    };
    setArticles(prev => [newArt, ...prev]);
    logSystemActivity('content_updated', `Added maternal educational article: "${newArt.title}"`);
  };

  const updateArticle = async (articleId: string, updates: Partial<EducationalArticle>) => {
    if (getToken()) {
      try {
        const savedArticle = await updateEducationalArticle(articleId, updates);
        setArticles(prev => prev.map(a => a.id === articleId ? savedArticle : a));
        logSystemActivity('content_updated', `Updated maternal educational content for article ID ${articleId}`);
      } catch (error) {
        reportBackendError('Article update', error);
      }
      return;
    }
    setArticles(prev => prev.map(a => a.id === articleId ? { ...a, ...updates } : a));
    logSystemActivity('content_updated', `Updated maternal educational content for article ID ${articleId}`);
  };

  const deleteArticle = async (articleId: string) => {
    if (getToken()) {
      try {
        await deleteEducationalArticle(articleId);
        setArticles(prev => prev.filter(a => a.id !== articleId));
        logSystemActivity('content_updated', `Deleted educational article ID ${articleId}`);
      } catch (error) {
        reportBackendError('Article deletion', error);
      }
      return;
    }
    setArticles(prev => prev.filter(a => a.id !== articleId));
    logSystemActivity('content_updated', `Deleted educational article ID ${articleId}`);
  };

  const toggleKnowledgeRule = async (ruleId: string) => {
    if (getToken()) {
      const rule = aiKnowledgeRules.find(item => item.id === ruleId);
      if (!rule) return;
      try {
        const savedRule = await updateKnowledgeRule(ruleId, {
          isActive: !rule.isActive,
        });
        setAiKnowledgeRules(prev => prev.map(
          item => item.id === ruleId ? savedRule : item
        ));
      } catch (error) {
        reportBackendError('Knowledge rule update', error);
      }
      return;
    }
    setAiKnowledgeRules(prev => prev.map(r => r.id === ruleId ? { ...r, isActive: !r.isActive } : r));
    logSystemActivity('content_updated', `Toggled AI knowledge base rule ID ${ruleId}`);
  };

  const addKnowledgeRule = async (ruleData: Omit<AiKnowledgeRule, 'id' | 'updatedAt'>) => {
    if (getToken()) {
      try {
        const savedRule = await createKnowledgeRule(ruleData);
        setAiKnowledgeRules(prev => [...prev, savedRule]);
        logSystemActivity('content_updated', `Added AI clinical guideline knowledge directive: "${savedRule.title}"`);
      } catch (error) {
        reportBackendError('Knowledge rule creation', error);
      }
      return;
    }
    const newRule: AiKnowledgeRule = {
      ...ruleData,
      id: `rule-${Date.now()}`,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setAiKnowledgeRules(prev => [...prev, newRule]);
    logSystemActivity('content_updated', `Added AI clinical guideline knowledge directive: "${newRule.title}"`);
  };

  const flagAuditLog = async (logId: string, status: 'safe' | 'flagged' | 'reviewed') => {
    if (getToken()) {
      try {
        await updateAiAuditLog(logId, status);
      } catch (error) {
        reportBackendError('AI audit review', error);
        return;
      }
    }
    setAiAuditLogs(prev => prev.map(l => l.id === logId ? { ...l, status } : l));
  };

  const recordAiAudit = async (
    audit: Pick<AiAuditLog, 'gestationWeek' | 'prompt' | 'aiResponseSummary' | 'nonDiagnosticScore' | 'redFlagDetected'>
  ) => {
    if (getToken()) {
      try {
        const savedAudit = await createAiAuditLog(audit);
        setAiAuditLogs(prev => [savedAudit, ...prev]);
      } catch (error) {
        reportBackendError('AI audit logging', error);
      }
      return;
    }

    setAiAuditLogs(prev => [{
      ...audit,
      id: `audit-local-${Date.now()}`,
      timestamp: new Date().toISOString(),
      motherId: currentUser.id,
      motherName: currentUser.name,
      status: audit.redFlagDetected ? 'flagged' : 'safe',
    }, ...prev]);
  };

  const generateAdminReport = async (): Promise<AdminReport> => {
    if (getToken()) {
      try {
        const report = await createBackendAdminReport();
        setAdminReports(prev => [report, ...prev]);
        logSystemActivity('content_updated', `Generated system administration report: ${report.title}`);
        return report;
      } catch (error) {
        reportBackendError('Report generation', error);
        throw error;
      }
    }
    const highRiskCount = roster.filter(p => p.riskStatus === 'high').length;
    const newReport: AdminReport = {
      id: `rep-${Date.now()}`,
      title: `MAMA+ Administrative & Clinical Triage Operational Report`,
      generatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      period: 'Active Real-Time Audit',
      totalMothers: roster.length,
      highRiskCount,
      totalAppointments: appointments.length,
      symptomsLogged: symptoms.length,
      averageResponseTimeMinutes: 3.4,
      medicationAdherenceRate: 94.2,
      aiQueriesAuditCount: aiAuditLogs.length,
      safetyScore: 99.8,
    };
    setAdminReports(prev => [newReport, ...prev]);
    logSystemActivity('content_updated', `Generated system administration report: ${newReport.title}`);
    return newReport;
  };

  // Nurse Dashboard Actions
  const loadNursePatientMessages = async (patientId: string) => {
    const requestSequence = ++messageLoadSequence.current;
    setMessages([]);
    if (!getToken()) {
      return;
    }
    try {
      const patientMessages = await getMessages(patientId);
      if (requestSequence === messageLoadSequence.current) {
        setMessages(patientMessages);
      }
    } catch (error) {
      if (requestSequence === messageLoadSequence.current) {
        setMessages([]);
      }
      reportBackendError('Patient message history', error);
      throw error;
    }
  };

  const nurseReviewSymptom = async (symptomId: string, note: string) => {
    if (getToken()) {
      try {
        await reviewSymptom(symptomId, note);
        const patientId = selectedPatientId || mother.id;
        const followUpMessage = `I have reviewed your logged symptom. Clinical note: "${note}". Please contact your care team if your symptoms worsen.`;
        const savedMessage = await sendClinicalMessage(
          followUpMessage,
          false,
          patientId
        );
        setMessages(prev => [...prev, savedMessage]);
        const [updatedSymptoms, updatedAlerts] = await Promise.all([
          getSymptoms(patientId),
          getNurseAlerts(),
        ]);
        setSymptoms(prev => prev.map(item => (
          item.id === symptomId
            ? updatedSymptoms.find(updated => updated.id === symptomId) || item
            : item
        )));
        setNurseAlerts(updatedAlerts);
        logSystemActivity(
          'nurse_review',
          `Nurse ${nurse.name} reviewed symptom ID ${symptomId} with clinical instruction.`
        );
        markTaskComplete('nurse_triage_review');
        return;
      } catch (error) {
        reportBackendError('Symptom review', error);
        return;
      }
    }
    const reviewedAt = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setSymptoms(prev => prev.map(s => {
      if (s.id === symptomId) {
        return {
          ...s,
          reviewedByNurse: true,
          nurseReviewNote: note,
          reviewedAt,
        };
      }
      return s;
    }));

    // Post follow-up message in chat
    const followUpMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: nurse.id,
      senderName: nurse.name,
      senderRole: 'nurse',
      content: `Hello mama, I have reviewed your logged symptom. Clinical note: "${note}". Keep me updated on how you feel.`,
      timestamp: 'Just now',
      read: false,
    };
    setMessages(prev => [...prev, followUpMsg]);

    // Mark matching nurse alert resolved
    setNurseAlerts(prev => prev.map(a => a.type === 'red_flag_symptom' ? { ...a, isResolved: true } : a));

    logSystemActivity('nurse_review', `Nurse ${nurse.name} reviewed symptom ID ${symptomId} with clinical instruction.`);
    markTaskComplete('nurse_triage_review');
  };

  const nurseUpdatePatientProfile = async (
    patientId: string,
    updates: Partial<MotherProfile>
  ) => {
    if (currentUser.role !== 'nurse' && currentUser.role !== 'admin') {
      throw new Error('Only clinical staff can update patient details.');
    }
    try {
      const savedProfile = await updateBackendPatientProfile(patientId, {
        fullName: updates.name,
        age: updates.age,
        phoneNumber: updates.phone,
        dueDate: updates.dueDate,
        gravida: updates.gravida,
        para: updates.para,
        bloodType: updates.bloodType,
        allergies: updates.allergies,
        medicalConditions: updates.medicalConditions,
        emergencyContactName: updates.emergencyContact?.name,
        emergencyContactPhone: updates.emergencyContact?.phone,
        riskStatus: updates.riskStatus,
      });
      const updatedProfile = mapBackendProfile(savedProfile);
      setRoster(prev => prev.map(patient => (
        patient.id === patientId ? updatedProfile : patient
      )));
      if (mother.id === patientId) setMother(updatedProfile);
    } catch (error) {
      reportBackendError('Patient clinical details update', error);
      throw error;
    }
  };

  const nurseCreateAppointment = async (
    appointmentData: Omit<Appointment, 'id'>,
    patientId: string
  ) => {
    if (getToken()) {
      try {
        const savedAppointment = await createBackendAppointment(
          appointmentData,
          patientId
        );
        setAppointments(prev => [savedAppointment, ...prev]);
        logSystemActivity(
          'appointment_scheduled',
          `Nurse scheduled appointment: ${savedAppointment.title} on ${savedAppointment.date}`
        );
      } catch (error) {
        reportBackendError('Appointment creation', error);
        throw error;
      }
      return;
    }
    const newApt: Appointment = {
      ...appointmentData,
      id: `apt-${Date.now()}`,
    };
    setAppointments(prev => [newApt, ...prev]);
    logSystemActivity('appointment_scheduled', `Nurse scheduled appointment: ${newApt.title} on ${newApt.date}`);
  };

  const nurseUpdateAppointment = async (appointmentId: string, updates: Partial<Appointment>) => {
    if (getToken()) {
      try {
        const savedAppointment = await updateBackendAppointment(appointmentId, updates);
        setAppointments(prev => prev.map(
          appointment => appointment.id === appointmentId ? savedAppointment : appointment
        ));
        logSystemActivity('content_updated', `Nurse updated appointment ID ${appointmentId}`);
      } catch (error) {
        reportBackendError('Appointment update', error);
        throw error;
      }
      return;
    }
    setAppointments(prev => prev.map(a => a.id === appointmentId ? { ...a, ...updates } : a));
    logSystemActivity('content_updated', `Nurse updated appointment ID ${appointmentId}`);
  };

  const nurseSendPatientMessage = async (patientId: string, text: string, isUrgent = false) => {
    if (getToken()) {
      const requestSequence = messageLoadSequence.current;
      try {
        const savedMessage = await sendClinicalMessage(text, isUrgent, patientId);
        if (
          selectedPatientId === patientId
          && requestSequence === messageLoadSequence.current
        ) {
          setMessages(prev => [...prev, savedMessage]);
        }
        logSystemActivity('content_updated', `Nurse sent direct follow-up message to patient ID ${patientId}`);
        markTaskComplete('nurse_triage_review');
      } catch (error) {
        reportBackendError('Message sending', error);
      }
      return;
    }
    const msg: Message = {
      id: `msg-${Date.now()}`,
      senderId: nurse.id,
      senderName: `${nurse.name} (Direct Care)`,
      senderRole: 'nurse',
      content: text,
      timestamp: 'Just now',
      isUrgent,
      read: false,
    };
    if (selectedPatientId === patientId) {
      setMessages(prev => [...prev, msg]);
    }
    logSystemActivity('content_updated', `Nurse sent direct follow-up message to patient ID ${patientId}`);
    markTaskComplete('nurse_triage_review');
  };

  const markAlertResolved = async (alertId: string) => {
    if (getToken()) {
      try {
        await updateNurseAlert(alertId, { isResolved: true });
      } catch (error) {
        reportBackendError('Alert update', error);
        return;
      }
    }
    setNurseAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isResolved: true } : a));
  };

  const markAlertRead = async (alertId: string) => {
    if (getToken()) {
      try {
        await updateNurseAlert(alertId, { isRead: true });
      } catch (error) {
        reportBackendError('Alert update', error);
        return;
      }
    }
    setNurseAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isRead: true } : a));
  };

  // Pull the latest triage status so a symptom resolved by the nurse is cleared
  // from the mother's overview without requiring a full page reload.
  const refreshClinicalStatus = React.useCallback(async () => {
    if (!getToken() || currentUser.role !== 'mother' || clinicalRefreshInFlight.current) {
      return;
    }
    clinicalRefreshInFlight.current = true;
    try {
      const [symptomsResult, alertsResult, messagesResult] = await Promise.allSettled([
        getSymptoms(),
        getNurseAlerts(),
        getMessages(),
      ]);
      if (symptomsResult.status === 'fulfilled') {
        const updated = symptomsResult.value;
        setSymptoms(prev => (
          JSON.stringify(prev) === JSON.stringify(updated) ? prev : updated
        ));
      }
      if (alertsResult.status === 'fulfilled') {
        const updated = alertsResult.value;
        setNurseAlerts(prev => (
          JSON.stringify(prev) === JSON.stringify(updated) ? prev : updated
        ));
      }
      if (messagesResult.status === 'fulfilled') {
        const updated = messagesResult.value;
        setMessages(prev => (
          JSON.stringify(prev) === JSON.stringify(updated) ? prev : updated
        ));
      }
    } catch (error) {
      // Background refresh failures are non-blocking; the next poll will retry.
      console.debug('Clinical status refresh skipped:', error);
    } finally {
      clinicalRefreshInFlight.current = false;
    }
  }, [currentUser.role]);

  // Mother Dashboard Actions
  const addSymptom = async (symptomData: Omit<SymptomLog, 'id' | 'timestamp' | 'reviewedByNurse'>): Promise<SymptomLog> => {
    const newId = `sym-${Date.now()}`;
    const timestamp = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    let aiAssessment = symptomData.aiAssessment;

    if (!aiAssessment) {
      try {
        const res = await fetch('/api/analyze-symptom', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            symptomName: symptomData.symptomName,
            severity: symptomData.severity,
            notes: symptomData.notes,
            gestationWeek: symptomData.gestationWeek,
          }),
        });
        if (res.ok) {
          aiAssessment = await res.json();
        }
      } catch (err) {
        console.error('Error fetching symptom evaluation:', err);
      }
    }

    let newLog: SymptomLog = {
      ...symptomData,
      id: newId,
      timestamp,
      reviewedByNurse: false,
      aiAssessment: aiAssessment || {
        riskCategory: symptomData.severity === 'severe' ? 'urgent_consult' : 'routine',
        explanation: 'Logged for clinical tracking and nurse continuity.',
        safeReliefTips: ['Rest comfortably on left side', 'Stay hydrated with warm water', 'Monitor for worsening signs'],
        whenToContactClinic: 'Immediately contact nurse if pain intensifies or you notice bleeding.',
        suggestedNurseQuestions: ['Is this expected at my gestational stage?'],
      },
    };

    if (getToken()) {
      try {
        newLog = await createBackendSymptom(newLog);
      } catch (error) {
        reportBackendError('Symptom logging', error);
        throw error;
      }
    }

    setSymptoms(prev => [newLog, ...prev]);

    // If severe or urgent, create Nurse Alert & update risk status
    const isUrgent = symptomData.severity === 'severe' || newLog.aiAssessment?.riskCategory === 'urgent_consult' || newLog.aiAssessment?.riskCategory === 'emergency';

    if (isUrgent) {
      setMother(prev => ({ ...prev, riskStatus: 'high' }));
      setRoster(prev => prev.map(p => p.id === mother.id ? { ...p, riskStatus: 'high' } : p));

      if (getToken()) {
        try {
          setNurseAlerts(await getNurseAlerts());
        } catch (error) {
          reportBackendError('Nurse alert refresh', error);
        }
      } else {
      const newAlert: NurseAlert = {
        id: `alt-${Date.now()}`,
        patientId: mother.id,
        patientName: `${mother.name} (Wk ${mother.gestationWeek})`,
        type: 'red_flag_symptom',
        urgency: 'high',
        message: `Reported severe symptom: ${symptomData.symptomName} (${symptomData.severity.toUpperCase()}). Immediate triage review required.`,
        timestamp: 'Just now',
        isRead: false,
        isResolved: false
      };
      setNurseAlerts(prev => [newAlert, ...prev]);

      const alertMessage: Message = {
        id: `sys-${Date.now()}`,
        senderId: 'system',
        senderName: 'MAMA+ Clinical Triage Alert',
        senderRole: 'system',
        content: `🚨 URGENT SYMPTOM LOGGED: ${symptomData.symptomName} (Severity: ${symptomData.severity.toUpperCase()}). Nurse Grace has been alerted to review.`,
        timestamp: 'Just now',
        isUrgent: true,
        read: false,
      };
      setMessages(prev => [...prev, alertMessage]);
      }
    }

    logSystemActivity('symptom_logged', `${mother.name} logged symptom: ${symptomData.symptomName} (${symptomData.severity})`);
    markTaskComplete('log_symptom');
    return newLog;
  };

  const toggleMedicationDose = async (medId: string, doseIndex: number) => {
    if (getToken()) {
      const medication = medications.find(item => item.id === medId);
      if (!medication) return;
      try {
        const savedMedication = await updateMedicationDose(
          medId,
          doseIndex,
          !medication.takenToday[doseIndex]
        );
        setMedications(prev => prev.map(item => item.id === medId ? savedMedication : item));
      } catch (error) {
        reportBackendError('Medication update', error);
        return;
      }
      markTaskComplete('medication_adherence');
      return;
    }
    setMedications(prev => prev.map(med => {
      if (med.id === medId) {
        const updatedTaken = [...med.takenToday];
        const nextState = !updatedTaken[doseIndex];
        updatedTaken[doseIndex] = nextState;
        return {
          ...med,
          takenToday: updatedTaken,
          streakDays: nextState ? med.streakDays + 1 : Math.max(0, med.streakDays - 1),
          lastTakenDate: nextState ? new Date().toISOString().split('T')[0] : med.lastTakenDate,
        };
      }
      return med;
    }));
    markTaskComplete('medication_adherence');
  };

  const nurseAddMedication = async (
    patientId: string,
    medicationData: Omit<Medication, 'id' | 'takenToday' | 'streakDays'>
  ) => {
    if (currentUser.role !== 'nurse' && currentUser.role !== 'admin') {
      throw new Error('Only clinical staff can assign a medication.');
    }
    const savedMedication = getToken()
      ? await assignMedication(patientId, medicationData)
      : {
          ...medicationData,
          id: `med-${Date.now()}`,
          patientId,
          takenToday: new Array(medicationData.timeOfDay.length).fill(false),
          streakDays: 0,
        };
    setMedications(prev => [...prev, savedMedication]);
  };

  const nurseUpdateMedication = async (
    medicationId: string,
    updates: Partial<Pick<
      Medication,
      'name' | 'dosage' | 'frequency' | 'timeOfDay' | 'purpose' | 'safetyCategory'
    >>
  ) => {
    if (currentUser.role !== 'nurse' && currentUser.role !== 'admin') {
      throw new Error('Only clinical staff can change a medication.');
    }
    const savedMedication = getToken()
      ? await updateBackendMedication(medicationId, updates)
      : (() => {
          const currentMedication = medications.find(item => item.id === medicationId);
          if (!currentMedication) {
            throw new Error('Medication was not found in this patient chart.');
          }
          const scheduleChanged = updates.timeOfDay !== undefined
            && JSON.stringify(updates.timeOfDay) !== JSON.stringify(currentMedication.timeOfDay);
          return {
            ...currentMedication,
            ...updates,
            takenToday: scheduleChanged
              ? new Array(updates.timeOfDay?.length || 0).fill(false)
              : currentMedication.takenToday,
          };
        })();
    setMedications(prev => prev.map(item => (
      item.id === medicationId ? savedMedication : item
    )));
  };

  const addAppointment = async (aptData: Omit<Appointment, 'id'>) => {
    if (currentUser.role === 'mother') {
      throw new Error('Appointments must be scheduled by your nurse or care team.');
    }
    if (getToken()) {
      try {
        const savedAppointment = await createBackendAppointment(aptData);
        setAppointments(prev => [savedAppointment, ...prev]);
        logSystemActivity('appointment_scheduled', `Appointment created: ${savedAppointment.title}`);
      } catch (error) {
        reportBackendError('Appointment creation', error);
      }
      return;
    }
    const newApt: Appointment = {
      ...aptData,
      id: `apt-${Date.now()}`,
    };
    setAppointments(prev => [newApt, ...prev]);
    logSystemActivity('appointment_scheduled', `Appointment created: ${newApt.title}`);
  };

  const updateAppointmentStatus = async (aptId: string, status: Appointment['status']) => {
    if (getToken()) {
      try {
        const savedAppointment = await updateBackendAppointment(aptId, { status });
        setAppointments(prev => prev.map(
          appointment => appointment.id === aptId ? savedAppointment : appointment
        ));
      } catch (error) {
        reportBackendError('Appointment update', error);
      }
      return;
    }
    setAppointments(prev => prev.map(apt => apt.id === aptId ? { ...apt, status } : apt));
  };

  const sendMessage = async (content: string, isUrgent = false, isAudio = false) => {
    if (getToken()) {
      try {
        const savedMessage = await sendClinicalMessage(
          content,
          isUrgent,
          undefined,
          isAudio,
          isAudio ? '0:24' : undefined
        );
        setMessages(prev => [...prev, savedMessage]);
        if (isUrgent) setNurseAlerts(await getNurseAlerts());
      } catch (error) {
        reportBackendError('Message sending', error);
        return;
      }
      markTaskComplete('contact_nurse');
      return;
    }
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: mother.id,
      senderName: mother.name,
      senderRole: 'mother',
      content,
      timestamp: 'Just now',
      isUrgent,
      isAudio,
      audioDuration: isAudio ? '0:24' : undefined,
      read: false,
    };

    setMessages(prev => [...prev, newMsg]);
    markTaskComplete('contact_nurse');

    if (isUrgent) {
      const urgentAlert: NurseAlert = {
        id: `alt-${Date.now()}`,
        patientId: mother.id,
        patientName: `${mother.name} (Wk ${mother.gestationWeek})`,
        type: 'support_request',
        urgency: 'high',
        message: `Priority support inquiry from ${mother.name}: "${content.slice(0, 100)}"`,
        timestamp: 'Just now',
        isRead: false,
        isResolved: false
      };
      setNurseAlerts(prev => [urgentAlert, ...prev]);

    }
  };

  const logKickSession = async (session: Omit<KickSession, 'id'>) => {
    if (getToken()) {
      try {
        const savedSession = await createKickSession(session);
        setKickSessions(prev => [savedSession, ...prev]);
      } catch (error) {
        reportBackendError('Kick session logging', error);
        return;
      }
      markTaskComplete('view_gestation');
      return;
    }
    const newSession: KickSession = {
      ...session,
      id: `kick-${Date.now()}`,
    };
    setKickSessions(prev => [newSession, ...prev]);
    markTaskComplete('view_gestation');
  };

  const addContraction = async (durationSeconds: number, intervalMinutes: number, intensity: ContractionLog['intensity']) => {
    if (getToken()) {
      try {
        const savedContraction = await createContraction(
          durationSeconds,
          intervalMinutes,
          intensity
        );
        setContractionLogs(prev => [savedContraction, ...prev]);
      } catch (error) {
        reportBackendError('Contraction logging', error);
      }
      return;
    }
    const newContraction: ContractionLog = {
      id: `cnt-${Date.now()}`,
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      durationSeconds,
      intervalMinutes,
      intensity,
    };
    setContractionLogs(prev => [newContraction, ...prev]);
  };

  const triggerEmergencyAlert = async (notes?: string) => {
    if (getToken()) {
      try {
        await createEmergencyAlert(notes);
        setNurseAlerts(await getNurseAlerts());
      } catch (error) {
        reportBackendError('Emergency alert', error);
        return;
      }
    }
    setEmergencyAlertActive(true);
    markTaskComplete('emergency_access');
    const emergencyMsg: Message = {
      id: `emg-${Date.now()}`,
      senderId: 'system',
      senderName: 'SOS Emergency Dispatch Alert',
      senderRole: 'system',
      content: `🚨 EMERGENCY SOS TRIGGERED by ${mother.name} at Week ${mother.gestationWeek}. Maternity Unit: ${HOSPITAL}. Contacting ${nurse.name} and Emergency Contact ${mother.emergencyContact.name} (${mother.emergencyContact.phone}). Note: ${notes || 'Immediate triage requested.'}`,
      timestamp: 'Just now',
      isUrgent: true,
      read: false,
    };
    setMessages(prev => [...prev, emergencyMsg]);
    setMother(prev => ({ ...prev, riskStatus: 'high' }));

    const sosAlert: NurseAlert = {
      id: `alt-${Date.now()}`,
      patientId: mother.id,
      patientName: `${mother.name} (Wk ${mother.gestationWeek})`,
      type: 'red_flag_symptom',
      urgency: 'high',
      message: `EMERGENCY SOS DISPATCH TRIGGERED! Maternity Unit: ${HOSPITAL}. Ward direct line: ${facilities[0].emergencyHotline}. Emergency contact: ${mother.emergencyContact.phone}`,
      timestamp: 'Just now',
      isRead: false,
      isResolved: false
    };
    setNurseAlerts(prev => [sosAlert, ...prev]);

    logSystemActivity('emergency_sos', `Emergency SOS triggered by ${mother.name} (Week ${mother.gestationWeek})`);
  };

  const clearEmergencyAlert = () => setEmergencyAlertActive(false);

  const updateMotherProfile = async (updates: Partial<MotherProfile>) => {
    if (getToken()) {
      try {
        const patientId = updates.id || mother.id;
        if (currentUser.role === 'admin' && updates.assignedNurseId) {
          await assignNurse(
            patientId,
            updates.assignedNurseId
          );
        }
        const profileUpdates: PatientProfileUpdateRequest = {
          age: updates.age,
          phoneNumber: updates.phone,
          dueDate: updates.dueDate,
          gravida: updates.gravida,
          para: updates.para,
          bloodType: updates.bloodType,
          allergies: updates.allergies,
          medicalConditions: updates.medicalConditions,
          emergencyContactName: updates.emergencyContact?.name,
          emergencyContactPhone: updates.emergencyContact?.phone,
        };
        const hasPatientProfileUpdates = Object.values(profileUpdates).some(
          value => value !== undefined
        );
        if (currentUser.role === 'mother' && hasPatientProfileUpdates) {
          const savedProfile = await updatePatientProfile(profileUpdates);
          updates = mapBackendProfile(savedProfile);
        }
        if (currentUser.role === 'admin') {
          const clinicalUpdates: PatientProfileUpdateRequest & { riskStatus?: string } = {
            ...profileUpdates,
            riskStatus: updates.riskStatus,
          };
          if (Object.values(clinicalUpdates).some(value => value !== undefined)) {
            const savedProfile = await updateBackendPatientProfile(
              patientId,
              clinicalUpdates
            );
            updates = mapBackendProfile(savedProfile);
          }
          setRoster(prev => prev.map(patient => (
            patient.id === patientId ? { ...patient, ...updates } : patient
          )));
          if (mother.id === patientId) {
            setMother(prev => ({ ...prev, ...updates }));
          }
          return;
        }
        if (currentUser.role === 'nurse' && Object.values(profileUpdates).some(
          value => value !== undefined
        )) {
          const savedProfile = await updateBackendPatientProfile(
            patientId,
            {
              ...profileUpdates,
              riskStatus: updates.riskStatus,
            }
          );
          updates = mapBackendProfile(savedProfile);
        }
      } catch (error) {
        reportBackendError('Patient profile update', error);
        return;
      }
    }
    setMother(prev => {
      const updated = { ...prev, ...updates };
      setRoster(r => r.map(p => p.id === prev.id ? updated : p));
      return updated;
    });
  };

  const markTaskComplete = (taskId: string) => {
    setCompletedEvaluationTasks(prev => ({ ...prev, [taskId]: true }));
  };

  const resetDemoData = () => {
  clearToken();
  localStorage.clear();
    setUsers(initialUsers);
    setCurrentUser(initialUsers[3]);
    setIsAuthenticated(false);
    setRoleState('mother');
    setActiveMotherTab('home');
    setActiveNurseModule('dashboard');
    setActiveAdminModule('dashboard');
    setMother(initialMotherProfile);
    setRoster(otherPatientsInRoster);
    setNursesList(initialNursesList);
    setSymptoms(initialSymptomLogs);
    setAppointments(initialAppointments);
    setMedications(initialMedications);
    setMessages([]);
    setNurseAlerts(initialNurseAlerts);
    setAiKnowledgeRules(initialAiKnowledgeRules);
    setAiAuditLogs(initialAiAuditLogs);
    setActivityLogs(initialSystemActivityLogs);
    setAdminReports(initialAdminReports);
    setEmergencyAlertActive(false);
    window.location.reload();
  };

  return (
    <MaternalCareContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        updateCurrentUserAvatar,
        login,
        logout,
        switchPersona,
        canAccessRole,

        role,
        setRole,
        activeMotherTab,
        setActiveMotherTab,
        activeNurseModule,
        setActiveNurseModule,
        activeAdminModule,
        setActiveAdminModule,
        selectedPatientId,
        setSelectedPatientId,

        users,
        nursesList,
        nurse,
        mother,
        roster,
        symptoms,
        appointments,
        medications,
        facilities,
        messages,
        kickSessions,
        contractionLogs,
        articles,
        evaluationMetrics,
        nurseAlerts,
        aiKnowledgeRules,
        aiAuditLogs,
        activityLogs,
        adminReports,

        createUser,
        updateUser,
        toggleUserStatus,
        registerNurse,
        assignNurseToPatient,
        updateFacility,
        addArticle,
        updateArticle,
        deleteArticle,
        toggleKnowledgeRule,
        addKnowledgeRule,
        flagAuditLog,
        recordAiAudit,
        generateAdminReport,

        nurseReviewSymptom,
        nurseUpdatePatientProfile,
        loadNursePatientMessages,
        nurseCreateAppointment,
        nurseUpdateAppointment,
        nurseSendPatientMessage,
        markAlertResolved,
        markAlertRead,

        refreshClinicalStatus,
        addSymptom,
        toggleMedicationDose,
        nurseAddMedication,
        nurseUpdateMedication,
        addAppointment,
        updateAppointmentStatus,
        sendMessage,
        logKickSession,
        addContraction,
        triggerEmergencyAlert,
        updateMotherProfile,

        completedEvaluationTasks,
        markTaskComplete,
        emergencyAlertActive,
        clearEmergencyAlert,
        resetDemoData,
        logSystemActivity,
      }}
    >
      {children}
    </MaternalCareContext.Provider>
  );
};

export const useMaternalCare = () => {
  const context = useContext(MaternalCareContext);
  if (!context) {
    throw new Error('useMaternalCare must be used within a MaternalCareProvider');
  }
  return context;
};
