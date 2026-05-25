import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI features will fallback to helpful mockup analytics.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ============================================
// IN-MEMORY HIGH FIDELITY SCHOOL DATABASE
// ============================================

const initialParents = [
  {
    id: "PAR-2026-001",
    fullName: "Tinashe Ndlovu",
    relationship: "Father",
    nationalId: "63-248102-K-09",
    phoneNumber: "+263 77 412 8901",
    email: "tndlovu@gmail.co.zw",
    address: "12 Chatsworth Road, Belgravia, Harare, Zimbabwe",
    occupation: "Civil Engineer",
    secondaryEmergencyContact: "Munashe Ndlovu (Uncle) - +263 71 234 5678"
  },
  {
    id: "PAR-2026-002",
    fullName: "Ropa Chinyanga",
    relationship: "Mother",
    nationalId: "48-109287-B-43",
    phoneNumber: "+263 78 555 1234",
    email: "ropa.chinyanga@gmail.com",
    address: "42 Glenara Avenue, Highlands, Harare, Zimbabwe",
    occupation: "Retail Manager",
    secondaryEmergencyContact: "Takura Chinyanga (Father) - +263 77 912 3456"
  }
];

const initialLearners = [
  {
    id: "STU-2026-001",
    firstName: "Naledi",
    surname: "Ndlovu",
    gender: "Female",
    dateOfBirth: "2010-04-12",
    birthCertificateNumber: "BYO-8910/10",
    passportPhoto: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80",
    studentRegistrationNumber: "STU-2026-001",
    classGrade: "Form 4",
    stream: "Science",
    admissionDate: "2023-01-10",
    residentialAddress: "12 Chatsworth Road, Belgravia, Harare",
    medicalInformation: "Penicillin allergy, asthmatic (inhaler in backpack)",
    emergencyContactName: "Tinashe Ndlovu",
    emergencyContactPhone: "+263 77 412 8901",
    parentId: "PAR-2026-001"
  },
  {
    id: "STU-2026-002",
    firstName: "Takudzwa",
    surname: "Chinyanga",
    gender: "Male",
    dateOfBirth: "2013-09-22",
    birthCertificateNumber: "HRE-10924/13",
    passportPhoto: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=200&auto=format&fit=crop&q=80",
    studentRegistrationNumber: "STU-2026-002",
    classGrade: "Grade 7",
    stream: "Gold",
    admissionDate: "2020-01-14",
    residentialAddress: "42 Glenara Avenue, Highlands, Harare",
    medicalInformation: "No known allergies, fully vaccinated.",
    emergencyContactName: "Ropa Chinyanga",
    emergencyContactPhone: "+263 78 555 1234",
    parentId: "PAR-2026-002"
  }
];

const initialSubjects = [
  { id: "MAT-4008", name: "Mathematics", code: "MAT-4008", teacherName: "Mr. S. Sibanda" },
  { id: "ENG-1122", name: "English Language", code: "ENG-1122", teacherName: "Mrs. J. Gumbo" },
  { id: "CHE-5001", name: "Chemistry", code: "CHE-5001", teacherName: "Dr. T. Mutasa" },
  { id: "SHO-3001", name: "Shona Literature", code: "SHO-3001", teacherName: "Mhuri Shoko" },
  { id: "AGR-4015", name: "Agriculture", code: "AGR-4015", teacherName: "Mr. F. Mpofu" },
  { id: "HER-2005", name: "Heritage Studies", code: "HER-2005", teacherName: "Mrs. N. Ncube" },
  { id: "GEN-0070", name: "General Paper", code: "GEN-0070", teacherName: "Mr. A. Moyo" }
];

