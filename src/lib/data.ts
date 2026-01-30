
import { AnalyzeUploadedReportOutput } from "@/ai/flows/analyze-uploaded-report";
import { Timestamp } from "firebase/firestore";

export type Medicine = {
  id: number;
  name: string;
  dosage: string;
  time: string;
  taken: boolean | null;
};

export const mockMedicines: Medicine[] = [
  { id: 1, name: 'Metformin', dosage: '500mg', time: '8:00 AM', taken: true },
  { id: 2, name: 'Lisinopril', dosage: '10mg', time: '8:00 AM', taken: true },
  { id: 3, name: 'Atorvastatin', dosage: '20mg', time: '8:00 PM', taken: null },
  { id: 4, name: 'Amlodipine', dosage: '5mg', time: '8:00 PM', taken: null },
  { id: 5, name: 'Vitamin D3', dosage: '1000 IU', time: '9:00 AM', taken: true },
  { id: 6, name: 'Omega-3', dosage: '1200mg', time: '9:00 AM', taken: false },
  { id: 7, name: 'Losartan', dosage: '50mg', time: '9:00 PM', taken: null },
];

export type Prescription = {
    id?: string;
    medications: PrescribedMedication[];
    doctorId: string;
    doctorName: string;
    createdAt: Timestamp | Date | string;
    notes?: string;
    patientId?: string;
}

export type PrescribedMedication = {
    name: string;
    dosage: string;
    timings?: string[];
    duration?: string;
    instructions?: string;
}

export const mockPrescriptions: Prescription[] = [
    {
        id: 'presc-001',
        patientId: 'patient-001',
        medications: [
            { name: 'Amoxicillin', dosage: '500mg', timings: ['08:00', '16:00', '24:00'], duration: '7 days', instructions: 'Take with a full glass of water.' },
            { name: 'Ibuprofen', dosage: '200mg', timings: [], duration: '5 days', instructions: 'As needed for pain. Take with food to avoid stomach upset.' }
        ],
        doctorId: 'doc-123',
        doctorName: 'Dr. Evelyn Reed',
        createdAt: '2024-07-20T10:00:00Z',
        notes: 'Finish the full course of antibiotics. Take ibuprofen with food.'
    }
];

export const commonMedicationsList = [
    "Atorvastatin",
    "Lisinopril",
    "Metformin",
    "Amlodipine",
    "Amoxicillin",
    "Ibuprofen",
    "Losartan",
    "Levothyroxine",
    "Albuterol",
    "Gabapentin",
    "Omeprazole",
    "Sertraline",
];


export type FamilyMember = {
    id: string;
    name: string;
    relation: string;
    avatarUrl: string;
};

export const mockFamilyMembers: FamilyMember[] = [
    { id: 'fam-001', name: 'Emily Doe', relation: 'Daughter', avatarUrl: 'https://picsum.photos/seed/fam1/100/100' },
    { id: 'fam-002', name: 'George Doe', relation: 'Father', avatarUrl: 'https://picsum.photos/seed/fam2/100/100' },
];

// This represents the Firestore document shape for a user
export type UserProfile = {
    id?: string; // Document ID
    name: string;
    email: string;
    role: 'user' | 'doctor';
    emergencyInfo?: EmergencyInfo;
    adherence?: number;
}

export type PublicPatientInfo = {
    name: string;
    emergencyInfo: EmergencyInfo;
}

export type EmergencyInfo = {
  bloodGroup: string;
  bloodGroupOther: string;
  allergies: string;
  allergiesOther: string;
  medications: string;
  medicationsOther: string;
  emergencyContact: string;
}

export const mockEmergencyInfo: EmergencyInfo = {
    bloodGroup: 'O+',
    bloodGroupOther: '',
    allergies: 'Peanuts',
    allergiesOther: '',
    medications: 'Lisinopril 10mg',
    medicationsOther: '',
    emergencyContact: 'Jane Doe - 555-123-4567'
}

export type Report = {
    id?: string;
    title: string;
    type: string;
    date: Date | string;
    clinic?: string;
    analysis?: AnalyzeUploadedReportOutput;
    patientId?: string;
};

