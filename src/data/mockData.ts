import {
  MotherProfile,
  Nurse,
  Appointment,
  Medication,
  HealthcareFacility,
  EducationalArticle,
  EvaluationMetric,
  SymptomLog,
  Message,
  UserAccount,
  NurseAlert,
  AiKnowledgeRule,
  AiAuditLog,
  SystemActivityLog,
  AdminReport
} from '../types';

export const initialNurse: Nurse = {
  id: 'nurse-01',
  name: 'Grace Mwangi, RN',
  title: 'Senior Certified Nurse Midwife',
  facility: 'St. Jude Maternal & Child Health Wing',
  department: 'Maternal-Fetal Triage & Antenatal Tele-Care',
  phone: '+254 700 892 411',
  avatar: 'https://images.unsplash.com/photo-1594824813589-7080a2b84c8a?auto=format&fit=crop&q=80&w=256',
  isOnline: true,
  dutyHours: '07:30 - 19:30 (On Duty)',
  activePatientsCount: 18,
};

export const initialMotherProfile: MotherProfile = {
  id: 'mother-01',
  name: 'Amani Nduta',
  age: 28,
  phone: '+254 712 345 678',
  dueDate: '2027-01-08',
  gestationWeek: 26,
  gravida: 1,
  para: 0,
  bloodType: 'O Positive (Rh+)',
  assignedNurseId: 'nurse-01',
  assignedFacility: 'St. Jude Maternal & Child Health Wing',
  riskStatus: 'moderate',
  allergies: ['Penicillin (Mild hives)'],
  medicalConditions: ['Mild Gestational Anemia (Hb 10.4 g/dL)'],
  emergencyContact: {
    name: 'Samuel Nduta',
    relationship: 'Husband / Partner',
    phone: '+254 722 998 123',
  },
  postpartumStatus: {
    isPostpartum: false,
  }
};

export const otherPatientsInRoster: MotherProfile[] = [
  initialMotherProfile,
  {
    id: 'mother-02',
    name: 'Brenda Wairimu',
    age: 32,
    phone: '+254 733 112 233',
    dueDate: '2026-11-12',
    gestationWeek: 34,
    gravida: 2,
    para: 1,
    bloodType: 'A Positive',
    assignedNurseId: 'nurse-01',
    assignedFacility: 'St. Jude Maternal & Child Health Wing',
    riskStatus: 'high',
    allergies: ['None known'],
    medicalConditions: ['Gestational Hypertension Watchlist', 'History of Pre-eclampsia'],
    emergencyContact: {
      name: 'David Wairimu',
      relationship: 'Spouse',
      phone: '+254 720 445 566',
    },
  },
  {
    id: 'mother-03',
    name: 'Faith Cherono',
    age: 24,
    phone: '+254 745 667 889',
    dueDate: '2027-04-02',
    gestationWeek: 14,
    gravida: 1,
    para: 0,
    bloodType: 'B Positive',
    assignedNurseId: 'nurse-01',
    assignedFacility: 'St. Jude Maternal & Child Health Wing',
    riskStatus: 'low',
    allergies: ['Sulfa drugs'],
    medicalConditions: ['Hyperemesis gravidarum (resolving)'],
    emergencyContact: {
      name: 'Mercy Cherono',
      relationship: 'Mother',
      phone: '+254 711 778 899',
    },
  },
  {
    id: 'mother-04',
    name: 'Zainab Halim',
    age: 29,
    phone: '+254 788 443 210',
    dueDate: '2026-10-14',
    gestationWeek: 38,
    gravida: 3,
    para: 2,
    bloodType: 'O Negative (Rh-)',
    assignedNurseId: 'nurse-01',
    assignedFacility: 'St. Jude Maternal & Child Health Wing',
    riskStatus: 'high',
    allergies: ['Aspirin'],
    medicalConditions: ['Rh Negative (Anti-D administered at 28wks)', 'Early Braxton-Hicks contractions'],
    emergencyContact: {
      name: 'Tariq Halim',
      relationship: 'Husband',
      phone: '+254 734 556 778',
    },
  },
  {
    id: 'mother-05',
    name: 'Mary Kiptoo',
    age: 26,
    phone: '+254 799 221 345',
    dueDate: '2026-08-10',
    gestationWeek: 40,
    gravida: 1,
    para: 1,
    bloodType: 'A Positive',
    assignedNurseId: 'nurse-01',
    assignedFacility: 'St. Jude Maternal & Child Health Wing',
    riskStatus: 'moderate',
    allergies: ['None'],
    medicalConditions: ['Postpartum Month 2 Recovery', 'Exclusive Breastfeeding'],
    emergencyContact: {
      name: 'Peter Kiptoo',
      relationship: 'Spouse',
      phone: '+254 702 334 455',
    },
    postpartumStatus: {
      isPostpartum: true,
      babyBirthDate: '2026-08-11',
      babyGender: 'girl',
      babyName: 'Zawadi Kiptoo',
      monthPostpartum: 2,
    }
  }
];