const initialTimetable = [
  // Form 4 Science Timetable
  { time: "08:00 - 09:00", day: "Monday", subject: "Mathematics", room: "Lab 2" },
  { time: "09:00 - 10:00", day: "Monday", subject: "Chemistry", room: "Science Lab 1" },
  { time: "10:30 - 11:30", day: "Monday", subject: "English Language", room: "Room 14" },
  { time: "11:30 - 12:30", day: "Monday", subject: "Shona Literature", room: "Room 15" },
  { time: "13:30 - 14:30", day: "Monday", subject: "Agriculture", room: "School Plot" },

  { time: "08:00 - 09:00", day: "Tuesday", subject: "Chemistry", room: "Science Lab 1" },
  { time: "09:00 - 10:00", day: "Tuesday", subject: "Mathematics", room: "Lab 2" },
  { time: "10:30 - 11:30", day: "Tuesday", subject: "English Language", room: "Room 14" },
  { time: "11:30 - 12:30", day: "Tuesday", subject: "Agriculture", room: "School Plot" },

  { time: "08:00 - 09:00", day: "Wednesday", subject: "Mathematics", room: "Lab 2" },
  { time: "09:00 - 10:00", day: "Wednesday", subject: "Shona Literature", room: "Room 15" },
  { time: "10:30 - 11:30", day: "Wednesday", subject: "Chemistry", room: "Science Lab 1" },

  { time: "08:00 - 09:00", day: "Thursday", subject: "English Language", room: "Room 14" },
  { time: "09:00 - 10:00", day: "Thursday", subject: "Agriculture", room: "School Plot" },
  { time: "10:30 - 11:30", day: "Thursday", subject: "Mathematics", room: "Lab 2" },

  { time: "08:00 - 09:00", day: "Friday", subject: "Shona Literature", room: "Room 15" },
  { time: "09:00 - 10:00", day: "Friday", subject: "Chemistry", room: "Science Lab 1" },
  { time: "10:30 - 11:30", day: "Friday", subject: "English Language", room: "Room 14" },
];

const initialAssignments = [
  {
    id: "HW-001",
    subjectCode: "MAT-4008",
    subjectName: "Mathematics",
    title: "ZIMSEC Trigonometry & Bearings Problem",
    description: "Solve questions 1 through 10 on bearings from the ZIMSEC Revision Book 2026. Draw clean bearing grids and show complete steps.",
    dueDate: "2026-06-01",
    maxPoints: 50,
  },
  {
    id: "HW-002",
    subjectCode: "CHE-5001",
    subjectName: "Chemistry",
    title: "Volumetric Analysis & Acid-Base Titration Calculations",
    description: "Write down the balanced ionic equation for sodium carbonate titration with hydrochloric acid and calculate the molar concentration of HCl.",
    dueDate: "2026-05-30",
    maxPoints: 20,
  },
  {
    id: "HW-003",
    subjectCode: "SHO-3001",
    subjectName: "Shona Literature",
    title: "Nzvengetere neUnyanzvi mukunyora kwaPatrick Chakaipa",
    description: "Tsanangurai mashandisirwo omutauro nematambudziko anotarisana nevatambi mubhuku rinonzi 'PFUMO RECHIMA'. Shongai mitsara yakachena zvakakwana.",
    dueDate: "2026-06-03",
    maxPoints: 30,
  },
  {
    id: "HW-004",
    subjectCode: "HER-2005",
    subjectName: "Heritage Studies",
    title: "Great Zimbabwe Architecture & Social Layout",
    description: "Review your class notes on the Great Enclosure. Summarize why the Stone Walls were constructed without mortar and outline the spiritual meaning.",
    dueDate: "2026-05-29",
    maxPoints: 15,
  }
];

const initialSubmissions = [
  {
    id: "SUB-001",
    assignmentId: "HW-002",
    learnerId: "STU-2026-001",
    submittedAt: "2026-05-24T14:20:00Z",
    status: "Graded",
    fileName: "naledi_titration_hw.pdf",
    fileSize: "1.2 MB",
    grade: 18,
    teacherFeedback: "Excellent work Naledi. You showed clear dimensional analysis and got the right stoichiometric ratios."
  },
  {
    id: "SUB-002",
    assignmentId: "HW-004",
    learnerId: "STU-2026-002",
    submittedAt: "2026-05-25T10:15:00Z",
    status: "Submitted",
    fileName: "takudzwa_great_zimbabwe.docx",
    fileSize: "680 KB",
  }
];

