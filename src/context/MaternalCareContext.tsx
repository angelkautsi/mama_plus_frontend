import React, { createContext, useContext, useState, useEffect } from 'react';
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
  initialMessages,
  educationalArticles,
  initialEvaluationMetrics,
  initialNurseAlerts,
  initialAiKnowledgeRules,
  initialAiAuditLogs,
  initialSystemActivityLogs,
  initialAdminReports,
  HOSPITAL
} from '../data/mockData';

interface MaternalCareContextType {
  // Authentication & Authorization
  currentUser: UserAccount;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => boolean;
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
  waterGlasses: number;
  articles: EducationalArticle[];
  evaluationMetrics: EvaluationMetric[];
  nurseAlerts: NurseAlert[];
  aiKnowledgeRules: AiKnowledgeRule[];
  aiAuditLogs: AiAuditLog[];
  activityLogs: SystemActivityLog[];
  adminReports: AdminReport[];

  // IT Admin Actions
  createUser: (userData: Omit<UserAccount, 'id' | 'createdAt'>) => void;
  updateUser: (userId: string, updates: Partial<UserAccount>) => void;
  toggleUserStatus: (userId: string) => void;
  registerNurse: (nurseData: Omit<Nurse, 'id' | 'activePatientsCount'>) => void;
  assignNurseToPatient: (patientId: string, nurseId: string) => void;
  updateFacility: (facilityId: string, updates: Partial<HealthcareFacility>) => void;
  addArticle: (articleData: Omit<EducationalArticle, 'id'>) => void;
  updateArticle: (articleId: string, updates: Partial<EducationalArticle>) => void;
  deleteArticle: (articleId: string) => void;
  toggleKnowledgeRule: (ruleId: string) => void;
  addKnowledgeRule: (ruleData: Omit<AiKnowledgeRule, 'id' | 'updatedAt'>) => void;
  flagAuditLog: (logId: string, status: 'safe' | 'flagged' | 'reviewed') => void;
  generateAdminReport: () => AdminReport;

  // Nurse Dashboard Actions
  nurseReviewSymptom: (symptomId: string, note: string) => void;
  nurseCreateAppointment: (appointmentData: Omit<Appointment, 'id'>) => void;
  nurseUpdateAppointment: (appointmentId: string, updates: Partial<Appointment>) => void;
  nurseSendPatientMessage: (patientId: string, text: string, isUrgent?: boolean) => void;
  markAlertResolved: (alertId: string) => void;
  markAlertRead: (alertId: string) => void;

  // Mother Dashboard Actions
  addSymptom: (symptom: Omit<SymptomLog, 'id' | 'timestamp' | 'reviewedByNurse'>) => Promise<SymptomLog>;
  toggleMedicationDose: (medId: string, doseIndex: number) => void;
  addMedication: (med: Omit<Medication, 'id' | 'takenToday' | 'streakDays'>) => void;
  addAppointment: (apt: Omit<Appointment, 'id'>) => void;
  updateAppointmentStatus: (aptId: string, status: Appointment['status']) => void;
  sendMessage: (content: string, isUrgent?: boolean, isAudio?: boolean) => void;
  incrementWater: () => void;
  decrementWater: () => void;
  resetWater: () => void;
  logKickSession: (session: Omit<KickSession, 'id'>) => void;
  addContraction: (durationSeconds: number, intervalMinutes: number, intensity: ContractionLog['intensity']) => void;
  triggerEmergencyAlert: (notes?: string) => void;
  updateMotherProfile: (updates: Partial<MotherProfile>) => void;