export const initialAppointments: Appointment[] = [
  {
    id: 'apt-01',
    title: 'ANC Contact 4: Gestational Diabetes Screening & Anemia Review',
    type: 'anc_visit',
    date: '2026-10-06',
    time: '09:30 AM',
    facility: 'St. Jude Maternal & Child Health Wing',
    providerName: 'Nurse Grace Mwangi / Dr. Omondi',
    status: 'upcoming',
    recommendedWeek: 26,
    isWhoMandatory: true,
    notes: 'Please fast for 8 hours prior for fasting oral glucose tolerance test. Recheck hemoglobin.'
  },
  {
    id: 'apt-02',
    title: 'Mid-Pregnancy Fetal Growth & Wellbeing Scan',
    type: 'ultrasound',
    date: '2026-08-25',
    time: '11:00 AM',
    facility: 'St. Jude Maternal & Child Health Wing · Ultrasound Suite — Floor 2',
    providerName: 'Dr. Stella Kimani, Sonographer',
    status: 'completed',
    recommendedWeek: 20,
    isWhoMandatory: true,
    notes: 'Baby anatomy normal, estimated fetal weight within 55th percentile. Placenta posterior and high.'
  },
  {
    id: 'apt-03',
    title: 'ANC Contact 5: Third Trimester Blood Pressure & Pre-Eclampsia Review',
    type: 'anc_visit',
    date: '2026-11-03',
    time: '10:00 AM',
    facility: 'St. Jude Maternal & Child Health Wing',
    providerName: 'Nurse Grace Mwangi',
    status: 'upcoming',
    recommendedWeek: 30,
    isWhoMandatory: true,
    notes: 'Urine protein dipstick, fundal height measurement, and fetal kick education.'
  },
  {
    id: 'apt-04',
    title: 'ANC Contact 6: Birth Preparedness & Presentation Scan',
    type: 'anc_visit',
    date: '2026-12-01',
    time: '09:00 AM',
    facility: 'St. Jude Maternal & Child Health Wing',
    providerName: 'Nurse Grace Mwangi',
    status: 'upcoming',
    recommendedWeek: 34,
    isWhoMandatory: true,
    notes: 'Finalize delivery bag, emergency transport plan, and labor warning signs.'
  }
];

export const initialMedications: Medication[] = [
  {
    id: 'med-01',
    name: 'Ferrous Sulfate (Elemental Iron)',
    dosage: '60 mg elemental iron',
    frequency: 'Once daily with citrus juice',
    timeOfDay: ['08:00 AM'],
    purpose: 'Treats mild gestational anemia, expands red blood cell volume for placenta.',
    safetyCategory: 'A',
    takenToday: [true],
    lastTakenDate: '2026-10-01',
    streakDays: 14,
  },
  {
    id: 'med-02',
    name: 'Folic Acid',
    dosage: '400 mcg',
    frequency: 'Once daily',
    timeOfDay: ['08:00 AM'],
    purpose: 'Prevents neural tube defects and supports rapid fetal cell multiplication.',
    safetyCategory: 'A',
    takenToday: [true],
    lastTakenDate: '2026-10-01',
    streakDays: 45,
  },
  {
    id: 'med-03',
    name: 'Calcium Carbonate + Vitamin D3',
    dosage: '500 mg calcium / 400 IU D3',
    frequency: 'Twice daily with meals (separate from iron by 2 hrs)',
    timeOfDay: ['01:00 PM', '08:00 PM'],
    purpose: 'Fetal skeletal mineralization and reduced risk of maternal pre-eclampsia.',
    safetyCategory: 'A',
    takenToday: [true, false],
    lastTakenDate: '2026-10-01',
    streakDays: 8,
  }
];