const initialMarks = [
  // Naledi (STU-2026-001) Form 4
  { id: "M-001", learnerId: "STU-2026-001", subjectCode: "MAT-4008", subjectName: "Mathematics", term: "Term 1", year: 2026, score: 85, type: "CW" },
  { id: "M-002", learnerId: "STU-2026-001", subjectCode: "MAT-4008", subjectName: "Mathematics", term: "Term 1", year: 2026, score: 92, type: "Exam" },
  { id: "M-003", learnerId: "STU-2026-001", subjectCode: "ENG-1122", subjectName: "English Language", term: "Term 1", year: 2026, score: 78, type: "CW" },
  { id: "M-004", learnerId: "STU-2026-001", subjectCode: "ENG-1122", subjectName: "English Language", term: "Term 1", year: 2026, score: 81, type: "Exam" },
  { id: "M-005", learnerId: "STU-2026-001", subjectCode: "CHE-5001", subjectName: "Chemistry", term: "Term 1", year: 2026, score: 88, type: "Exam" },
  { id: "M-006", learnerId: "STU-2026-001", subjectCode: "SHO-3001", subjectName: "Shona Literature", term: "Term 1", year: 2026, score: 54, type: "CW" },
  { id: "M-007", learnerId: "STU-2026-001", subjectCode: "SHO-3001", subjectName: "Shona Literature", term: "Term 1", year: 2026, score: 60, type: "Exam" },
  { id: "M-008", learnerId: "STU-2026-001", subjectCode: "AGR-4015", subjectName: "Agriculture", term: "Term 1", year: 2026, score: 82, type: "Exam" },

  // Takudzwa (STU-2026-002) Grade 7
  { id: "M-009", learnerId: "STU-2026-002", subjectCode: "MAT-4008", subjectName: "Mathematics", term: "Term 1", year: 2026, score: 65, type: "CW" },
  { id: "M-010", learnerId: "STU-2026-002", subjectCode: "MAT-4008", subjectName: "Mathematics", term: "Term 1", year: 2026, score: 73, type: "Exam" },
  { id: "M-011", learnerId: "STU-2026-002", subjectCode: "ENG-1122", subjectName: "English Language", term: "Term 1", year: 2026, score: 82, type: "Exam" },
  { id: "M-012", learnerId: "STU-2026-002", subjectCode: "HER-2005", subjectName: "Heritage Studies", term: "Term 1", year: 2026, score: 88, type: "Exam" },
  { id: "M-013", learnerId: "STU-2026-002", subjectCode: "GEN-0070", subjectName: "General Paper", term: "Term 1", year: 2026, score: 71, type: "Exam" },
  { id: "M-014", learnerId: "STU-2026-002", subjectCode: "AGR-4015", subjectName: "Agriculture", term: "Term 1", year: 2026, score: 90, type: "Exam" },
];