  // Evaluation & System State
  completedEvaluationTasks: Record<string, boolean>;
  markTaskComplete: (taskId: string) => void;
  emergencyAlertActive: boolean;
  clearEmergencyAlert: () => void;
  resetDemoData: () => void;
  logSystemActivity: (actionType: SystemActivityLog['actionType'], description: string) => void;
}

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

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('mama_is_authenticated');
    return saved !== null ? saved === 'true' : false;
  });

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
    const saved = localStorage.getItem('mama_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [waterGlasses, setWaterGlasses] = useState<number>(() => {
    const saved = localStorage.getItem('mama_water');
    return saved ? parseInt(saved, 10) : 5;
  });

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
    localStorage.setItem('mama_messages', JSON.stringify(messages));
  }, [messages]);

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
    localStorage.setItem('mama_water', String(waterGlasses));
  }, [waterGlasses]);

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
  };

  // Authentication & Switching
  const login = (email: string): boolean => {
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      if (found.status === 'deactivated') {
        alert('This account has been deactivated by the IT Administrator.');
        return false;
      }
      setCurrentUser(found);
      setIsAuthenticated(true);
      setRoleState(found.role);
      logSystemActivity('login', `${found.name} logged into MAMA+ as ${found.role.toUpperCase()}`);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const switchPersona = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      setCurrentUser(target);
      setIsAuthenticated(true);
      setRoleState(target.role);
      logSystemActivity('login', `Switched active session to ${target.name} (${target.role.toUpperCase()})`);
    }
  };

  const canAccessRole = (targetRole: UserRole): boolean => {
    if (!isAuthenticated) return false;
    if (currentUser.role === 'admin') return true; // Admins have oversight
    return currentUser.role === targetRole;
  };

  const setRole = (newRole: Role) => {
    // If not evaluation, sync current user to match role if authorized
    if (newRole !== 'evaluation' && currentUser.role !== 'admin' && currentUser.role !== newRole) {
      const match = users.find(u => u.role === newRole && u.status === 'active');
      if (match) {
        setCurrentUser(match);
      }
    }
    setRoleState(newRole);
  };

  // IT Admin Actions
  const createUser = (userData: Omit<UserAccount, 'id' | 'createdAt'>) => {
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
        age: 26,
        phone: newUser.phone,
        dueDate: '2027-02-15',
        gestationWeek: newUser.gestationWeek || 20,
        gravida: 1,
        para: 0,
        bloodType: 'O Positive',
        assignedNurseId: newUser.assignedNurseId || 'nurse-01',
        assignedNurseName: newUser.assignedNurseName || 'Grace Mwangi, RN',
        assignedFacility: newUser.assignedFacilityName || 'St. Jude Maternal & Child Health Wing',
        riskStatus: 'low',
        allergies: ['None reported'],
        medicalConditions: ['Routine prenatal care'],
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

  const updateUser = (userId: string, updates: Partial<UserAccount>) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    logSystemActivity('content_updated', `IT Admin updated profile settings for user ID ${userId}`);
  };

  const toggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'active' ? 'deactivated' : 'active';
        logSystemActivity('user_status_changed', `IT Admin changed status of ${u.name} to ${nextStatus.toUpperCase()}`);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const registerNurse = (nurseData: Omit<Nurse, 'id' | 'activePatientsCount'>) => {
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

  const assignNurseToPatient = (patientId: string, nurseId: string) => {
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

  const updateFacility = (facilityId: string, updates: Partial<HealthcareFacility>) => {
    setFacilities(prev => prev.map(f => f.id === facilityId ? { ...f, ...updates } : f));
    logSystemActivity('content_updated', `Updated facility information for ID ${facilityId}`);
  };

  const addArticle = (articleData: Omit<EducationalArticle, 'id'>) => {
    const newArt: EducationalArticle = {
      ...articleData,
      id: `art-${Date.now()}`,
    };
    setArticles(prev => [newArt, ...prev]);
    logSystemActivity('content_updated', `Added maternal educational article: "${newArt.title}"`);
  };

  const updateArticle = (articleId: string, updates: Partial<EducationalArticle>) => {
    setArticles(prev => prev.map(a => a.id === articleId ? { ...a, ...updates } : a));
    logSystemActivity('content_updated', `Updated maternal educational content for article ID ${articleId}`);
  };

  const deleteArticle = (articleId: string) => {
    setArticles(prev => prev.filter(a => a.id !== articleId));
    logSystemActivity('content_updated', `Deleted educational article ID ${articleId}`);
  };

  const toggleKnowledgeRule = (ruleId: string) => {
    setAiKnowledgeRules(prev => prev.map(r => r.id === ruleId ? { ...r, isActive: !r.isActive } : r));
    logSystemActivity('content_updated', `Toggled AI knowledge base rule ID ${ruleId}`);
  };

  const addKnowledgeRule = (ruleData: Omit<AiKnowledgeRule, 'id' | 'updatedAt'>) => {
    const newRule: AiKnowledgeRule = {
      ...ruleData,
      id: `rule-${Date.now()}`,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setAiKnowledgeRules(prev => [...prev, newRule]);
    logSystemActivity('content_updated', `Added AI clinical guideline knowledge directive: "${newRule.title}"`);
  };

  const flagAuditLog = (logId: string, status: 'safe' | 'flagged' | 'reviewed') => {
    setAiAuditLogs(prev => prev.map(l => l.id === logId ? { ...l, status } : l));
  };

  const generateAdminReport = (): AdminReport => {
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
  const nurseReviewSymptom = (symptomId: string, note: string) => {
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

  const nurseCreateAppointment = (appointmentData: Omit<Appointment, 'id'>) => {
    const newApt: Appointment = {
      ...appointmentData,
      id: `apt-${Date.now()}`,
    };
    setAppointments(prev => [newApt, ...prev]);
    logSystemActivity('appointment_scheduled', `Nurse scheduled appointment: ${newApt.title} on ${newApt.date}`);
  };

  const nurseUpdateAppointment = (appointmentId: string, updates: Partial<Appointment>) => {
    setAppointments(prev => prev.map(a => a.id === appointmentId ? { ...a, ...updates } : a));
    logSystemActivity('content_updated', `Nurse updated appointment ID ${appointmentId}`);
  };

  const nurseSendPatientMessage = (patientId: string, text: string, isUrgent = false) => {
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
    setMessages(prev => [...prev, msg]);
    logSystemActivity('content_updated', `Nurse sent direct follow-up message to patient ID ${patientId}`);
    markTaskComplete('nurse_triage_review');
  };

  const markAlertResolved = (alertId: string) => {
    setNurseAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isResolved: true } : a));
  };

  const markAlertRead = (alertId: string) => {
    setNurseAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isRead: true } : a));
  };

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

    const newLog: SymptomLog = {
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

    setSymptoms(prev => [newLog, ...prev]);

    // If severe or urgent, create Nurse Alert & update risk status
    const isUrgent = symptomData.severity === 'severe' || newLog.aiAssessment?.riskCategory === 'urgent_consult' || newLog.aiAssessment?.riskCategory === 'emergency';

    if (isUrgent) {
      setMother(prev => ({ ...prev, riskStatus: 'high' }));
      setRoster(prev => prev.map(p => p.id === mother.id ? { ...p, riskStatus: 'high' } : p));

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

    logSystemActivity('symptom_logged', `${mother.name} logged symptom: ${symptomData.symptomName} (${symptomData.severity})`);
    markTaskComplete('log_symptom');
    return newLog;
  };

  const toggleMedicationDose = (medId: string, doseIndex: number) => {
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

  const addMedication = (medData: Omit<Medication, 'id' | 'takenToday' | 'streakDays'>) => {
    const newMed: Medication = {
      ...medData,
      id: `med-${Date.now()}`,
      takenToday: new Array(medData.timeOfDay.length).fill(false),
      streakDays: 0,
    };
    setMedications(prev => [...prev, newMed]);
  };

  const addAppointment = (aptData: Omit<Appointment, 'id'>) => {
    const newApt: Appointment = {
      ...aptData,
      id: `apt-${Date.now()}`,
    };
    setAppointments(prev => [newApt, ...prev]);
    logSystemActivity('appointment_scheduled', `Appointment created: ${newApt.title}`);
  };

  const updateAppointmentStatus = (aptId: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(apt => apt.id === aptId ? { ...apt, status } : apt));
  };

  const sendMessage = (content: string, isUrgent = false, isAudio = false) => {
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

      setTimeout(() => {
        const nurseReply: Message = {
          id: `msg-${Date.now() + 1}`,
          senderId: nurse.id,
          senderName: nurse.name,
          senderRole: 'nurse',
          content: `Amani, I received your urgent note regarding "${content}". I am reviewing your chart now. Please rest on your left side. If you have shortness of breath or heavy bleeding, tap the Emergency Call button immediately!`,
          timestamp: 'Just now',
          isUrgent: true,
          read: false,
        };
        setMessages(prev => [...prev, nurseReply]);
      }, 1800);
    }
  };

  const incrementWater = () => setWaterGlasses(prev => Math.min(12, prev + 1));
  const decrementWater = () => setWaterGlasses(prev => Math.max(0, prev - 1));
  const resetWater = () => setWaterGlasses(0);

  const logKickSession = (session: Omit<KickSession, 'id'>) => {
    const newSession: KickSession = {
      ...session,
      id: `kick-${Date.now()}`,
    };
    setKickSessions(prev => [newSession, ...prev]);
    markTaskComplete('view_gestation');
  };

  const addContraction = (durationSeconds: number, intervalMinutes: number, intensity: ContractionLog['intensity']) => {
    const newContraction: ContractionLog = {
      id: `cnt-${Date.now()}`,
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      durationSeconds,
      intervalMinutes,
      intensity,
    };
    setContractionLogs(prev => [newContraction, ...prev]);
  };

  const triggerEmergencyAlert = (notes?: string) => {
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

  const updateMotherProfile = (updates: Partial<MotherProfile>) => {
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
    setMessages(initialMessages);
    setNurseAlerts(initialNurseAlerts);
    setAiKnowledgeRules(initialAiKnowledgeRules);
    setAiAuditLogs(initialAiAuditLogs);
    setActivityLogs(initialSystemActivityLogs);
    setAdminReports(initialAdminReports);
    setWaterGlasses(5);
    setEmergencyAlertActive(false);
    window.location.reload();
  };

  return (
    <MaternalCareContext.Provider
      value={{
        currentUser,
        isAuthenticated,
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
        waterGlasses,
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
        generateAdminReport,

        nurseReviewSymptom,
        nurseCreateAppointment,
        nurseUpdateAppointment,
        nurseSendPatientMessage,
        markAlertResolved,
        markAlertRead,

        addSymptom,
        toggleMedicationDose,
        addMedication,
        addAppointment,
        updateAppointmentStatus,
        sendMessage,
        incrementWater,
        decrementWater,
        resetWater,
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