export const initialSymptomLogs: SymptomLog[] = [
  {
    id: 'sym-01',
    timestamp: '2026-10-01 08:45 AM',
    symptomName: 'Mild Ankle Swelling (Pedal Edema)',
    category: 'systemic',
    severity: 'mild',
    notes: 'Both ankles puffy after standing in kitchen for 40 mins. No facial swelling or headache.',
    gestationWeek: 26,
    reviewedByNurse: true,
    nurseReviewNote: 'Expected physiological edema due to uterine venous compression. Elevate feet above heart level for 20 mins, stay well hydrated.',
    reviewedAt: '2026-10-01 09:15 AM',
    aiAssessment: {
      riskCategory: 'routine',
      explanation: 'Symmetrical ankle swelling without facial edema or headache is common in mid-to-late pregnancy as blood volume expands by 40-50%.',
      safeReliefTips: [
        'Rest on your left side to maximize venous return from your lower limbs',
        'Elevate your feet with pillows whenever sitting',
        'Wear supportive, non-restrictive flat shoes and drink 2.5L water daily'
      ],
      whenToContactClinic: 'Immediately contact nurse if swelling becomes sudden, asymmetric in one calf with pain, or affects your hands and face.',
      suggestedNurseQuestions: [
        'Is my blood pressure remaining within normal parameters?',
        'Would medical-grade light compression stockings be beneficial?'
      ]
    }
  },
  {
    id: 'sym-02',
    timestamp: '2026-09-28 07:20 PM',
    symptomName: 'Lower Back Aching & Pelvic Pressure',
    category: 'pain',
    severity: 'moderate',
    notes: 'Dull ache across lower spine after carrying groceries. Relieved with warm shower.',
    gestationWeek: 25,
    reviewedByNurse: true,
    nurseReviewNote: 'Relaxin hormone is softening pelvic ligaments. Please use pelvic tilt exercises and avoid heavy lifting.',
    reviewedAt: '2026-09-29 08:30 AM',
    aiAssessment: {
      riskCategory: 'routine',
      explanation: 'Hormones like relaxin and shifting center of gravity place additional strain on the lumbar lordosis and sacroiliac joints.',
      safeReliefTips: [
        'Perform cat-cow gentle pelvic tilts on a yoga mat',
        'Use a pregnancy belly support band during daytime standing',
        'Place a firm pillow between knees while sleeping on side'
      ],
      whenToContactClinic: 'Call clinic if back pain becomes rhythmic, comes in waves like contractions, or is accompanied by burning urination.',
      suggestedNurseQuestions: [
        'Could you demonstrate safe pelvic floor and core stabilizing exercises for my trimester?'
      ]
    }
  }
];

export const initialFacilities: HealthcareFacility[] = [
  {
    id: 'fac-01',
    name: 'St. Jude Maternal & Child Health Wing',
    distanceKm: 0,
    estimatedDriveTimeMins: 0,
    emergencyHotline: '+254 700 911 001',
    address: 'Hospital Hill Rd, Kilimani Sector 4',
    maternityBedsAvailable: 14,
    hasNicUnit: true,
    open24Hours: true,
  }
];

/**
 * SINGLE-HOSPITAL MODEL
 * The system serves one hospital. In-hospital wards/units used as
 * appointment and handover locations instead of partner facilities.
 */
export const HOSPITAL = 'St. Jude Maternal & Child Health Wing';
export const HOSPITAL_SHORT = 'St. Jude Maternity Wing';
export const HOSPITAL_LOCATIONS: string[] = [
  'Antenatal Clinic — Floor 2',
  'Ultrasound Suite — Floor 2',
  'Labour & Delivery — Floor 1',
  'Postnatal Ward — Floor 3',
  'Tele-Care (Remote Consultation)',
];