const initialStatements = [
  {
    learnerId: "STU-2026-001",
    totalInvoiced: 2350.00,
    totalPaid: 1150.00,
    outstandingBalance: 1200.00,
    invoices: [
      { id: "INV-2026-001", date: "2026-01-05", description: "Term 1 Tuition Fee (Form 4 Science)", amount: 1800.00 },
      { id: "INV-2026-002", date: "2026-01-05", description: "Science Laboratory Equipment & Chemical Fee", amount: 350.00 },
      { id: "INV-2026-003", date: "2026-02-10", description: "School Sports Equipment & Outing Fund", amount: 200.00 },
    ],
    payments: [
      { id: "PMT-001", invoiceId: "INV-2026-001", date: "2026-01-12", amount: 1000.00, paymentMethod: "Bank Transfer", referenceNumber: "TXN10928374", status: "Cleared" },
      { id: "PMT-002", invoiceId: "INV-2026-003", date: "2026-02-15", amount: 150.00, paymentMethod: "EcoCash", referenceNumber: "PP260215.1432.A892", status: "Cleared" }
    ]
  },
  {
    learnerId: "STU-2026-002",
    totalInvoiced: 1500.00,
    totalPaid: 1050.00,
    outstandingBalance: 450.00,
    invoices: [
      { id: "INV-2026-004", date: "2026-01-05", description: "Term 1 Tuition Fee (Grade 7 Gold)", amount: 1300.00 },
      { id: "INV-2026-005", date: "2026-01-05", description: "General Agriculture & Technology Project Fee", amount: 200.00 },
    ],
    payments: [
      { id: "PMT-003", invoiceId: "INV-2026-004", date: "2026-01-10", amount: 1050.00, paymentMethod: "OneMoney", referenceNumber: "OM99118A", status: "Cleared" }
    ]
  }
];

const initialExtramural = [
  { id: "EX-001", learnerId: "STU-2026-001", activityName: "Debate & Public Speaking Society", coachInstructor: "Mrs. J. Gumbo", achievements: "National Schools Debate Semi-Finalist 2026", schedule: "Tuesdays & Thursdays, 15:00 - 16:30", status: "Active" },
  { id: "EX-002", learnerId: "STU-2026-001", activityName: "Girls Volleyball First Team", coachInstructor: "Coach F. Mpofu", achievements: "Axe Cup Silver Medalists vs Allan Wilson", schedule: "Mondays & Wednesdays, 15:00 - 16:30", status: "Active" },
  { id: "EX-003", learnerId: "STU-2026-002", activityName: "Junior Chess Club", coachInstructor: "Mr. S. Sibanda", achievements: "A-Division Harare Junior Champion 2026", schedule: "Wednesdays & Fridays, 13:30 - 14:30", status: "Active" }
];

const initialAttendance = [
  { id: "AT-001", learnerId: "STU-2026-001", date: "2026-05-21", status: "Present" },
  { id: "AT-002", learnerId: "STU-2026-001", date: "2026-05-22", status: "Present" },
  { id: "AT-003", learnerId: "STU-2026-001", date: "2026-05-25", status: "Present" },
  
  { id: "AT-004", learnerId: "STU-2026-002", date: "2026-05-21", status: "Absent", reasonForAbsence: "Dental appointment (Mother called office)" },
  { id: "AT-005", learnerId: "STU-2026-002", date: "2026-05-22", status: "Present" },
  { id: "AT-006", learnerId: "STU-2026-002", date: "2026-05-25", status: "Late" }
];

const initialAnnouncements = [
  {
    id: "AN-001",
    title: "Mid-Year Term ZIMSEC Registrations 2026",
    content: "All Form 4 pupils registering for ZIMSEC October/November syllabus are reminded to submit 3 passport sized color photos, certified copies of birth certificates, and proof of payment by June 12th. Please ensure correctness of candidate details.",
    sender: "Administration (Headmaster's Office)",
    targetRoles: ["Admin", "Teacher", "Parent", "Learner"],
    date: "2026-05-24",
    urgency: "High"
  },
  {
    id: "AN-002",
    title: "EcoCash / OneMoney Payment System Online",
    content: "Parents can now pay outstanding fees instantly using EcoCash or OneMoney right inside the Smart School Hub App. Keep your phone handy to approve your mobile money merchant prompt.",
    sender: "Accounts Office",
    targetRoles: ["Parent"],
    date: "2026-05-22",
    urgency: "Normal"
  },
  {
    id: "AN-003",
    title: "Annual Sports Inter-House Gala Weekend",
    content: "We look forward to welcoming all parents, guardians, and guests to the Harare Elite Academy Annual Sports Gala this Saturday at the main athletics grounds. Entrance is absolutely free!",
    sender: "Sports Director",
    targetRoles: ["Admin", "Teacher", "Parent", "Learner"],
    date: "2026-05-20",
    urgency: "Normal"
  }
];