export type ClinicalNote = {
    id?: string;
    text: string;
    doctorId: string;
    doctorName: string;
    createdAt: Timestamp | Date | string;
    patientId?: string;
}

export type ConsultationRequest = {
    id?: string;
    patientId: string;
    specialty: string;
    reason: string;
    notes?: string;
    status: 'Pending' | 'Completed' | 'Cancelled';
    fromDoctorId: string;
    fromDoctorName: string;
    toDoctorId?: string;
    toDoctorName?: string;
    createdAt: Date | string;
};

export const mockConsultationRequests: ConsultationRequest[] = [
    {
        id: 'consult-001',
        patientId: 'patient-001',
        specialty: 'Cardiology',
        reason: 'Patient reports chest pain and shortness of breath. Needs evaluation for possible cardiac issues.',
        status: 'Pending',
        fromDoctorId: 'doc-123',
        fromDoctorName: 'Dr. Evelyn Reed',
        toDoctorId: 'doc-456',
        toDoctorName: 'Dr. Alan Grant',
        createdAt: '2024-07-25T11:00:00Z',
    },
    {
        id: 'consult-002',
        patientId: 'patient-003',
        specialty: 'Endocrinology',
        reason: 'Follow-up on recent HbA1c results. Needs specialist management for Type 2 Diabetes.',
        status: 'Completed',
        fromDoctorId: 'doc-123',
        fromDoctorName: 'Dr. Evelyn Reed',
        toDoctorId: 'doc-789',
        toDoctorName: 'Dr. Ellie Sattler',
        createdAt: '2024-07-19T09:30:00Z',
        notes: 'Endocrinologist has adjusted medication and provided a new diet plan. See their attached notes.'
    }
];


const mockAnalysis: AnalyzeUploadedReportOutput = {
    reportSummary: "The patient's cholesterol levels are slightly elevated, particularly LDL. Blood glucose is within the normal range. Recommend monitoring diet and re-testing in 3 months.",
    healthParameters: [
        { name: 'Total Cholesterol', value: '220', unit: 'mg/dL', referenceRange: '<200', change: '🔴 Alert' },
        { name: 'LDL Cholesterol', value: '140', unit: 'mg/dL', referenceRange: '<100', change: '🔴 Alert' },
        { name: 'HDL Cholesterol', value: '50', unit: 'mg/dL', referenceRange: '>40', change: '🟢 Stable' },
        { name: 'Triglycerides', value: '150', unit: 'mg/dL', referenceRange: '<150', change: '🟡 Caution' },
        { name: 'Blood Glucose', value: '95', unit: 'mg/dL', referenceRange: '70-100', change: '🟢 Stable' },
    ]
}

export const mockUserReports: Report[] = [
    {
        id: 'user-report-001',
        title: 'Annual Blood Panel',
        type: 'blood_test',
        date: '2024-05-15T00:00:00Z',
        clinic: 'Downtown Clinic',
        analysis: mockAnalysis,
    },
     {
        id: 'user-report-002',
        title: 'Follow-up X-Ray',
        type: 'xray',
        date: '2024-06-20T00:00:00Z',
        clinic: 'Ortho Associates',
        analysis: {
            reportSummary: "No significant changes observed since the previous x-ray. The fracture shows good signs of healing. Continue to avoid strenuous activity.",
            healthParameters: []
        },
    }
]

// --- Mock Data for Doctor Portal ---
export const mockDoctors: UserProfile[] = [
    {
        id: 'doc-123',
        name: 'Dr. Evelyn Reed',
        email: 'evelyn.reed@yuktha.com',
        role: 'doctor',
    },
    {
        id: 'doc-456',
        name: 'Dr. Alan Grant',
        email: 'alan.grant@yuktha.com',
        role: 'doctor',
    },
    {
        id: 'doc-789',
        name: 'Dr. Ellie Sattler',
        email: 'ellie.sattler@yuktha.com',
        role: 'doctor',
    }
];