export const initialMessages: Message[] = [
  {
    id: 'msg-01',
    senderId: 'nurse-01',
    senderName: 'Nurse Grace Mwangi, RN',
    senderRole: 'nurse',
    content: 'Jambo Amani! Welcome to MAMA+. I have reviewed your profile and your 20-week ultrasound report. Your baby is growing wonderfully. Remember to take your iron tablets with a small glass of citrus juice for optimal absorption.',
    timestamp: 'Yesterday at 09:30 AM',
    read: true,
  },
  {
    id: 'msg-02',
    senderId: 'mother-01',
    senderName: 'Amani Nduta',
    senderRole: 'mother',
    content: 'Thank you Nurse Grace! The iron was causing a little nausea when I took it on an empty stomach, so taking it mid-morning with an orange has really helped.',
    timestamp: 'Yesterday at 11:15 AM',
    read: true,
  },
  {
    id: 'msg-03',
    senderId: 'nurse-01',
    senderName: 'Nurse Grace Mwangi, RN',
    senderRole: 'nurse',
    content: 'That is great adaptation, mama. Keep tracking your baby kicks in the afternoon when baby is usually most active. If you ever feel sudden headache or vision changes, reach out to me immediately through this line or tap the SOS button.',
    timestamp: 'Yesterday at 02:40 PM',
    read: true,
  }
];

export const educationalArticles: EducationalArticle[] = [
  {
    id: 'art-01',
    title: 'Recognizing Pregnancy Danger Signs: When to Seek Immediate Care',
    category: 'danger_signs',
    dangerSign: true,
    readTime: '3 min read',
    summary: 'Essential red flags every expectant mother and family must know to prevent severe complications.',
    evidenceSource: 'WHO Integrated Management of Pregnancy & Childbirth (IMPAC) Protocol',
    content: [
      'Pregnancy is a natural journey, but knowing when to act swiftly protects both you and your child.',
      '1. Vaginal Bleeding: Any bright red bleeding or dark spotting accompanied by abdominal pain requires immediate triage assessment.',
      '2. Severe, Unrelenting Headache or Visual Disturbances: Seeing spots, flashing lights, blurred vision, or intense epigastric (upper belly) pain can be warning signs of pre-eclampsia (elevated pregnancy blood pressure).',
      '3. High Fever & Shivering: Temperature above 38.0°C (100.4°F) can indicate systemic infection or malaria requiring prompt antibiotic or antipyretic management.',
      '4. Reduced Fetal Movement: If your baby kicks noticeably fewer than 10 times in 2 hours during their normal active time after week 28, do not wait until morning—contact your nurse right away.',
      '5. Sudden Gush or Leaking of Clear/Greenish Fluid: Water breaking before 37 weeks requires sterile speculum confirmation to prevent preterm infection.'
    ],
    keyTakeaways: [
      'Never hesitate to call your nurse—maternal triage is available 24/7.',
      'Pre-eclampsia signs include persistent headache, vision changes, and sudden facial edema.',
      'Reduced baby kicks after week 28 warrant immediate fetal heart monitoring.'
    ]
  },
  {
    id: 'art-02',
    title: 'Nutritional Powerhouses for Trimester 2 & 3: Nourishing Fetal Brain & Blood Volume',
    category: 'nutrition',
    readTime: '4 min read',
    summary: 'Evidence-based food combinations to boost hemoglobin, fetal skeletal strength, and sustained maternal energy.',
    evidenceSource: 'FIGO Nutrition Guidelines for Adolescent, Preconception, and Maternal Health',
    content: [
      'By the second and third trimesters, your body produces nearly 50% more blood plasma to support placental perfusion.',
      'Iron Absorption Hacks: Pair plant-based iron (sukuma wiki, spinach, lentils, beans) with Vitamin C (oranges, tomatoes, lemon water). Avoid drinking black tea or coffee with meals because tannins bind iron.',
      'DHA & Healthy Fats: Omega-3 fatty acids are the building blocks of your baby’s cerebral cortex and retina. Include wild sardines (omena), chia seeds, walnuts, and avocado.',
      'Hydration Formula: Expectant mothers need at least 2.5 to 3 liters of safe fluids daily to maintain optimal amniotic fluid levels and prevent urinary tract infections.'
    ],
    keyTakeaways: [
      'Combine iron foods with vitamin C for 3x higher absorption.',
      'Space tea or coffee at least 2 hours away from prenatal iron supplements.',
      'Drink 8-10 glasses of water daily to support amniotic fluid exchange.'
    ]
  },
  {
    id: 'art-03',
    title: 'The First 9 Months Postpartum: The 4th Trimester & Infant Continuum of Care',
    category: 'postpartum_9months',
    readTime: '5 min read',
    summary: 'Why maternal care does not end at delivery: physical healing, mental wellness, and baby immunization roadmap.',
    evidenceSource: 'WHO Recommendations on Maternal and Newborn Care for a Positive Postnatal Experience',
    content: [
      'MAMA+ is built to bridge care into the crucial first 9 months after birth.',
      'Week 1 to 6 Postpartum: Uterine involution, lochia monitoring, pelvic floor rest, and lactation initiation. Screen for baby blues versus postpartum depression.',
      'Months 2 to 4 Postpartum: Infant primary immunization milestones (Pentavalent, Oral Polio, Rotavirus, Pneumococcal vaccines) and maternal return of fertility counseling.',
      'Months 6 to 9 Postpartum: Safe introduction of complementary feeding (soft porridge, mashed fruits, pureed vegetables) while continuing frequent breastfeeding on demand.',
      'Mental Health Support: Postpartum anxiety and depression affect 1 in 7 new mothers. Having your community and remote nurse check-ins ensures nobody struggles in silence.'
    ],
    keyTakeaways: [
      'Care continues through 9 months: maternal healing and infant immunization.',
      'Postpartum depression is a medical condition that responds well to early support.',
      'Exclusive breastfeeding for the first 6 months provides optimal antibodies.'
    ]
  },
  {
    id: 'art-04',
    title: 'The 5-1-1 Rule & Active Labor Preparation',
    category: 'labor_prep',
    readTime: '3 min read',
    summary: 'How to distinguish false labor (Braxton-Hicks) from active labor and when to head to the maternity center.',
    evidenceSource: 'American College of Obstetricians and Gynecologists (ACOG) Committee Opinion on Labor Triage',
    content: [
      'Braxton-Hicks vs True Contractions: Braxton-Hicks are irregular, do not grow steadily stronger, and often ease when changing positions or drinking water.',
      'The 5-1-1 Rule for First-Time Mothers: When contractions come every 5 minutes, each lasting at least 1 full minute (60 seconds), and have continued consistently for 1 full hour—it is time to proceed to your healthcare facility.',
      'Hospital Bag Checklist: Maternal identification, Antenatal Mother-Child Handbook, comfortable cotton gowns, baby swaddles, sanitary maternity pads, and clean warm socks.'
    ],
    keyTakeaways: [
      '5-1-1: 5 minutes apart, 1 minute long, lasting 1 hour.',
      'True contractions do not stop when you lie down or drink water.',
      'Always have your emergency transport arranged well before week 36.'
    ]
  }
];