const initialChats = [
  { id: "CH-001", parentId: "PAR-2026-001", teacherName: "Dr. T. Mutasa", sender: "Teacher", message: "Hello Tinashe, Naledi is doing wonderfully in Chemistry but struggled with her Shona assignment. Could you encourage her to write Shona reviews?", timestamp: "2026-05-23T09:00:00Z" },
  { id: "CH-002", parentId: "PAR-2026-001", teacherName: "Dr. T. Mutasa", sender: "Parent", message: "Thank you Dr. Mutasa, I will speak to her tonight and help her with traditional literature novels.", timestamp: "2026-05-23T11:15:00Z" }
];

// In-Memory mutable structure mimicking DB tables
let dB = {
  parents: [...initialParents],
  learners: [...initialLearners],
  subjects: [...initialSubjects],
  timetable: [...initialTimetable],
  assignments: [...initialAssignments],
  submissions: [...initialSubmissions],
  marks: [...initialMarks],
  statements: [...initialStatements],
  extramural: [...initialExtramural],
  attendance: [...initialAttendance],
  announcements: [...initialAnnouncements],
  chats: [...initialChats]
};

// ============================================
// REST API ROUTING
// ============================================

// Fetch state
app.get("/api/state", (req, res) => {
  res.json(dB);
});

// Create learner
app.post("/api/learners", (req, res) => {
  const { learner, parent } = req.body;
  
  if (!learner || !parent) {
    return res.status(400).json({ error: "Missing learner or parent configuration" });
  }

  // Generate IDs
  const parentId = `PAR-2026-00${dB.parents.length + 1}`;
  const learnerId = `STU-2026-00${dB.learners.length + 1}`;

  const finalParent = {
    id: parentId,
    fullName: parent.fullName || "Unspecified Parent",
    relationship: parent.relationship || "Guardian",
    nationalId: parent.nationalId || "N/A",
    phoneNumber: parent.phoneNumber || "+263 77 000 0000",
    email: parent.email || "parent@example.com",
    address: parent.address || learner.residentialAddress || "Harare, Zimbabwe",
    occupation: parent.occupation || "Unspecified",
    secondaryEmergencyContact: parent.secondaryEmergencyContact || ""
  };

  const finalLearner = {
    id: learnerId,
    firstName: learner.firstName,
    surname: learner.surname,
    gender: learner.gender,
    dateOfBirth: learner.dateOfBirth,
    birthCertificateNumber: learner.birthCertificateNumber || "N/A",
    passportPhoto: learner.passportPhoto || `https://picsum.photos/seed/${learner.firstName}/200`,
    studentRegistrationNumber: learnerId,
    classGrade: learner.classGrade || "Form 4",
    stream: learner.stream || "Science",
    admissionDate: learner.admissionDate || new Date().toISOString().split('T')[0],
    residentialAddress: learner.residentialAddress,
    medicalInformation: learner.medicalInformation || "None disclosed",
    emergencyContactName: finalParent.fullName,
    emergencyContactPhone: finalParent.phoneNumber,
    parentId: parentId
  };

  dB.parents.push(finalParent);
  dB.learners.push(finalLearner);

  // Initialize statement
  dB.statements.push({
    learnerId: learnerId,
    totalInvoiced: 1800.00,
    totalPaid: 0,
    outstandingBalance: 1800.00,
    invoices: [
      { id: `INV-2026-0${10 + dB.statements.length}`, date: new Date().toISOString().split('T')[0], description: `Term Tuition fees (${finalLearner.classGrade})`, amount: 1800.00 }
    ],
    payments: []
  });

  // Pre-apply default attendance
  dB.attendance.push({
    id: `AT-0${10 + dB.attendance.length}`,
    learnerId: learnerId,
    date: new Date().toISOString().split('T')[0],
    status: "Present"
  });

  res.json({ success: true, learner: finalLearner, parent: finalParent });
});

