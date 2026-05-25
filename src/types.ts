export type UserRole = "Admin" | "Teacher" | "Parent" | "Learner";

export interface ParentProfile {
  id: string;
  fullName: string;
  relationship: string;
  nationalId: string;
  phoneNumber: string;
  email: string;
  address: string;
  occupation: string;
  secondaryEmergencyContact: string;
}

export interface LearnerProfile {
  id: string; // registration number, e.g., STU-2026-001
  firstName: string;
  surname: string;
  gender: string;
  dateOfBirth: string;
  birthCertificateNumber: string;
  passportPhoto: string; // URL or placeholder
  studentRegistrationNumber: string;
  classGrade: string; // e.g., "Grade 7", "Form 4"
  stream: string; // e.g., "Gold", "Science"
  admissionDate: string;
  residentialAddress: string;
  medicalInformation: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  parentId: string; // links to ParentProfile
}

export interface SubjectAllocation {
  id: string;
  name: string;
  code: string; // ZIMSEC code, e.g., 4008 for Math
  teacherName: string;
}

export interface TimetablePeriod {
  time: string;
  day: string; // "Monday", "Tuesday", etc.
  subject: string;
  room: string;
}

export interface HomeworkAssignment {
  id: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  description: string;
  dueDate: string;
  maxPoints: number;
  attachments?: string[]; // list of file names
}

export interface HomeworkSubmission {
  id: string;
  assignmentId: string;
  learnerId: string;
  submittedAt: string;
  status: "Submitted" | "Graded";
  fileName: string;
  fileSize?: string;
  grade?: number;
  teacherFeedback?: string;
}

export interface AcademicMark {
  id: string;
  learnerId: string;
  subjectCode: string;
  subjectName: string;
  term: string; // "Term 1", "Term 2", "Term 3"
  year: number;
  score: number; // out of 100
  type: "CW" | "Exam"; // Classwork or Comprehensive Exam
}

export interface ReportCard {
  learnerId: string;
  term: string;
  academicProgress: {
    subjectName: string;
    subjectCode: string;
    score: number;
    grade: string; // e.g., "A", "B", "C"
    teacherComments: string;
  }[];
  termAverage: number;
  overallGrade: string;
  positionInClass: number;
  totalClassSize: number;
  generalComments: string;
  headmasterComments: string;
}

export interface FinancialInvoice {
  id: string;
  date: string;
  description: string;
  amount: number;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  date: string;
  amount: number;
  paymentMethod: "EcoCash" | "OneMoney" | "Bank Transfer";
  referenceNumber: string;
  status: "Cleared" | "Pending";
}

export interface FinancialStatement {
  learnerId: string;
  totalInvoiced: number;
  totalPaid: number;
  outstandingBalance: number;
  invoices: FinancialInvoice[];
  payments: PaymentRecord[];
}

export interface ExtracurricularActivity {
  id: string;
  learnerId: string;
  activityName: string; // Sports, Athletics, Music, Debate, Chess, Clubs, Cultural
  coachInstructor: string;
  achievements: string;
  schedule: string;
  status: string; // "Active", "Honored", "Completed"
}

export interface AttendanceRecord {
  id: string;
  learnerId: string;
  date: string; // YYYY-MM-DD
  status: "Present" | "Absent" | "Late";
  reasonForAbsence?: string;
}

export interface SystemAnnouncement {
  id: string;
  title: string;
  content: string;
  sender: string;
  targetRoles: UserRole[];
  date: string;
  urgency: "High" | "Normal" | "Low";
}

export interface MessageWithTeacher {
  id: string;
  parentId: string;
  teacherName: string;
  sender: "Parent" | "Teacher";
  message: string;
  timestamp: string;
}