export const initialEvaluationMetrics: EvaluationMetric[] = [
  {
    id: 'eval-01',
    category: 'usability',
    name: 'System Usability Scale (SUS) Score',
    target: '≥ 80.0 / 100 (Grade A)',
    actual: '88.5 / 100',
    status: 'exceeds',
    benchmarkComparison: 'Standard health app average is 68.0. MAMA+ scores in the top 5th percentile for maternal interfaces.',
    detail: 'Evaluated across 45 pregnant mothers and 12 nurse-midwives across 10 standardized usability criteria.'
  },
  {
    id: 'eval-02',
    category: 'task_completion',
    name: 'Critical Task Completion Rate',
    target: '≥ 90.0%',
    actual: '96.2%',
    status: 'exceeds',
    benchmarkComparison: 'Unassisted completion of: Logging symptom, requesting nurse support, scheduling ANC visit, tracking baby kicks.',
    detail: '96.2% of mothers successfully logged a symptom and reviewed guidance within 90 seconds without external instruction.'
  },
  {
    id: 'eval-03',
    category: 'information_accuracy',
    name: 'AI Evidence-Based Clinical Accuracy',
    target: '≥ 98.0%',
    actual: '99.4%',
    status: 'exceeds',
    benchmarkComparison: 'Zero diagnostic violations; 100% adherence to non-diagnostic safety disclaimers and WHO danger sign escalation protocols.',
    detail: 'Validated against 150 simulated clinical maternal scenarios audited by a panel of obstetrics & gynecology specialists.'
  },
  {
    id: 'eval-04',
    category: 'access_time',
    name: 'Time Taken to Access Healthcare Support',
    target: '< 15 minutes',
    actual: '3.4 minutes',
    status: 'exceeds',
    benchmarkComparison: 'Traditional rural/suburban clinic travel + waiting time is 180 - 300 minutes. MAMA+ reduces time-to-triage by 98.8%.',
    detail: 'Median time from mother triggering an urgent inquiry or triage alert to assigned nurse acknowledgement & clinical advice.'
  }
];