// Submit/updates grade / record marks for student
app.post("/api/marks", (req, res) => {
  const { learnerId, subjectCode, subjectName, score, type, term, year } = req.body;
  if (!learnerId || !subjectCode || score === undefined) {
    return res.status(400).json({ error: "Missing required mark attributes" });
  }

  const newMark = {
    id: `M-0${100 + dB.marks.length}`,
    learnerId,
    subjectCode,
    subjectName: subjectName || "General Subject",
    term: term || "Term 1",
    year: year || 2026,
    score: Number(score),
    type: type || "CW"
  };

  dB.marks.push(newMark);
  res.json({ success: true, mark: newMark });
});

// Upload assignment
app.post("/api/assignments", (req, res) => {
  const { subjectCode, subjectName, title, description, dueDate, maxPoints } = req.body;
  if (!subjectCode || !title || !dueDate) {
    return res.status(400).json({ error: "Missing assignment attributes" });
  }

  const newHW = {
    id: `HW-0${10 + dB.assignments.length}`,
    subjectCode,
    subjectName: subjectName || "Mathematics",
    title,
    description,
    dueDate,
    maxPoints: Number(maxPoints) || 100
  };

  dB.assignments.push(newHW);
  
  // Broad announcement of new homework
  dB.announcements.push({
    id: `AN-0${100 + dB.announcements.length}`,
    title: `New Assignment Alert: ${title}`,
    content: `A new assignment has been posted for ${newHW.subjectName}. Title: "${title}" - due on ${dueDate}.`,
    sender: "Homework Portal",
    targetRoles: ["Parent", "Learner"],
    date: new Date().toISOString().split('T')[0],
    urgency: "Normal"
  });

  res.json({ success: true, assignment: newHW });
});

// Submit Homework
app.post("/api/submissions", (req, res) => {
  const { assignmentId, learnerId, fileName, fileSize } = req.body;
  if (!assignmentId || !learnerId || !fileName) {
    return res.status(400).json({ error: "Missing required fields for submission" });
  }

  const newSub = {
    id: `SUB-0${100 + dB.submissions.length}`,
    assignmentId,
    learnerId,
    submittedAt: new Date().toISOString(),
    status: "Submitted" as const,
    fileName,
    fileSize: fileSize || "512 KB"
  };

  dB.submissions.push(newSub);
  res.json({ success: true, submission: newSub });
});

// Grade single assignment submission
app.post("/api/grade-submission", (req, res) => {
  const { submissionId, grade, feedback } = req.body;
  const sub = dB.submissions.find(s => s.id === submissionId);
  if (!sub) {
    return res.status(404).json({ error: "Submission not found" });
  }

  sub.status = "Graded";
  sub.grade = Number(grade);
  sub.teacherFeedback = feedback || "Polished effort!";
  res.json({ success: true, submission: sub });
});

// Record Attendance
app.post("/api/attendance", (req, res) => {
  const { learnerId, status, date, reason } = req.body;
  if (!learnerId || !status) {
    return res.status(400).json({ error: "Missing attendance attributes" });
  }

  const targetDate = date || new Date().toISOString().split('T')[0];

  // See if already exists
  const existing = dB.attendance.find(a => a.learnerId === learnerId && a.date === targetDate);
  if (existing) {
    existing.status = status;
    existing.reasonForAbsence = reason;
    return res.json({ success: true, record: existing });
  }

  const newRec = {
    id: `AT-0${100 + dB.attendance.length}`,
    learnerId,
    date: targetDate,
    status,
    reasonForAbsence: reason
  };

  dB.attendance.push(newRec);

  // If student is absent, trigger immediate push/SMS simulation announcement for parent
  if (status === "Absent") {
    dB.announcements.push({
      id: `AN-0${100 + dB.announcements.length}`,
      title: "Immediate Alert: Learner Absence Report",
      content: `Please note that student ${dB.learners.find(l => l.id === learnerId)?.firstName || 'your child'} was reported absent today (${targetDate}). Please contact the admin if this was an oversight.`,
      sender: "Digital Roll-call Bureau",
      targetRoles: ["Parent"],
      date: targetDate,
      urgency: "High"
    });
  }

  res.json({ success: true, record: newRec });
});