export const mockPatients: UserProfile[] = [
    {
        id: 'patient-001',
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: 'user',
        adherence: 85,
        emergencyInfo: {
            bloodGroup: 'A+',
            bloodGroupOther: '',
            allergies: 'Penicillin',
            allergiesOther: '',
            medications: 'Metformin',
            medicationsOther: '',
            emergencyContact: 'Sarah Doe - 555-555-5555'
        }
    },
    {
        id: 'patient-002',
        name: 'Alice Johnson',
        email: 'alice.j@example.com',
        role: 'user',
        adherence: 95,
        emergencyInfo: {
            bloodGroup: 'O-',
            bloodGroupOther: '',
            allergies: 'No known allergies',
            allergiesOther: '',
            medications: 'None',
            medicationsOther: '',
            emergencyContact: 'Bob Johnson - 555-123-9876'
        }
    },
    {
        id: 'patient-003',
        name: 'Robert Williams',
        email: 'robert.w@example.com',
        role: 'user',
        adherence: 70,
        emergencyInfo: {
            bloodGroup: 'B+',
            bloodGroupOther: '',
            allergies: 'Sulfa Drugs',
            allergiesOther: '',
            medications: 'Glipizide',
            medicationsOther: '',
            emergencyContact: 'Mary Williams - 555-234-5678'
        }
    },
    {
        id: 'patient-004',
        name: 'Maria Garcia',
        email: 'maria.g@example.com',
        role: 'user',
        adherence: 98,
        emergencyInfo: {
            bloodGroup: 'AB-',
            bloodGroupOther: '',
            allergies: 'None',
            allergiesOther: '',
            medications: 'Levothyroxine',
            medicationsOther: '',
            emergencyContact: 'Carlos Garcia - 555-345-6789'
        }
    },
    {
        id: 'patient-005',
        name: 'James Smith',
        email: 'james.s@example.com',
        role: 'user',
        adherence: 90,
        emergencyInfo: {
            bloodGroup: 'A-',
            bloodGroupOther: '',
            allergies: 'Peanuts',
            allergiesOther: '',
            medications: 'Lisinopril, Atorvastatin',
            medicationsOther: '',
            emergencyContact: 'Patricia Smith - 555-456-7890'
        }
    }
];

export const mockPatientReports: Report[] = [
    { ...mockUserReports[0], patientId: 'patient-001', id: 'report-001', date: '2024-07-10T10:00:00Z' },
    { ...mockUserReports[1], patientId: 'patient-001', id: 'report-002', date: '2024-06-20T10:00:00Z' },
    {
        id: 'report-003',
        patientId: 'patient-002',
        title: 'MRI Brain Scan',
        type: 'mri_scan',
        date: '2024-07-01T10:00:00Z',
        clinic: 'Neurology Center',
        analysis: {
            reportSummary: 'MRI shows no signs of acute abnormalities. Minor age-related changes noted.',
            healthParameters: []
        }
    },
     {
        id: 'report-004',
        patientId: 'patient-003',
        title: 'HbA1c Test',
        type: 'blood_test',
        date: '2024-07-18T10:00:00Z',
        clinic: 'Diabetes Center',
        analysis: {
            reportSummary: 'Patient\'s HbA1c is 7.8%, indicating poor glycemic control. Immediate follow-up required.',
            healthParameters: [
                 { name: 'HbA1c', value: '7.8', unit: '%', referenceRange: '4.0 - 5.6', change: '🔴 Alert' },
            ]
        }
    }
];

export const mockPatientNotes: ClinicalNote[] = [
    {
        id: 'note-001',
        patientId: 'patient-001',
        text: 'Patient reports feeling well. Discussed importance of diet in managing cholesterol. Will follow up in 3 months.',
        doctorId: 'doc-123',
        doctorName: 'Dr. Evelyn Reed',
        createdAt: '2024-07-22T14:30:00Z',
    },
     {
        id: 'note-002',
        patientId: 'patient-001',
        text: 'Prescribed Amoxicillin for bacterial infection.',
        doctorId: 'doc-123',
        doctorName: 'Dr. Evelyn Reed',
        createdAt: '2024-07-20T10:05:00Z',
    }
];

    