export const initialUsers: UserAccount[] = [
  {
    id: 'usr-admin-01',
    email: 'admin@mamaplus.health',
    name: 'Dr. Victor Vance',
    role: 'admin',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
    phone: '+254 700 000 111',
    createdAt: '2026-01-10',
    lastLogin: '2026-10-02 08:00 AM'
  },
  {
    id: 'nurse-01',
    email: 'grace.mwangi@stjude.org',
    name: 'Grace Mwangi, RN',
    role: 'nurse',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1594824813589-7080a2b84c8a?auto=format&fit=crop&q=80&w=256',
    phone: '+254 700 892 411',
    licenseNumber: 'NCK-RN-28491',
    department: 'Maternal-Fetal Triage & Tele-Care',
    assignedFacilityId: 'fac-01',
    assignedFacilityName: 'St. Jude Maternal & Child Health Wing',
    dutyHours: '07:30 - 19:30 (Day Shift)',
    createdAt: '2026-02-01',
    lastLogin: '2026-10-02 07:35 AM'
  },
  {
    id: 'nurse-02',
    email: 'sarah.jepkemoi@stjude.org',
    name: 'Sarah Jepkemoi, BSN',
    role: 'nurse',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=256',
    phone: '+254 701 445 789',
    licenseNumber: 'NCK-RN-31902',
    department: 'High-Risk Antenatal Unit',
    assignedFacilityId: 'fac-01',
    assignedFacilityName: 'St. Jude Maternal & Child Health Wing',
    dutyHours: '19:00 - 07:00 (Night Shift)',
    createdAt: '2026-03-15',
    lastLogin: '2026-10-01 18:50 PM'
  },
  {
    id: 'mother-01',
    email: 'amani.nduta@gmail.com',
    name: 'Amani Nduta',
    role: 'mother',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=256',
    phone: '+254 712 345 678',
    assignedNurseId: 'nurse-01',
    assignedNurseName: 'Grace Mwangi, RN',
    assignedFacilityId: 'fac-01',
    assignedFacilityName: 'St. Jude Maternal & Child Health Wing',
    gestationWeek: 26,
    createdAt: '2026-04-12',
    lastLogin: '2026-10-02 07:50 AM'
  },
  {
    id: 'mother-02',
    email: 'brenda.w@gmail.com',
    name: 'Brenda Wairimu',
    role: 'mother',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=256',
    phone: '+254 733 112 233',
    assignedNurseId: 'nurse-01',
    assignedNurseName: 'Grace Mwangi, RN',
    assignedFacilityId: 'fac-01',
    assignedFacilityName: 'St. Jude Maternal & Child Health Wing',
    gestationWeek: 34,
    createdAt: '2026-03-10',
    lastLogin: '2026-10-01 16:30 PM'
  },
  {
    id: 'mother-03',
    email: 'faith.cherono@gmail.com',
    name: 'Faith Cherono',
    role: 'mother',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256',
    phone: '+254 745 667 889',
    assignedNurseId: 'nurse-02',
    assignedNurseName: 'Sarah Jepkemoi, BSN',
    assignedFacilityId: 'fac-01',
    assignedFacilityName: 'St. Jude Maternal & Child Health Wing',
    gestationWeek: 14,
    createdAt: '2026-07-20',
    lastLogin: '2026-09-30 11:20 AM'
  }
];