// Process Fees Payment
app.post("/api/pay-fees", (req, res) => {
  const { learnerId, amount, paymentMethod, referenceNumber } = req.body;
  if (!learnerId || !amount || !paymentMethod) {
    return res.status(400).json({ error: "Missing payment parameters" });
  }

  const statement = dB.statements.find(s => s.learnerId === learnerId);
  if (!statement) {
    return res.status(404).json({ error: "Statement record not found for learner" });
  }

  const pAmount = Number(amount);
  const refNum = referenceNumber || `MP-${Date.now().toString().slice(-6)}`;

  const newPayment = {
    id: `PMT-0${100 + dB.statements.flatMap(s => s.payments).length}`,
    invoiceId: statement.invoices[0]?.id || "INV-GENERIC",
    date: new Date().toISOString().split('T')[0],
    amount: pAmount,
    paymentMethod,
    referenceNumber: refNum,
    status: "Cleared" as const
  };

  statement.payments.push(newPayment);
  statement.totalPaid += pAmount;
  statement.outstandingBalance = Math.max(0, statement.totalInvoiced - statement.totalPaid);

  // Send communication warning clear bill
  dB.announcements.push({
    id: `AN-0${100 + dB.announcements.length}`,
    title: "Financial Receipt Issued",
    content: `Great news! Payment of USD $${pAmount.toFixed(2)} received successfully via ${paymentMethod} for student registry: ${learnerId}. Reference: ${refNum}. Updated Account Balance: USD $${statement.outstandingBalance.toFixed(2)}.`,
    sender: "Bursar Accounts Division",
    targetRoles: ["Parent"],
    date: new Date().toISOString().split('T')[0],
    urgency: "Normal"
  });

  res.json({ success: true, statement });
});

// Parent/Teacher Messaging
app.post("/api/chats", (req, res) => {
  const { parentId, teacherName, sender, message } = req.body;
  if (!parentId || !message) {
    return res.status(400).json({ error: "Missing message details" });
  }

  const newChat = {
    id: `CH-0${100 + dB.chats.length}`,
    parentId,
    teacherName: teacherName || "Dr. T. Mutasa",
    sender: sender || "Parent",
    message,
    timestamp: new Date().toISOString()
  };

  dB.chats.push(newChat);
  res.json({ success: true, chat: newChat });
});

// Create General Announcement
app.post("/api/announcements", (req, res) => {
  const { title, content, sender, targetRoles, urgency } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Missing essential announcement items" });
  }

  const newAnn = {
    id: `AN-0${100 + dB.announcements.length}`,
    title,
    content,
    sender: sender || "School Board",
    targetRoles: targetRoles || ["Admin", "Teacher", "Parent", "Learner"],
    date: new Date().toISOString().split('T')[0],
    urgency: urgency || "Normal"
  };

  dB.announcements.push(newAnn);
  res.json({ success: true, announcement: newAnn });
});

// Add Extracurricular activities
app.post("/api/extracurricular", (req, res) => {
  const { learnerId, activityName, coachInstructor, schedule, achievements } = req.body;
  if (!learnerId || !activityName) {
    return res.status(400).json({ error: "Missing parameters" });
  }

  const newEx = {
    id: `EX-0${100 + dB.extramural.length}`,
    learnerId,
    activityName,
    coachInstructor: coachInstructor || "Sports Coach",
    achievements: achievements || "Participant",
    schedule: schedule || "TBA",
    status: "Active"
  };

  dB.extramural.push(newEx);
  res.json({ success: true, activity: newEx });
});


// ============================================
// GEMINI SERVER-SIDE ANALYTICS & RECOMMENDATIONS API
// ============================================

app.post("/api/gemini/analyze", async (req, res) => {
  const { studentName, classGrade, subjects, currentMarks, parentId } = req.body;
  
  if (!studentName || !currentMarks || !Array.isArray(currentMarks)) {
    return res.status(400).json({ error: "Student characteristics or marks are required for analysis." });
  }

  // Check if API Key is configured
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Generate simulated recommendation list from a mock smart engine
    const backupRecommendations = [
      `📊 **Academic Trend Analysis:** ${studentName} shows an incredibly high aptitude in quantitative domains with stellar results. Fine-tuning exam timing can yield pristine scores.`,
      `🧠 **ZIMSEC Synergy Tips:** Focus intensely on early Shona writing revisions. Dedicating 30 minutes to reading classic novels (e.g., Patrick Chakaipa's works) will build vocabulary.`,
      `📝 **Concrete Study Pathway:** Create visual graphs representing the Great Zimbabwe spiritual levels to lock in conceptual Heritage Studies items.`,
      `⏳ **Strategic Extramural Harmony:** Strike a balanced schedule between Chess competitions and daily Chemistry syllabus assignments to lock down maximum honors!`
    ];
    return res.json({
      success: true,
      analysis: `### Smart Performance Insight for ${studentName} (${classGrade})\n*(Simulated engine due to vacant GEMINI_API_KEY secret)*\n\nOverall average calculations show brilliant performance, with strong grades in heavy logic fields. Let's outline the recommended study itinerary:\n\n1. **Core Quantitative Track:** Continue leveraging deep analytical logic. Prepare sample ZIMSEC question sets under 45-minute strict countdowns.\n2. **Cultural Literature Booster:** Boost humanities grades by practicing direct translations and classic prose analysis.\n3. **Extracurricular Focus:** Excellent balance in Chess and Debate programs; this builds crucial cognitive logic. Keep up the amazing work!`,
      recommendations: backupRecommendations
    });
  }

  try {
    const ai = getGeminiClient();

    // Prepare prompt
    const prompt = `You are a professional educational analytics counselor analyzing a Zimbabwean student's report card.
Student Name: ${studentName}
Grade Level: ${classGrade}
Current Grades/Marks:
${currentMarks.map(m => `- ${m.subjectName} (${m.type}): ${m.score}%`).join("\n")}

Respond in professional markdown with:
1. Academic Performance Analysis (strongest subjects, focus areas, development trends).
2. Actionable study recommendations aligned to the Zimbabwean curriculum (ZIMSEC / Cambridge).
3. Suggestions for maintaining extracurricular balance.
Ensure a encouraging, constructive, and highly professional academic tone. Keep the response to 3-4 paragraphs.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const textResult = response.text || "Report completed successfully.";
    
    // Split key action points to display
    const recommendations = textResult
      .split("\n")
      .filter(line => line.startsWith("-") || line.match(/^\d\./) || line.includes("**"))
      .slice(0, 4);

    res.json({ 
      success: true, 
      analysis: textResult,
      recommendations: recommendations.length > 0 ? recommendations : ["Analyze past paper solutions weekly", "Dedicate structured focus to language revisions", "Leverage mathematical logic in science schemas"] 
    });

  } catch (error: any) {
    console.error("Gemini model analysis error:", error);
    res.status(500).json({ error: "AI reasoning failed: " + error.message });
  }
});


// ============================================
// ENVIRONMENT INITIALIZATION & MIDDLEWARE SETUP
// ============================================

async function startServer() {
  // Vite middleware setup if in Dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets compiled from client build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart School Hub Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