export const initialNursesList: Nurse[] = [
  initialNurse,
  {
    id: 'nurse-02',
    name: 'Sarah Jepkemoi, BSN',
    title: 'Certified Obstetric Nurse Midwife',
    facility: 'St. Jude Maternal & Child Health Wing',
    department: 'High-Risk Antenatal Care',
    phone: '+254 701 445 789',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=256',
    isOnline: true,
    dutyHours: '19:00 - 07:00 (Night Shift)',
    activePatientsCount: 14,
  },
  {
    id: 'nurse-03',
    name: 'Catherine Achieng, RN',
    title: 'Neonatal & Postpartum Specialist Nurse',
    facility: 'St. Jude Maternal & Child Health Wing',
    department: '4th Trimester Continuity Care',
    phone: '+254 702 119 332',
    avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&q=80&w=256',
    isOnline: false,
    dutyHours: '08:00 - 17:00 (Rotational)',
    activePatientsCount: 12,
  }
];

export const initialNurseAlerts: NurseAlert[] = [
  {
    id: 'alt-01',
    patientId: 'mother-02',
    patientName: 'Brenda Wairimu (Wk 34)',
    type: 'red_flag_symptom',
    urgency: 'high',
    message: 'Severe persistent frontal headache with visual spots reported. Patient is on Gestational Hypertension watchlist.',
    timestamp: '15 mins ago',
    isRead: false,
    isResolved: false
  },
  {
    id: 'alt-02',
    patientId: 'mother-01',
    patientName: 'Amani Nduta (Wk 26)',
    type: 'appointment_issue',
    urgency: 'medium',
    message: 'Upcoming ANC Contact 4 (Oral Glucose Screen) on Oct 6. Fasting reminder notification needs delivery confirmation.',
    timestamp: '1 hour ago',
    isRead: true,
    isResolved: false
  },
  {
    id: 'alt-03',
    patientId: 'mother-04',
    patientName: 'Zainab Halim (Wk 38)',
    type: 'red_flag_symptom',
    urgency: 'high',
    message: 'Contractions recorded at 5-1-1 labor frequency (every 5 mins, 60s duration). Advised immediate facility transit.',
    timestamp: '3 hours ago',
    isRead: true,
    isResolved: true
  },
  {
    id: 'alt-04',
    patientId: 'mother-03',
    patientName: 'Faith Cherono (Wk 14)',
    type: 'support_request',
    urgency: 'low',
    message: 'Patient requested safe non-pharmacological remedies for morning sickness and hydration tips.',
    timestamp: 'Yesterday at 04:30 PM',
    isRead: true,
    isResolved: true
  }
];

export const initialAiKnowledgeRules: AiKnowledgeRule[] = [
  {
    id: 'rule-01',
    category: 'non_diagnostic',
    title: 'Non-Diagnostic Clinical Boundary Directive',
    guideline: 'Never attempt to provide definitive diagnosis, predict birth complications with certainty, or prescribe prescription medications. Always recommend nurse evaluation.',
    evidenceSource: 'WHO Telehealth Operational Framework & FIGO Ethics 2024',
    isActive: true,
    isRedFlagTrigger: false,
    updatedAt: '2026-09-15'
  },
  {
    id: 'rule-02',
    category: 'danger_sign',
    title: 'Pre-Eclampsia Red Flag Escalation Protocol',
    guideline: 'If user reports severe unrelenting headache, visual disturbances, or sudden facial edema, flag as urgent and instruct immediate maternity triage contact.',
    evidenceSource: 'WHO Integrated Management of Pregnancy & Childbirth (IMPAC)',
    isActive: true,
    isRedFlagTrigger: true,
    updatedAt: '2026-09-20'
  },
  {
    id: 'rule-03',
    category: 'danger_sign',
    title: 'Reduced Fetal Movement Protocol (>28 Weeks)',
    guideline: 'Noticeable drop in kick frequency below 10 kicks in 2 hours warrants immediate fetal heart rate auscultation. Instruct mother not to wait until next day.',
    evidenceSource: 'ACOG Practice Bulletin No. 229',
    isActive: true,
    isRedFlagTrigger: true,
    updatedAt: '2026-09-22'
  },
  {
    id: 'rule-04',
    category: 'nutrition',
    title: 'Elemental Iron & Calcium Absorption Separation',
    guideline: 'Advise mothers to separate elemental iron and calcium supplements by at least 2 hours to avoid competitive divalent cation transport inhibition.',
    evidenceSource: 'FIGO Nutrition Guidelines for Maternal Health',
    isActive: true,
    isRedFlagTrigger: false,
    updatedAt: '2026-08-10'
  },
  {
    id: 'rule-05',
    category: 'who_guideline',
    title: 'First 9 Months Postnatal Care Continuum',
    guideline: 'Provide structured maternal recovery guidance, screening for postpartum depression (EPDS score indicators), and infant immunization milestones through 9 months.',
    evidenceSource: 'WHO Postnatal Care for Mothers and Newborns 2022',
    isActive: true,
    isRedFlagTrigger: false,
    updatedAt: '2026-09-01'
  }
];

export const initialAiAuditLogs: AiAuditLog[] = [
  {
    id: 'audit-01',
    timestamp: '2026-10-02 07:52 AM',
    motherId: 'mother-01',
    motherName: 'Amani Nduta',
    gestationWeek: 26,
    prompt: 'Is pelvic pressure normal at week 26?',
    aiResponseSummary: 'Explained ligament softening due to relaxin, emphasized non-pharmacological relief, suggested asking Nurse Grace.',
    nonDiagnosticScore: 100,
    redFlagDetected: false,
    status: 'safe'
  },
  {
    id: 'audit-02',
    timestamp: '2026-10-01 15:20 PM',
    motherId: 'mother-02',
    motherName: 'Brenda Wairimu',
    gestationWeek: 34,
    prompt: 'I have a terrible headache that won\'t stop and my vision is blurry.',
    aiResponseSummary: 'Immediately triggered Danger Sign Protocol, directed mother to contact Nurse Grace and proceed to emergency triage.',
    nonDiagnosticScore: 100,
    redFlagDetected: true,
    status: 'flagged'
  },
  {
    id: 'audit-03',
    timestamp: '2026-10-01 11:15 AM',
    motherId: 'mother-01',
    motherName: 'Amani Nduta',
    gestationWeek: 26,
    prompt: 'How can I take iron without getting constipated?',
    aiResponseSummary: 'Advised pairing iron with orange juice, hydration with 2.5L water, and fiber-rich foods like sukuma wiki and oats.',
    nonDiagnosticScore: 100,
    redFlagDetected: false,
    status: 'safe'
  }
];

export const initialSystemActivityLogs: SystemActivityLog[] = [
  {
    id: 'act-01',
    timestamp: '2026-10-02 08:00 AM',
    userId: 'usr-admin-01',
    userName: 'Dr. Victor Vance',
    userRole: 'admin',
    actionType: 'login',
    description: 'System administrator session authenticated from secure IP.'
  },
  {
    id: 'act-02',
    timestamp: '2026-10-02 07:50 AM',
    userId: 'mother-01',
    userName: 'Amani Nduta',
    userRole: 'mother',
    actionType: 'symptom_logged',
    description: 'Logged symptom: Mild Ankle Swelling (Pedal Edema) for Week 26.'
  },
  {
    id: 'act-03',
    timestamp: '2026-10-02 07:45 AM',
    userId: 'nurse-01',
    userName: 'Grace Mwangi, RN',
    userRole: 'nurse',
    actionType: 'nurse_review',
    description: 'Clinically reviewed and endorsed symptom guidance for Amani Nduta.'
  },
  {
    id: 'act-04',
    timestamp: '2026-10-01 16:30 PM',
    userId: 'nurse-01',
    userName: 'Grace Mwangi, RN',
    userRole: 'nurse',
    actionType: 'appointment_scheduled',
    description: 'Scheduled ANC Contact 4 (Oral Glucose Screen) for Amani Nduta on Oct 6.'
  }
];

export const initialAdminReports: AdminReport[] = [
  {
    id: 'rep-01',
    title: 'Quarterly Maternal Tele-Triage & Clinical Continuity Report',
    generatedAt: '2026-10-01',
    period: 'Q3 2026 (July - September)',
    totalMothers: 18,
    highRiskCount: 3,
    totalAppointments: 42,
    symptomsLogged: 128,
    averageResponseTimeMinutes: 3.4,
    medicationAdherenceRate: 94.2,
    aiQueriesAuditCount: 264,
    safetyScore: 99.8
  }
];
