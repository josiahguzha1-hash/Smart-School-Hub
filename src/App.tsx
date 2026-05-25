import React, { useState, useEffect } from "react";
import { 
  Users, BookOpen, DollarSign, Activity, FileText, Calendar, 
  Clock, Send, MessageSquare, Plus, Search, Sparkles, 
  CheckCircle2, AlertCircle, Trash2, Edit2, ShieldAlert,
  GraduationCap, Download, ChevronRight, Check, X, Bell, Laptop
} from "lucide-react";
import { 
  UserRole, LearnerProfile, ParentProfile, SubjectAllocation, 
  TimetablePeriod, HomeworkAssignment, HomeworkSubmission, AcademicMark, 
  FinancialStatement, ExtracurricularActivity, AttendanceRecord, 
  SystemAnnouncement, MessageWithTeacher 
} from "./types";

export default function App() {
  // Roles list
  const roles: UserRole[] = ["Admin", "Teacher", "Parent", "Learner"];
  const [currentRole, setCurrentRole] = useState<UserRole>("Admin");

  // Database State pulled from the Server API
  const [db, setDb] = useState<{
    parents: ParentProfile[];
    learners: LearnerProfile[];
    subjects: SubjectAllocation[];
    timetable: TimetablePeriod[];
    assignments: HomeworkAssignment[];
    submissions: HomeworkSubmission[];
    marks: AcademicMark[];
    statements: FinancialStatement[];
    extramural: ExtracurricularActivity[];
    attendance: AttendanceRecord[];
    announcements: SystemAnnouncement[];
    chats: MessageWithTeacher[];
  } | null>(null);

  // Loading and Error levels
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successToast, setSuccessToast] = useState("");

  // UI Selection States
  const [selectedLearnerId, setSelectedLearnerId] = useState<string>("STU-2026-001");
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>("MAT-4008");
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  // Form states
  // 1. Add Learner Form
  const [newLearner, setNewLearner] = useState({
    firstName: "",
    surname: "",
    gender: "Female",
    dateOfBirth: "",
    birthCertificateNumber: "",
    classGrade: "Form 4",
    stream: "Science",
    residentialAddress: "",
    medicalInformation: "",
  });
  const [newParent, setNewParent] = useState({
    fullName: "",
    relationship: "Father",
    nationalId: "",
    phoneNumber: "",
    email: "",
    occupation: "",
    secondaryEmergencyContact: "",
  });
  const [showAddLearnerModal, setShowAddLearnerModal] = useState(false);

  // 2. Marks Submission Form
  const [markForm, setMarkForm] = useState({
    learnerId: "STU-2026-001",
    subjectCode: "MAT-4008",
    score: 80,
    term: "Term 1",
    type: "Exam" as "CW" | "Exam",
  });

  // 3. Assignment Form
  const [assignmentForm, setAssignmentForm] = useState({
    subjectCode: "MAT-4008",
    title: "",
    description: "",
    dueDate: "",
    maxPoints: 50,
  });

  // 4. Submission Upload Simulation
  const [uploadFileName, setUploadFileName] = useState("solution_report.pdf");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");

  // 5. Attendance Recording
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);

  // 6. Fees payment
  const [paymentAmount, setPaymentAmount] = useState<number>(300);
  const [paymentMethod, setPaymentMethod] = useState<"EcoCash" | "OneMoney" | "Bank Transfer">("EcoCash");
  const [paymentPhone, setPaymentPhone] = useState("+263 77 ");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // 7. Messaging state
  const [typedMessage, setTypedMessage] = useState("");

  // 8. Announcement broadcast
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    urgency: "Normal" as "High" | "Normal" | "Low",
    targetRoles: ["Parent", "Learner"] as UserRole[],
  });

  // 9. AI Study Recommendations
  const [aiReport, setAiReport] = useState<string>("");
  const [analyzingAi, setAnalyzingAi] = useState(false);

  // Search filter
  const filteredLearners = db?.learners.filter(l => 
    `${l.firstName} ${l.surname} ${l.id}`.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const currentLearner = db?.learners.find(l => l.id === selectedLearnerId) || db?.learners[0];

  // Fetch Database on startup
  const fetchState = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/state");
      if (!res.ok) throw new Error("Could not pull school database state.");
      const data = await res.json();
      setDb(data);

      // Default the target selections
      if (data.learners && data.learners.length > 0) {
        setSelectedLearnerId(data.learners[0].id);
      }
      setErrorMessage("");
    } catch (err: any) {
      setErrorMessage(err.message || "Something went wrong fetching state.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast("");
    }, 4500);
  };

  // 1. Add learner
  const handleAddLearner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLearner.firstName || !newLearner.surname || !newParent.fullName) {
      alert("Please provide the core name metrics for student and guardian.");
      return;
    }
    try {
      const res = await fetch("/api/learners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learner: newLearner, parent: newParent }),
      });
      if (!res.ok) throw new Error("Could not register student.");
      await fetchState();
      setShowAddLearnerModal(false);
      triggerToast(`Successfully registered ${newLearner.firstName} ${newLearner.surname} onto records!`);
      // Reset forms
      setNewLearner({
        firstName: "",
        surname: "",
        gender: "Female",
        dateOfBirth: "",
        birthCertificateNumber: "",
        classGrade: "Form 4",
        stream: "Science",
        residentialAddress: "",
        medicalInformation: "",
      });
      setNewParent({
        fullName: "",
        relationship: "Father",
        nationalId: "",
        phoneNumber: "",
        email: "",
        occupation: "",
        secondaryEmergencyContact: "",
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 2. Submit marks
  const handleSubmitMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const subject = db?.subjects.find(s => s.code === markForm.subjectCode);
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          ...markForm,
          subjectName: subject?.name || "Specified Subject",
          year: 2026 
        }),
      });
      if (!res.ok) throw new Error("Failure entering student scores.");
      await fetchState();
      triggerToast("Academic scores uploaded & mapped successfully.");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 3. Post homework assignment
  const handlePostAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentForm.title || !assignmentForm.dueDate) {
      alert("Missing due dates or assignment titles.");
      return;
    }
    try {
      const subject = db?.subjects.find(s => s.code === assignmentForm.subjectCode);
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          ...assignmentForm,
          subjectName: subject?.name || "Subject"
        }),
      });
      if (!res.ok) throw new Error("Could not post assignments.");
      await fetchState();
      setAssignmentForm({
        subjectCode: "MAT-4008",
        title: "",
        description: "",
        dueDate: "",
        maxPoints: 50,
      });
      triggerToast("Broadcasted assignment onto homework portal dashboard & parents alerted.");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 4. Submit homework response
  const handleSubmission = async (assignmentId: string) => {
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          learnerId: selectedLearnerId,
          fileName: uploadFileName,
          fileSize: "1.4 MB"
        }),
      });
      if (!res.ok) throw new Error("Homework upload connection failure.");
      await fetchState();
      triggerToast(`Submitted "${uploadFileName}" onto school portal database.`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 5. Grade submission
  const handleGradeSubmission = async (submissionId: string, score: number, feedback: string) => {
    try {
      const res = await fetch("/api/grade-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, grade: score, feedback }),
      });
      if (!res.ok) throw new Error("Assignment grading failed.");
      await fetchState();
      triggerToast("Submission scored & gradebook updated.");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 6. Record attendance values
  const handleRecordAttendance = async (learnerId: string, status: "Present" | "Absent" | "Late") => {
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerId,
          status,
          date: attendanceDate
        }),
      });
      if (!res.ok) throw new Error("Attendance register failed.");
      await fetchState();
      triggerToast(`Attendance recorded for today. ABSENCE levels immediately trigger SMS!`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 7. EcoCash Payment simulated system
  const handlePayFees = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentAmount <= 0) return;
    try {
      const res = await fetch("/api/pay-fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerId: selectedLearnerId,
          amount: paymentAmount,
          paymentMethod,
          referenceNumber: `${paymentMethod === "EcoCash" ? "EC" : "OM"}-${Math.floor(Math.random() * 89999 + 10000)}`
        }),
      });
      if (!res.ok) throw new Error("Failed processing transaction simulation.");
      await fetchState();
      setShowPaymentModal(false);
      triggerToast(`Payment Received! USD $${paymentAmount} cleared. Immediate Receipt issued.`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 8. Chat messages
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    try {
      const parent = db?.parents.find(p => p.id === currentLearner?.parentId) || db?.parents[0];
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentId: parent?.id || "PAR-2026-001",
          teacherName: "Dr. T. Mutasa",
          sender: currentRole === "Parent" ? "Parent" : "Teacher",
          message: typedMessage
        }),
      });
      if (!res.ok) throw new Error("Messaging server offline.");
      await fetchState();
      setTypedMessage("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 9. New Broadcast Announcement
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementForm.title || !announcementForm.content) {
      alert("Missing headers or core text contents for alerts.");
      return;
    }
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...announcementForm,
          sender: "Administration (BOD High Command)"
        }),
      });
      if (!res.ok) throw new Error("Announcement broadcast system failure.");
      await fetchState();
      setAnnouncementForm({
        title: "",
        content: "",
        urgency: "Normal",
        targetRoles: ["Parent", "Learner"]
      });
      triggerToast("Schoolboard Alert successfully broadcasted throughout app panels.");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 10. Gemini Study analysis trigger
  const runStudyAnalysis = async () => {
    if (!currentLearner) return;
    try {
      setAnalyzingAi(true);
      setAiReport("");
      const studentMarks = db?.marks.filter(m => m.learnerId === currentLearner.id) || [];
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: `${currentLearner.firstName} ${currentLearner.surname}`,
          classGrade: currentLearner.classGrade,
          currentMarks: studentMarks
        }),
      });
      if (!res.ok) throw new Error("Gemini analysis system integration error.");
      const data = await res.json();
      setAiReport(data.analysis);
      triggerToast("AI Performance Analysis completed successfully!");
    } catch (err: any) {
      setAiReport(`Academic Analysis failed: ${err.message}. Please verify local configurations.`);
    } finally {
      setAnalyzingAi(false);
    }
  };

  // Calculations
  const getAverageMarks = (learnerId: string) => {
    if (!db) return 0;
    const studentMarks = db.marks.filter(m => m.learnerId === learnerId);
    if (!studentMarks.length) return 0;
    const sum = studentMarks.reduce((total, next) => total + next.score, 0);
    return Math.round(sum / studentMarks.length);
  };

  const getOutstandingBalance = (learnerId: string) => {
    return db?.statements.find(s => s.learnerId === learnerId)?.outstandingBalance ?? 0;
  };

  const showEmergencyToast = (title: string, parentName: string, studentName: string) => {
    alert(`🚨 LIVE SMS PUSH: "Dear ${parentName}, please note that learner ${studentName} was reported absent today. Urgent school follow-up required."`);
  };

  return (
    <div id="school-root-app" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Toast popup alerts */}
      {successToast && (
        <div id="toast-success-badge" className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-5 py-4 rounded-xl shadow-2xl border border-slate-800 flex items-center gap-3 transition-all duration-300 max-w-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="flex flex-col">
            <span className="text-xs font-semibold tracking-tight">{successToast}</span>
            <span className="text-[10px] text-slate-400 tracking-wider font-mono">Real-time DB synced</span>
          </div>
        </div>
      )}

      {/* Persistent Emulator Control Bar */}
      <section id="system-dashboard-switches" className="bg-[#0F172A] text-white py-3 px-6 flex flex-wrap gap-4 items-center justify-between shadow-md shrink-0 border-b border-indigo-950">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></div>
          <span className="text-xs text-indigo-200 font-mono tracking-wider font-bold uppercase">Role-Switch Console</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {roles.map(role => (
            <button
              key={role}
              id={`switch-to-${role.toLowerCase()}`}
              onClick={() => {
                setCurrentRole(role);
                // Adjust contextual views based on roles
                if (role === "Learner" || role === "Parent") {
                  setActiveTab("dashboard");
                } else if (role === "Teacher") {
                  setActiveTab("register");
                } else {
                  setActiveTab("admin");
                }
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-tight uppercase transition-all ${
                currentRole === role 
                ? "bg-indigo-600 text-white shadow-md border border-indigo-400" 
                : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {role} {role === "Admin" && "🔑"} {role === "Teacher" && "👩‍🏫"} {role === "Parent" && "🏡"} {role === "Learner" && "🎒"}
            </button>
          ))}
        </div>
        
        {/* Rapid student toggle selector for testing context */}
        {db && (
          <div className="flex items-center gap-2 bg-slate-900/60 pl-3 pr-1 py-1 rounded-lg border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Active Student:</span>
            <select
              id="student-role-swapper"
              value={selectedLearnerId}
              onChange={(e) => setSelectedLearnerId(e.target.value)}
              className="bg-transparent text-indigo-300 font-semibold text-xs border-none py-1 focus:ring-0 cursor-pointer outline-none"
            >
              {db.learners.map(l => (
                <option key={l.id} value={l.id} className="bg-[#F8FAFC] text-[#0F172A]">
                  {l.firstName} {l.surname} ({l.classGrade})
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* Main Header */}
      <header id="main-hub-navigation" className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm">S</div>
          <div className="flex flex-col">
            <h1 className="font-bold text-base tracking-tight text-[#0F172A]">Smart School Hub</h1>
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">ZIMSEC & Learner Management</span>
          </div>
        </div>

        {/* User Identity Badging */}
        <div className="flex items-center gap-4">
          <div className="text-right flex flex-col">
            <span className="text-xs font-bold text-slate-800 leading-3">
              {currentRole === "Admin" && "Main Administrator"}
              {currentRole === "Teacher" && "Mrs. J. Gumbo (Teacher)"}
              {currentRole === "Parent" && `${db?.parents.find(p => p.id === currentLearner?.parentId)?.fullName || "Sarah Jenkins"} (Parent)`}
              {currentRole === "Learner" && `${currentLearner?.firstName} ${currentLearner?.surname} (${currentLearner?.classGrade})`}
            </span>
            <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">
              {currentRole} Level Account
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
            {currentRole === "Learner" && currentLearner?.passportPhoto ? (
              <img src={currentLearner.passportPhoto} className="w-full h-full object-cover" alt="Student Profile" />
            ) : (
              <span className="text-xs font-bold font-mono text-indigo-700">{currentRole.charAt(0)}</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout Workspace */}
      <div id="hub-flexible-columns" className="flex flex-1 overflow-hidden">
        
        {/* Sidebar Nav (Traditional Clean Minimalism) */}
        <aside id="side-navigation-dock" className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col gap-6 shrink-0 overflow-y-auto">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Core Hub Menu</p>
            <ul className="space-y-1">
              
              {/* Universal tabs based on role permissions */}
              {(currentRole === "Admin" || currentRole === "Teacher") && (
                <li>
                  <button 
                    id="link-admin-panel"
                    onClick={() => setActiveTab("admin")}
                    className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                      activeTab === "admin" 
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                      : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Users className="w-4 h-4 text-slate-400" /> Admin Console
                  </button>
                </li>
              )}

              <li>
                <button
                  id="link-dashboard-panel"
                  onClick={() => setActiveTab("dashboard")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                    activeTab === "dashboard" 
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                    : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-slate-400" /> Student Profile & Grades
                </button>
              </li>

              <li>
                <button
                  id="link-academics-panel"
                  onClick={() => setActiveTab("academics")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                     activeTab === "academics" 
                     ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                     : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Calendar className="w-4 h-4 text-slate-400" /> Subject Allocations & Timetable
                </button>
              </li>

              <li>
                <button
                  id="link-finances-panel"
                  onClick={() => setActiveTab("finances")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                    activeTab === "finances" 
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                    : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <DollarSign className="w-4 h-4 text-slate-400" /> School Payments & Fees
                </button>
              </li>

              <li>
                <button
                  id="link-activities-panel"
                  onClick={() => setActiveTab("activities")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                    activeTab === "activities" 
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                    : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Activity className="w-4 h-4 text-slate-400" /> Extramural Program
                </button>
              </li>

              <li>
                <button
                  id="link-assignments-panel"
                  onClick={() => setActiveTab("assignments")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                    activeTab === "assignments" 
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                    : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <FileText className="w-4 h-4 text-slate-400" /> Homework & Assignments
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Communication Hub</p>
            <ul className="space-y-1">
              <li>
                <button
                  id="link-messaging-panel"
                  onClick={() => setActiveTab("messages")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                    activeTab === "messages" 
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                    : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-slate-400" /> Messaging Live Chat
                </button>
              </li>
              <li>
                <button
                  id="link-announcements-panel"
                  onClick={() => setActiveTab("announcements")}
                  className={`nav-button-style w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-tight transition-colors ${
                    activeTab === "announcements" 
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                    : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Bell className="w-4 h-4 text-slate-400" /> Bulletins & Announcements
                </button>
              </li>
            </ul>
          </div>

          {/* Mini active status card */}
          <div className="mt-auto">
            <div id="sidebar-fees-summary-box" className="bg-[#0F172A] text-white p-4 rounded-xl border border-slate-800">
              <span className="text-[9px] opacity-75 font-mono tracking-wider text-indigo-300 uppercase block">Active Student Balance</span>
              <p className="text-xl font-bold font-mono mt-1 text-white">
                USD ${currentLearner ? getOutstandingBalance(currentLearner.id).toFixed(2) : "0.00"}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Term 1, 2026 Academic Cycle</p>
              {getOutstandingBalance(selectedLearnerId) > 0 && (currentRole === "Parent" || currentRole === "Admin") && (
                <button 
                  id="pay-fees-primary-btn"
                  onClick={() => setShowPaymentModal(true)} 
                  className="mt-3 w-full bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-bold py-2 rounded uppercase tracking-wider transition-all"
                >
                  Settle Fees Now
                </button>
              )}
            </div>
            
            <div className="mt-3 flex items-center gap-2 justify-center py-1 select-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] text-slate-500 font-mono">Zimbabwe ZIMSEC System Offline</span>
            </div>
          </div>
        </aside>

        {/* Content Body Pane */}
        <main id="main-content-display" className="flex-1 p-8 overflow-y-auto bg-[#F8FAFC]">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
              <p className="text-xs text-slate-500 font-medium">Synchronizing school registers on Cloud Run...</p>
            </div>
          ) : errorMessage ? (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-rose-800 flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              <p className="text-xs font-semibold">{errorMessage}</p>
            </div>
          ) : (
            <div className="space-y-6">

              {/* Page header title block with instant statistics alerts */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    {activeTab === "admin" && "Administrative Controls Office"}
                    {activeTab === "dashboard" && `Learner Portfolio Dashboard`}
                    {activeTab === "academics" && "Academic Scheduling & Subjects"}
                    {activeTab === "finances" && "Bursar Statement Office"}
                    {activeTab === "activities" && "Extramural Activities Program"}
                    {activeTab === "assignments" && "Homework Submission Portal"}
                    {activeTab === "messages" && `Consultation Chats (Dr. Mutasa & Parents)`}
                    {activeTab === "announcements" && "Bulletin Board"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Viewing records and curriculum schemas for Zimbabwe Academy Series. Current Selected Student: <span className="text-indigo-600 font-bold">{currentLearner?.firstName} {currentLearner?.surname} ({currentLearner?.id})</span>.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {/* Quick AI Study recommendations trigger button */}
                  {currentLearner && (
                    <button
                      id="gemini-smart-pathway-btn"
                      onClick={() => {
                        setActiveTab("dashboard");
                        runStudyAnalysis();
                      }}
                      className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-lg pl-3 pr-4 py-2 text-xs font-bold tracking-tight flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
                    >
                      <Sparkles className="w-4 h-4 animate-bounce" /> Smart Study Recommendations with Gemini
                    </button>
                  )}
                </div>
              </div>

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: ADMIN PANEL */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "admin" && (
                <div id="tab-admin" className="space-y-6">
                  
                  {/* High level stats banner */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Enrolled</p>
                      <p className="text-2xl font-bold tracking-tight text-slate-900">{db?.learners.length} Students</p>
                      <span className="text-[10px] text-emerald-600 font-semibold uppercase mt-1 inline-block">● Class streams full</span>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Fee Collection Rate</p>
                      <p className="text-2xl font-bold tracking-tight text-slate-900">
                        {db ? Math.round((db.statements.reduce((sum, s) => sum + s.totalPaid, 0) / db.statements.reduce((sum, s) => sum + s.totalInvoiced, 0)) * 100) : 0}% Collected
                      </p>
                      <span className="text-[10px] text-indigo-600 font-semibold uppercase mt-1 inline-block">Term 1 Fiscal cycle</span>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Course Allocation</p>
                      <p className="text-2xl font-bold tracking-tight text-[#0F172A]">{db?.subjects.length} Subjects</p>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase mt-1 inline-block font-mono">ZIMSEC Syllabus matched</span>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Average Performance</p>
                      <p className="text-2xl font-bold tracking-tight text-slate-900">A- Grade</p>
                      <span className="text-[10px] text-indigo-600 font-semibold uppercase mt-1 inline-block">Top 5% of Harare North</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Add student & parent form */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-1">
                      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                        <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">1. Fast Register Student</h3>
                        <span className="bg-indigo-100 text-indigo-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Cloud Save</span>
                      </div>
                      
                      <form onSubmit={handleAddLearner} className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">First Name</label>
                          <input 
                            id="add-student-firstname"
                            type="text" 
                            required
                            placeholder="e.g. Tendai"
                            value={newLearner.firstName}
                            onChange={(e) => setNewLearner({...newLearner, firstName: e.target.value})}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Surname</label>
                          <input 
                            id="add-student-surname"
                            type="text" 
                            required
                            placeholder="e.g. Mhuri"
                            value={newLearner.surname}
                            onChange={(e) => setNewLearner({...newLearner, surname: e.target.value})}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Gender</label>
                            <select 
                              value={newLearner.gender}
                              onChange={(e) => setNewLearner({...newLearner, gender: e.target.value})}
                              className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full font-semibold focus:outline-none"
                            >
                              <option>Male</option>
                              <option>Female</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Grade Level</label>
                            <select 
                              value={newLearner.classGrade}
                              onChange={(e) => setNewLearner({...newLearner, classGrade: e.target.value})}
                              className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full font-semibold focus:outline-none"
                            >
                              <option>Form 4</option>
                              <option>Grade 7</option>
                              <option>Form 3</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Residential Address</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. Mutare Road, Msasa"
                            value={newLearner.residentialAddress}
                            onChange={(e) => setNewLearner({...newLearner, residentialAddress: e.target.value})}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full focus:outline-none font-semibold text-slate-700"
                          />
                        </div>

                        <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest pt-2">Parent / Primary Guardian Details</p>
                        
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Parent Full Name</label>
                          <input 
                            id="add-parent-fullname"
                            type="text" 
                            required
                            placeholder="e.g. Blessing Mhuri"
                            value={newParent.fullName}
                            onChange={(e) => setNewParent({...newParent, fullName: e.target.value})}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full focus:outline-none font-semibold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Phone Number</label>
                            <input 
                              type="text" 
                              required
                              placeholder="+263 77..."
                              value={newParent.phoneNumber}
                              onChange={(e) => setNewParent({...newParent, phoneNumber: e.target.value})}
                              className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full focus:outline-none font-semibold font-mono"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Relationship</label>
                            <select 
                              value={newParent.relationship}
                              onChange={(e) => setNewParent({...newParent, relationship: e.target.value})}
                              className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full font-semibold focus:outline-none"
                            >
                              <option>Father</option>
                              <option>Mother</option>
                              <option>Uncle</option>
                              <option>Guardian</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">National ID Number</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 63-10928-X-42"
                            value={newParent.nationalId}
                            onChange={(e) => setNewParent({...newParent, nationalId: e.target.value})}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs w-full focus:outline-none font-semibold font-mono"
                          />
                        </div>

                        <button 
                          id="submit-new-student-btn"
                          type="submit" 
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm"
                        >
                          Enrol Student & Link Parent
                        </button>
                      </form>
                    </div>

                    {/* Student Records Ledger with Search */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-2 flex flex-col">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-2 border-b border-slate-100">
                        <div>
                          <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">2. Enrolled Students Registry</h3>
                          <p className="text-[11px] text-slate-400">Total Enrolled Registry Ledger</p>
                        </div>
                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input 
                            id="search-registry-input"
                            type="text" 
                            placeholder="Search Name or Registry ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-slate-100 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-indigo-500 w-56 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="space-y-3 overflow-y-auto max-h-[500px] flex-1">
                        {filteredLearners.map(learner => {
                          const parent = db?.parents.find(p => p.id === learner.parentId);
                          const balance = getOutstandingBalance(learner.id);
                          const average = getAverageMarks(learner.id);

                          return (
                            <div 
                              key={learner.id} 
                              className={`p-4 rounded-xl border transition-all ${
                                selectedLearnerId === learner.id 
                                ? "bg-indigo-50/50 border-indigo-200 shadow-sm" 
                                : "bg-white border-slate-100 hover:border-slate-200"
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={learner.passportPhoto} 
                                    className="w-10 h-10 rounded-full object-cover border border-slate-200" 
                                    alt="Student profile"
                                    onError={(e) => {
                                      // Fallback on error
                                      (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${learner.firstName}/200`;
                                    }}
                                  />
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                                      {learner.firstName} {learner.surname}
                                      <span className="text-[9px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded uppercase">
                                        {learner.classGrade} ({learner.stream})
                                      </span>
                                    </h4>
                                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">ID: {learner.id}</p>
                                    <p className="text-[10px] text-slate-500">Contact: {learner.emergencyContactPhone} ({learner.emergencyContactName})</p>
                                  </div>
                                </div>

                                <div className="text-left sm:text-right flex flex-col gap-1 shrink-0 w-full sm:w-auto border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                                  <div className="flex justify-between sm:justify-end gap-6 items-baseline">
                                    <div className="flex flex-col">
                                      <span className="text-[9px] uppercase font-bold text-slate-400 font-mono">AVG Exam Grade</span>
                                      <span className="text-xs font-bold font-mono text-indigo-600">{average > 0 ? `${average}%` : "No scores"}</span>
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-[9px] uppercase font-bold text-slate-400 font-mono">Fees Balance</span>
                                      <span className={`text-xs font-bold font-mono ${balance > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                                        USD ${balance.toFixed(2)}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex justify-end gap-2 mt-2">
                                    <button 
                                      id={`view-student-${learner.id}`}
                                      onClick={() => {
                                        setSelectedLearnerId(learner.id);
                                        setActiveTab("dashboard");
                                      }}
                                      className="text-[10px] font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                                    >
                                      View Report <ChevronRight className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Post general announcements form */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 mt-6">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-tight mb-3">Broadcast Announcement Alert</h4>
                        <form onSubmit={handleCreateAnnouncement} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <input 
                            type="text"
                            required
                            placeholder="Announcement Heading Title..."
                            value={announcementForm.title}
                            onChange={(e) => setAnnouncementForm({...announcementForm, title: e.target.value})}
                            className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-semibold text-slate-800 md:col-span-2 outline-none"
                          />
                          <select 
                            value={announcementForm.urgency}
                            onChange={(e) => setAnnouncementForm({...announcementForm, urgency: e.target.value as any})}
                            className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-semibold outline-none"
                          >
                            <option value="Low">Low Priority</option>
                            <option value="Normal">Normal Priority</option>
                            <option value="High">High Urgency 🚨</option>
                          </select>
                          <textarea 
                            required
                            rows={2}
                            placeholder="Provide full bulletin contents and instructions for families..."
                            value={announcementForm.content}
                            onChange={(e) => setAnnouncementForm({...announcementForm, content: e.target.value})}
                            className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-semibold text-slate-800 md:col-span-3 outline-none"
                          />
                          <div className="md:col-span-3 flex justify-end">
                            <button 
                              type="submit" 
                              className="bg-[#0F172A] hover:bg-[#1E293B] text-white px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all"
                            >
                              Post Bulletin Notification
                            </button>
                          </div>
                        </form>
                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: DASHBOARD - LEARNER PORTFOLIO PROFILE & REPORT CARD */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "dashboard" && currentLearner && (
                <div id="tab-dashboard" className="space-y-6">

                  {/* AI Assistant study guide advice placeholder box */}
                  {analyzingAi && (
                    <div id="ai-loading-panel" className="bg-gradient-to-r from-violet-50 to-indigo-50 p-6 rounded-2xl border border-indigo-100 shadow-sm animate-pulse flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 text-indigo-500 animate-spin" />
                        <div>
                          <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-tight">AI Academic Consultant working with Gemini 3.5...</h4>
                          <p className="text-[11px] text-indigo-700">Analyzing grades, tracking student trends, and preparing ZIMSEC focus recommendations.</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-indigo-700 italic">Thinking Level: High</span>
                    </div>
                  )}

                  {!analyzingAi && aiReport && (
                    <div id="ai-result-panel" className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-800 shadow-lg relative">
                      <button 
                        onClick={() => setAiReport("")}
                        className="absolute right-4 top-4 text-slate-400 hover:text-white"
                        title="Dismiss report"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-indigo-400 animate-bounce" />
                        <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest leading-none">Smart School AI Academic Advisory Plan</h4>
                      </div>
                      <div className="prose prose-invert prose-sm max-w-none text-slate-300 space-y-3 font-mono text-[11px] leading-relaxed">
                        {aiReport.split("\n").map((sentence, idx) => (
                          <p key={idx}>{sentence}</p>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between">
                        <span>Model: gemini-3.5-flash</span>
                        <span>Grounding: ZIMSEC Syllabus Synergized</span>
                      </div>
                    </div>
                  )}

                  {/* High level visual learner details panel with custom download/print report cards */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                      
                      {/* Personal bio details */}
                      <div className="flex items-start gap-4">
                        <img 
                          src={currentLearner.passportPhoto} 
                          className="w-16 h-16 rounded-xl object-cover border-2 border-slate-200 shadow-sm bg-slate-100" 
                          alt="Student Profile Avatar"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${currentLearner.firstName}/200`;
                          }}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-slate-900">{currentLearner.firstName} {currentLearner.surname}</h3>
                            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold py-0.5 px-2 rounded-full border border-indigo-100">
                              {currentLearner.classGrade} ({currentLearner.stream})
                            </span>
                          </div>
                          
                          <p className="text-xs text-slate-500 mt-1">Student Registry ID: <strong className="font-mono text-[#0F172A]">{currentLearner.id}</strong></p>
                          <p className="text-xs text-slate-500 leading-tight">Birth Cert #: <span className="font-mono">{currentLearner.birthCertificateNumber}</span> | DOB: {currentLearner.dateOfBirth}</p>
                          <p className="text-xs text-slate-500">Residential Address: <span className="text-slate-800 font-semibold">{currentLearner.residentialAddress}</span></p>
                        </div>
                      </div>

                      {/* Parent details link metrics */}
                      {db?.parents.find(p => p.id === currentLearner.parentId) && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600 max-w-sm">
                          <p className="text-[10px] font-bold uppercase text-slate-400 font-mono mb-1">Assigned Parent / Guardian</p>
                          <p className="font-bold text-slate-800">{db.parents.find(p => p.id === currentLearner.parentId)?.fullName}</p>
                          <p>Relationship: {db.parents.find(p => p.id === currentLearner.parentId)?.relationship} ({db.parents.find(p => p.id === currentLearner.parentId)?.occupation})</p>
                          <p>ID Card: <span className="font-mono">{db.parents.find(p => p.id === currentLearner.parentId)?.nationalId}</span></p>
                          <p className="font-mono mt-1 text-indigo-700 font-semibold">{db.parents.find(p => p.id === currentLearner.parentId)?.phoneNumber}</p>
                        </div>
                      )}

                    </div>

                    {/* Medical & Emergency contact row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-xs">
                      <div>
                        <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest mb-1">Medical Information</h4>
                        <p className="text-rose-700 bg-rose-50/50 border border-rose-100/50 py-2 px-3 rounded-lg font-medium leading-normal">
                          {currentLearner.medicalInformation}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest mb-1">Secondary Emergency Link</h4>
                        <p className="bg-slate-50 border border-slate-100 py-2 px-3 rounded-lg font-mono text-slate-800">
                          {db?.parents.find(p => p.id === currentLearner.parentId)?.secondaryEmergencyContact || "No secondary contact stored"}
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Performance chart visualization and academic progress */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* Left block: Term Grades Report Card & performance logs */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-8 space-y-5">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">Term 1 Performance Report Card</h3>
                          <p className="text-[11px] text-slate-400">Continuous Assessment (CW) vs Final Exams</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            id="download-pdf-report-btn"
                            onClick={() => alert(`🖨️ Simulating PDF download for ${currentLearner.firstName} ${currentLearner.surname}... Term Average: ${getAverageMarks(currentLearner.id)}% - Zimbabwe ZIMSEC syllabus compliant.`)}
                            className="text-xs bg-slate-900 text-white rounded px-3 py-1.5 font-bold hover:bg-slate-800 flex items-center gap-1 shadow-sm uppercase tracking-wider text-[10px]"
                          >
                            <Download className="w-3.5 h-3.5" /> Export PDF Statement
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left text-slate-600">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                              <th className="p-3">Subject Name</th>
                              <th className="p-3">Type</th>
                              <th className="p-3">Score Marks</th>
                              <th className="p-3">Curriculum Grade</th>
                              <th className="p-3">ZIMSEC Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {db?.marks.filter(m => m.learnerId === currentLearner.id).map(mark => {
                              // Grade criteria
                              let gradeLetter = "C";
                              let gradeColor = "text-amber-600";
                              if (mark.score >= 80) { gradeLetter = "A"; gradeColor = "text-emerald-600 font-bold"; }
                              else if (mark.score >= 65) { gradeLetter = "B"; gradeColor = "text-indigo-600"; }
                              else if (mark.score < 50) { gradeLetter = "U"; gradeColor = "text-rose-600 font-bold bg-rose-50 px-1 rounded"; }

                              return (
                                <tr key={mark.id} className="hover:bg-slate-50/50">
                                  <td className="p-3 font-semibold text-slate-900">{mark.subjectName} <span className="text-[10px] text-slate-400 font-mono">({mark.subjectCode})</span></td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${mark.type === "Exam" ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-600"}`}>
                                      {mark.type === "Exam" ? "Comprehensive Exam" : "Class Homework Mark"}
                                    </span>
                                  </td>
                                  <td className="p-3 font-mono font-bold text-slate-900 text-sm">{mark.score}%</td>
                                  <td className={`p-3 font-mono text-sm uppercase ${gradeColor}`}>{gradeLetter}</td>
                                  <td className="p-3 text-slate-400 text-[11px] font-normal italic">Certified core competency</td>
                                </tr>
                              );
                            })}
                            {!db?.marks.filter(m => m.learnerId === currentLearner.id).length && (
                              <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-400 font-normal">
                                  No academic grades reported for this candidate yet.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Performance curve visual representation in clean minimalism style */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100/60 flex flex-col pt-3">
                        <h4 className="text-[11px] font-bold uppercase text-slate-400 mb-4 tracking-wider font-mono">Continuous Performance Graph Metrics</h4>
                        <div className="h-44 flex items-end justify-between gap-4 px-4 pb-2 border-b border-indigo-100/40">
                          {db?.marks.filter(m => m.learnerId === currentLearner.id).map((mark, idx) => (
                            <div key={idx} className="w-full flex flex-col items-center gap-2">
                              {/* Floating percentage badge */}
                              <span className="text-[9px] font-mono text-indigo-700 font-bold bg-white px-1 border border-indigo-50 shadow-sm rounded">
                                {mark.score}%
                              </span>
                              {/* Simple Bar */}
                              <div 
                                className="w-full bg-indigo-500 rounded-t-lg transition-all duration-500 hover:bg-indigo-600 cursor-pointer" 
                                style={{ height: `${mark.score}%` }}
                                title={`${mark.subjectName}: ${mark.score}%`}
                              ></div>
                              <span className="text-[9px] font-medium text-slate-400 break-words text-center line-clamp-1 truncate w-16" title={mark.subjectName}>
                                {mark.subjectName}
                              </span>
                            </div>
                          ))}
                          {!db?.marks.filter(m => m.learnerId === currentLearner.id).length && (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              No metrics generated.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Headmaster comments simulation output box */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-indigo-50/20 p-4 border border-indigo-100/40 rounded-xl text-xs text-slate-700">
                        <div>
                          <h4 className="font-bold text-slate-800 block">Class Teacher Remarks:</h4>
                          <p className="italic text-slate-600 mt-1">"Shows beautiful dedication across mathematics. Commendable synergy with assignments, Shona prose literature needs weekly reading revisions."</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 block">Headmaster Directive:</h4>
                          <p className="italic text-slate-600 mt-1">"Excellent character and balanced extramural performance. Well positioned to acquire honors marks in the October ZIMSEC exams."</p>
                        </div>
                      </div>

                    </div>

                    {/* Right block: Teacher scoring input, or attendance snapshot */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-4 space-y-6">
                      
                      {/* Teacher Marks upload portal context */}
                      {(currentRole === "Admin" || currentRole === "Teacher") && (
                        <div className="bg-slate-50 p-5 rounded-xl border border-indigo-100/60 space-y-4">
                          <h3 className="text-xs font-bold uppercase text-indigo-950 tracking-wider">🔒 Teacher Evaluation Desk</h3>
                          <form onSubmit={handleSubmitMarks} className="space-y-3">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Upload Score For:</label>
                              <select 
                                value={markForm.learnerId}
                                onChange={(e) => setMarkForm({...markForm, learnerId: e.target.value})}
                                className="p-2 text-xs bg-white border border-slate-200 rounded-lg w-full font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              >
                                {db?.learners.map(l => (
                                  <option key={l.id} value={l.id}>{l.firstName} {l.surname} ({l.classGrade})</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Subject Matter:</label>
                              <select 
                                value={markForm.subjectCode}
                                onChange={(e) => setMarkForm({...markForm, subjectCode: e.target.value})}
                                className="p-2 text-xs bg-white border border-slate-200 rounded-lg w-full font-semibold focus:outline-none"
                              >
                                {db?.subjects.map(s => (
                                  <option key={s.code} value={s.code}>{s.name}</option>
                                ))}
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Type:</label>
                                <select 
                                  value={markForm.type}
                                  onChange={(e) => setMarkForm({...markForm, type: e.target.value as any})}
                                  className="p-2 text-xs bg-white border border-slate-200 rounded-lg w-full font-semibold focus:outline-none"
                                >
                                  <option value="CW">Class HW</option>
                                  <option value="Exam">Final Exam</option>
                                </select>
                              </div>
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Mark Score /100:</label>
                                <input 
                                  id="teacher-score-input"
                                  type="number" 
                                  required
                                  min={0}
                                  max={100}
                                  value={markForm.score}
                                  onChange={(e) => setMarkForm({...markForm, score: Number(e.target.value)})}
                                  className="p-2 text-xs bg-white border border-slate-200 rounded-lg w-full font-mono font-bold focus:outline-none"
                                />
                              </div>
                            </div>

                            <button
                              id="submit-marks-action-btn"
                              type="submit"
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-3 rounded-lg text-xs uppercase tracking-wider transition-all shadow-sm"
                            >
                              Update Ledger Record
                            </button>
                          </form>
                        </div>
                      )}

                      {/* Daily Roll Call / Attendance check block for Parents and Learners to look over */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-tight">Daily Roll-Call History</h4>
                          <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 font-bold px-2 py-0.5 rounded">Term Sync Cleared</span>
                        </div>
                        
                        <div className="divide-y divide-slate-100 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 max-h-56 overflow-y-auto">
                          {db?.attendance.filter(a => a.learnerId === currentLearner.id).map(record => (
                            <div key={record.id} className="flex items-center justify-between text-xs py-1.5 font-medium">
                              <span className="font-semibold text-slate-800">{record.date}</span>
                              <div className="flex items-center gap-2">
                                {record.status === "Present" && <span className="text-emerald-700 bg-emerald-50/50 border border-emerald-100 px-2 py-0.5 rounded text-[10px] font-bold">Present</span>}
                                {record.status === "Absent" && (
                                  <div className="text-right">
                                    <span className="text-rose-700 bg-rose-50/50 border border-rose-100 px-2 py-0.5 rounded text-[10px] font-bold">Absent</span>
                                    {record.reasonForAbsence && <p className="text-[9px] text-slate-400 leading-none mt-0.5 font-normal">{record.reasonForAbsence}</p>}
                                  </div>
                                )}
                                {record.status === "Late" && <span className="text-amber-700 bg-amber-50/50 border border-amber-100 px-2 py-0.5 rounded text-[10px] font-bold">Late Arrival</span>}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Interactive Attendance Check panel for teachers */}
                        {(currentRole === "Admin" || currentRole === "Teacher") && (
                          <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl space-y-3 pt-3">
                            <h4 className="text-[10px] font-bold text-indigo-950 uppercase tracking-wider">👩‍🏫 Quick Roll Call Desk ({attendanceDate})</h4>
                            <div className="grid grid-cols-3 gap-1">
                              <button 
                                onClick={() => handleRecordAttendance(currentLearner.id, "Present")}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded py-2 text-[10px] font-bold uppercase transition-all"
                              >
                                Present
                              </button>
                              <button 
                                onClick={() => {
                                  handleRecordAttendance(currentLearner.id, "Absent");
                                  showEmergencyToast("ABSENTEEISM ALERT", db?.parents.find(p => p.id === currentLearner.parentId)?.fullName || "Parent", currentLearner.firstName);
                                }}
                                className="bg-rose-600 hover:bg-rose-700 text-white rounded py-2 text-[10px] font-bold uppercase transition-all"
                              >
                                Absent
                              </button>
                              <button 
                                onClick={() => handleRecordAttendance(currentLearner.id, "Late")}
                                className="bg-amber-500 hover:bg-amber-600 text-white rounded py-2 text-[10px] font-bold uppercase transition-all"
                              >
                                Late
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Attendance analytical metrics */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[11px] text-slate-500 font-medium">
                          <p>Present Days: {db?.attendance.filter(a => a.learnerId === currentLearner.id && a.status === "Present").length} / Late Arrivals: {db?.attendance.filter(a => a.learnerId === currentLearner.id && a.status === "Late").length}</p>
                          <p className="mt-1">Presence compliance exceeds 95% threshold.</p>
                        </div>

                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: ACADEMICS (SUBJECT FILE ALLOCATIONS & TIMETABLE DISPLAY) */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "academics" && (
                <div id="tab-academics" className="space-y-6">
                  
                  {/* Subject register list & faculty leads */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                    <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800 mb-4 pb-2 border-b border-slate-100">Grade level subjects Allocation per Learner</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {db?.subjects.map(subject => (
                        <div key={subject.id} className="bg-slate-50 p-4 rounded-xl border border-slate-150/60 hover:shadow-sm transition-all">
                          <p className="text-[10px] font-mono font-bold text-indigo-700 uppercase bg-indigo-50 border border-indigo-100/40 px-2 py-0.5 rounded inline-block">
                            Code: {subject.code}
                          </p>
                          <h4 className="font-bold text-slate-900 mt-2 mb-1">{subject.name}</h4>
                          <p className="text-xs text-slate-500 leading-none">Course Leader: <strong className="text-slate-700 font-semibold">{subject.teacherName}</strong></p>
                          <p className="text-[10px] text-slate-400 mt-2">Class materials: ZIMSEC Standard syllabus paper bundle</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Core Timetable schedule periods display */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-2 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">Weekly Subject Period Timetable Grid</h3>
                        <p className="text-[11px] text-slate-400">Class timing blocks & Room allocations</p>
                      </div>
                      <span className="text-[10px] bg-indigo-100/50 text-indigo-800 font-bold px-2 py-1 rounded">Normal Term-Time Cycle</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(day => {
                        const dayPeriods = db?.timetable.filter(p => p.day === day) || [];
                        return (
                          <div key={day} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col gap-3">
                            <h4 className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider">{day}</h4>
                            <div className="space-y-3 overflow-y-auto max-h-72">
                              {dayPeriods.map((period, idx) => (
                                <div key={idx} className="bg-white p-3 rounded-lg border border-slate-150 shadow-sm flex flex-col gap-1.5 focus:border-indigo-400 hover:border-indigo-300 transition-all">
                                  <div className="flex justify-between items-center text-[9px] font-bold text-indigo-600">
                                    <span className="flex items-center gap-1 font-mono">{period.time}</span>
                                    <span className="bg-slate-100 px-1 py-0.5 rounded text-slate-500">{period.room}</span>
                                  </div>
                                  <p className="text-xs font-bold text-slate-900">{period.subject}</p>
                                </div>
                              ))}
                              {!dayPeriods.length && (
                                <p className="text-[10px] text-slate-400 italic">No scheduled teaching blocks today.</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: FINANCES (SCHOOL FEES STATEMENTS & ECO-CASH ONLINE PAYMENT) */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "finances" && currentLearner && (
                <div id="tab-finances" className="space-y-6">
                  
                  {/* Financial outstanding summary deck */}
                  {db?.statements.find(s => s.learnerId === currentLearner.id) && (() => {
                    const statement = db.statements.find(s => s.learnerId === currentLearner.id)!;
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Fee Balance Outstanding</span>
                            <span className="text-3xl font-light tracking-tight text-rose-600 font-mono">
                              USD ${statement.outstandingBalance.toFixed(2)}
                            </span>
                          </div>
                          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>Target Deadline: June 15th</span>
                            <span className="text-rose-500 font-bold italic">Overdue reminder alert</span>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Total Term Invoiced</span>
                            <span className="text-3xl font-light tracking-tight text-[#0F172A] font-mono">
                              USD ${statement.totalInvoiced.toFixed(2)}
                            </span>
                          </div>
                          <div className="mt-4 pt-4 border-t border-slate-100 text-[10px] text-slate-500">
                            <span>Tuition Fee + Laboratory Levy + Sports Fund</span>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">Total Paid & Cleared</span>
                            <span className="text-3xl font-light tracking-tight text-emerald-600 font-mono">
                              USD ${statement.totalPaid.toFixed(2)}
                            </span>
                          </div>
                          <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-bold text-emerald-600">
                            <span>Receipts issued on all cleared payments</span>
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* Left: Term Invoice listing */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-8 space-y-4">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">1. Complete Invoice Statement History</h3>
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">USD Standard Bill</span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left text-slate-600">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wider">
                              <th className="p-3">Reference/ID</th>
                              <th className="p-3">Billing date</th>
                              <th className="p-3">Description</th>
                              <th className="p-3">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {db?.statements.find(s => s.learnerId === currentLearner.id)?.invoices.map(invoice => (
                              <tr key={invoice.id} className="hover:bg-slate-50/50">
                                <td className="p-3 font-semibold text-slate-900 font-mono">{invoice.id}</td>
                                <td className="p-3">{invoice.date}</td>
                                <td className="p-3 text-slate-800">{invoice.description}</td>
                                <td className="p-3 font-mono font-bold text-slate-900 text-sm">USD ${invoice.amount.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Payment history log */}
                      <div className="pt-6 border-t border-slate-100">
                        <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800 mb-4">2. Transaction Receipts Log</h3>
                        <div className="space-y-3">
                          {db?.statements.find(s => s.learnerId === currentLearner.id)?.payments.map(payment => (
                            <div key={payment.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                                  ✓
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900">Paid USD ${payment.amount.toFixed(2)}</h4>
                                  <p className="text-[10px] text-slate-400 leading-none mt-0.5">Method: {payment.paymentMethod} | Reference code: <span className="font-mono">{payment.referenceNumber}</span></p>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                                  {payment.status}
                                </span>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{payment.date}</p>
                              </div>
                            </div>
                          ))}
                          {!db?.statements.find(s => s.learnerId === currentLearner.id)?.payments.length && (
                            <p className="text-xs text-slate-400 italic text-center py-6">No payment records reported for this term.</p>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Right: Instant payment portal simulating EcoCash / OneMoney merchant prompts */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-4 space-y-6">
                      
                      <div className="bg-indigo-950 text-white p-5 rounded-xl border border-indigo-900">
                        <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">📲 Instant Mobile Payments Sandbox</h4>
                        <p className="text-[11px] text-indigo-100 leading-normal mb-4">
                          Initiate a payment simulation for outstanding fees. Enter your phone details to receive a merchant push prompt in Zimbabwe.
                        </p>

                        <form onSubmit={handlePayFees} className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold uppercase tracking-wider text-indigo-200">Payment Gateway Method</label>
                            <select 
                              value={paymentMethod}
                              onChange={(e) => setPaymentMethod(e.target.value as any)}
                              className="bg-indigo-900 text-white border border-indigo-800 rounded p-2 text-xs w-full focus:outline-none"
                            >
                              <option value="EcoCash">EcoCash (Econet Wireless Zimbabwe)</option>
                              <option value="OneMoney">OneMoney (NetOne Mobile)</option>
                              <option value="Bank Transfer">Harare Central Bank Transfer</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-bold uppercase tracking-wider text-indigo-200">Registered Phone Line</label>
                            <input 
                              type="text" 
                              required
                              value={paymentPhone}
                              onChange={(e) => setPaymentPhone(e.target.value)}
                              className="bg-indigo-900 border border-indigo-800 text-white rounded p-2 text-xs font-mono w-full"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-bold uppercase tracking-wider text-indigo-200">Amount to Settle (USD $)</label>
                            <input 
                              id="payment-usd-input"
                              type="number"
                              required
                              min={1}
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(Number(e.target.value))}
                              className="bg-indigo-900 border border-indigo-800 text-white rounded p-2 text-xs font-bold font-mono w-full"
                            />
                          </div>

                          <button 
                            id="simulate-payment-action-btn"
                            type="submit" 
                            className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-indigo-950 font-black uppercase text-xs tracking-wider py-2.5 rounded shadow-lg transition-all"
                          >
                            Simulate USSD Prompt
                          </button>
                        </form>
                      </div>

                      {/* Reminder System Push Simulation Alerts */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase text-slate-700 tracking-tight">Periodic Outstanding Fee Notifications</h4>
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-xs">
                          <p className="font-medium text-amber-700 uppercase tracking-wider font-mono text-[9px]">🔊 Reminder SMS Queue</p>
                          <p className="text-slate-600 mt-1">"Dear Parent/Guardian, please note you have an outstanding balance of USD ${currentLearner ? getOutstandingBalance(currentLearner.id).toFixed(2) : "0.00"} for {currentLearner.firstName}."</p>
                          <button 
                            id="simulate-sms-alert-btn"
                            onClick={() => alert(`📩 Real-time Notification Alert: Automated Fees Balance reminder broadcast has been simulated via integrated SMS API.`)}
                            className="text-[10px] text-indigo-600 font-bold hover:underline mt-2 flex items-center gap-1 uppercase"
                          >
                            Fire Simulated SMS Outburst
                          </button>
                        </div>
                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: EXTRAMURAL PROGRAM & ACTIVITIES */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "activities" && currentLearner && (
                <div id="tab-activities" className="space-y-6">
                  
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                      <div>
                        <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">Zimbabwe Schools Sports & Cultural Activities Board</h3>
                        <p className="text-[11px] text-slate-400">Extramural rosters, tournaments schedules, & coaches allocations</p>
                      </div>
                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-1 rounded">Active Memberships</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {db?.extramural.filter(ex => ex.learnerId === currentLearner.id).map(activity => (
                        <div key={activity.id} className="bg-slate-50 p-5 rounded-xl border border-slate-100 hover:shadow-sm transition-all space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-slate-950 text-base">{activity.activityName}</h4>
                              <p className="text-xs text-slate-500 mt-1">Instructor/Coach: <strong className="text-slate-800">{activity.coachInstructor}</strong></p>
                            </div>
                            <span className="text-[9px] uppercase tracking-wide font-mono font-bold bg-[#0F172A] text-white px-2 py-0.5 rounded">
                              {activity.status}
                            </span>
                          </div>

                          <div className="bg-white p-3 border border-slate-150 rounded-lg text-xs leading-normal">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block font-mono">Tournament achievements</span>
                            <span className="text-slate-900 font-medium">{activity.achievements}</span>
                          </div>

                          <div className="flex items-center gap-2 text-[10px] text-indigo-700 font-mono">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Schedule: {activity.schedule}</span>
                          </div>
                        </div>
                      ))}
                      {!db?.extramural.filter(ex => ex.learnerId === currentLearner.id).length && (
                        <p className="text-xs text-slate-400 italic">No extracurricular activity registered for this student yet.</p>
                      )}
                    </div>

                    {/* Teacher or Coach Registration Desk */}
                    {(currentRole === "Admin" || currentRole === "Teacher") && (
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-150/60 mt-6 pt-3">
                        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">🏋️ Add New Extramural Activity for {currentLearner.firstName}</h3>
                        <form 
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const form = e.target as HTMLFormElement;
                            const activityName = (form.elements.namedItem("activityName") as HTMLInputElement).value;
                            const coachInstructor = (form.elements.namedItem("coachInstructor") as HTMLInputElement).value;
                            const achievements = (form.elements.namedItem("achievements") as HTMLInputElement).value;
                            const schedule = (form.elements.namedItem("schedule") as HTMLInputElement).value;
                            try {
                              const res = await fetch("/api/extracurricular", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ learnerId: currentLearner.id, activityName, coachInstructor, achievements, schedule }),
                              });
                              if (!res.ok) throw new Error("Could not register extramural.");
                              await fetchState();
                              form.reset();
                              triggerToast("Extramural membership active!");
                            } catch (err: any) { alert(err.message); }
                          }}
                          className="grid grid-cols-1 md:grid-cols-4 gap-4"
                        >
                          <input 
                            name="activityName" 
                            required 
                            placeholder="e.g. Chess / Athletics..." 
                            className="bg-white border border-slate-200 rounded p-2 text-xs" 
                          />
                          <input 
                            name="coachInstructor" 
                            required 
                            placeholder="e.g. Mrs. J. Ncube" 
                            className="bg-white border border-slate-200 rounded p-2 text-xs" 
                          />
                          <input 
                            name="schedule" 
                            required 
                            placeholder="e.g. Wednesday 14:00" 
                            className="bg-white border border-slate-200 rounded p-2 text-xs" 
                          />
                          <input 
                            name="achievements" 
                            placeholder="Honors / Medals details" 
                            className="bg-white border border-slate-200 rounded p-2 text-xs" 
                          />
                          <div className="md:col-span-4 flex justify-end">
                            <button 
                              type="submit" 
                              className="bg-indigo-600 text-white rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                            >
                              Register Activity
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                  </div>

                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: HOMEWORK & ASSIGNMENTS PORTAL */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "assignments" && currentLearner && (
                <div id="tab-assignments" className="space-y-6">
                  
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* Left: Outstanding homework and submissions tracker */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-8 space-y-4">
                      <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800 pb-2 border-b border-slate-100">
                        Pending Homework Assignments & Class Tests
                      </h3>

                      <div className="space-y-4 font-medium">
                        {db?.assignments.map(assignment => {
                          const submission = db.submissions.find(
                            s => s.assignmentId === assignment.id && s.learnerId === currentLearner.id
                          );

                          return (
                            <div key={assignment.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row justify-between gap-4">
                              <div className="space-y-1.5 w-full">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                                    {assignment.subjectName} ({assignment.subjectCode})
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1 font-mono">
                                    <Calendar className="w-3 h-3" /> Due: {assignment.dueDate}
                                  </span>
                                </div>
                                <h4 className="font-bold text-slate-950 text-base">{assignment.title}</h4>
                                <p className="text-xs text-slate-600 leading-normal">{assignment.description}</p>
                                
                                {submission && (
                                  <div className="bg-white p-3 border border-slate-150 rounded-lg mt-3 text-xs">
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-slate-400 font-bold uppercase text-[9px]">File Attached</span>
                                      <span className={`px-1.5 py-0.5 text-[10px] rounded font-bold uppercase ${submission.status === "Graded" ? "bg-emerald-100 text-emerald-800" : "bg-indigo-100 text-indigo-800"}`}>
                                        {submission.status}
                                      </span>
                                    </div>
                                    <p className="font-semibold text-slate-800">{submission.fileName} ({submission.fileSize || "1.4 MB"})</p>
                                    
                                    {submission.status === "Graded" && (
                                      <div className="bg-slate-50/50 p-2 rounded border border-slate-100 mt-2">
                                        <p className="font-bold text-slate-900 font-mono">Score Allocation: {submission.grade} / {assignment.maxPoints} pts</p>
                                        <p className="text-slate-500 italic font-normal mt-0.5">Teacher feedback: "{submission.teacherFeedback}"</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="shrink-0 flex flex-col justify-between items-end gap-3 min-w-[140px] border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                                <span className="text-[11px] font-bold text-slate-500 font-mono">Max Points: {assignment.maxPoints} pts</span>
                                
                                {currentRole === "Learner" && !submission && (
                                  <div className="space-y-1 w-full text-right">
                                    <input 
                                      type="text" 
                                      placeholder="File Name (e.g. answer.docx)" 
                                      value={uploadFileName}
                                      onChange={(e) => setUploadFileName(e.target.value)}
                                      className="p-1 px-2 border rounded text-[10px] w-full bg-white outline-none focus:ring-1 focus:ring-indigo-500 mb-1"
                                    />
                                    <button 
                                      id={`submit-hw-${assignment.id}`}
                                      onClick={() => handleSubmission(assignment.id)}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded py-1 px-3 text-[10px] font-bold uppercase tracking-wider w-full shadow-sm"
                                    >
                                      Submit Homework
                                    </button>
                                  </div>
                                )}

                                {/* Simulating Instructor grading workspace */}
                                {currentRole === "Teacher" && submission && submission.status !== "Graded" && (
                                  <div className="space-y-1.5 w-full text-right bg-indigo-50/50 p-2.5 rounded border border-indigo-100/40">
                                    <p className="text-[9px] font-bold text-slate-500 uppercase">Input Mark Award</p>
                                    <input 
                                      type="number" 
                                      id={`grade-marks-${submission.id}`}
                                      placeholder="Score"
                                      className="p-1 border border-slate-200 rounded text-xs w-full bg-white text-center font-bold" 
                                      max={assignment.maxPoints}
                                      defaultValue={assignment.maxPoints - 5}
                                      onChange={(e) => {
                                        // Cache locally inside submission temporary attributes
                                        (submission as any).tempGrade = Number(e.target.value);
                                      }}
                                    />
                                    <input 
                                      type="text" 
                                      id={`grade-feedback-${submission.id}`}
                                      placeholder="Feedback message..."
                                      className="p-1 border border-slate-200 rounded text-[10px] w-full bg-white" 
                                      onChange={(e) => {
                                        (submission as any).tempFeedback = e.target.value;
                                      }}
                                    />
                                    <button 
                                      id={`confirm-grade-btn-${submission.id}`}
                                      onClick={() => {
                                        const gradeValue = (submission as any).tempGrade ?? (assignment.maxPoints - 5);
                                        const fbValue = (submission as any).tempFeedback ?? "Stellar, correct steps!";
                                        handleGradeSubmission(submission.id, gradeValue, fbValue);
                                      }}
                                      className="bg-[#0F172A] hover:bg-[#1E293B] text-white rounded text-[9px] font-bold uppercase py-1 px-2.5 w-full"
                                    >
                                      Post Grade Award
                                    </button>
                                  </div>
                                )}
                              </div>

                            </div>
                          );
                        })}
                      </div>

                    </div>

                    {/* Right: Publish a new Homework assignment for class */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-4 space-y-6">
                      
                      {/* Teacher Evaluation Desk */}
                      {(currentRole === "Admin" || currentRole === "Teacher") ? (
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-100/60 space-y-4">
                          <h4 className="text-xs font-bold uppercase text-[#0F172A] tracking-wider">📝 Post New Homework Assignment</h4>
                          <form onSubmit={handlePostAssignment} className="space-y-3 font-medium">
                            
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold uppercase text-slate-500">Target Subject</label>
                              <select 
                                value={assignmentForm.subjectCode}
                                onChange={(e) => setAssignmentForm({...assignmentForm, subjectCode: e.target.value})}
                                className="bg-white border text-xs border-slate-200 p-2 rounded-lg w-full"
                              >
                                {db?.subjects.map(sub => (
                                  <option key={sub.code} value={sub.code}>{sub.name}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-bold uppercase text-slate-500">Homework Heading</label>
                              <input 
                                id="assignment-title"
                                type="text"
                                required
                                placeholder="e.g. Algebra Formulas Practise"
                                value={assignmentForm.title}
                                onChange={(e) => setAssignmentForm({...assignmentForm, title: e.target.value})}
                                className="bg-white border text-xs border-slate-200 p-2.5 rounded-lg w-full"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-bold uppercase text-slate-500">Target Due Date</label>
                              <input 
                                id="assignment-duedate"
                                type="date"
                                required
                                value={assignmentForm.dueDate}
                                onChange={(e) => setAssignmentForm({...assignmentForm, dueDate: e.target.value})}
                                className="bg-white border text-xs border-slate-200 p-2.5 rounded-lg w-full font-mono"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[9px] font-bold uppercase text-slate-500 block">Total Points</label>
                                <input 
                                  type="number"
                                  value={assignmentForm.maxPoints}
                                  onChange={(e) => setAssignmentForm({...assignmentForm, maxPoints: Number(e.target.value)})}
                                  className="bg-white border text-xs border-slate-200 p-2 rounded-lg w-full font-mono font-bold"
                                />
                              </div>
                              <div className="flex items-end text-[10px] text-slate-400 pb-1.5 font-normal">
                                Standard marks award
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-bold uppercase text-slate-500">Detailed instructions</label>
                              <textarea 
                                rows={3}
                                required
                                placeholder="State homework task specifications..."
                                value={assignmentForm.description}
                                onChange={(e) => setAssignmentForm({...assignmentForm, description: e.target.value})}
                                className="bg-white border text-xs border-slate-200 p-2 rounded-lg w-full"
                              />
                            </div>

                            <button 
                              id="submit-homework-action-btn"
                              type="submit"
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow"
                            >
                              Publish to Homework Stream
                            </button>

                          </form>
                        </div>
                      ) : (
                        <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100/50">
                          <h4 className="text-xs font-bold uppercase text-indigo-950 tracking-wide mb-1">Upload Homework Sandbox</h4>
                          <p className="text-[11px] text-indigo-700 leading-normal">
                            As a learner, select an active assignment on the left panel, input your homework file name (e.g. "report.pdf"), and click complete. Submissions will instantly appear in the teacher's evaluation desk.
                          </p>
                        </div>
                      )}

                    </div>

                  </div>

                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: MESSAGING PANEL (PARENT-TEACHER LIVE MESSAGES) */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "messages" && currentLearner && (
                <div id="tab-messages" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-[520px]">
                  
                  {/* Message stream header */}
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold font-mono">
                        DM
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">Dr. T. Mutasa (Chemistry Department Portfolio Lead)</h4>
                        <p className="text-[10px] text-slate-500">Speaking with parent regarding: <strong className="text-slate-800 font-semibold">{currentLearner.firstName} {currentLearner.surname}</strong></p>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 font-bold px-2 py-0.5 rounded uppercase">
                      ● Active Counselor Connection
                    </span>
                  </div>

                  {/* Bubble streams */}
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
                    {db?.chats.filter(c => c.parentId === currentLearner.parentId).map(chat => {
                      const isMe = (currentRole === "Parent" && chat.sender === "Parent") || 
                                   (currentRole === "Teacher" && chat.sender === "Teacher") ||
                                   (currentRole === "Admin" && chat.sender === "Teacher");

                      return (
                        <div key={chat.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-lg p-3.5 rounded-2xl text-xs leading-normal shadow-sm ${
                            isMe 
                            ? "bg-indigo-600 text-white rounded-tr-none" 
                            : "bg-white text-slate-900 border border-slate-100 rounded-tl-none"
                          }`}>
                            <div className="flex items-baseline justify-between gap-6 mb-1">
                              <span className="font-bold text-[10px] uppercase opacity-75">
                                {chat.sender === "Parent" ? "Parent (You)" : "Teacher Desk"}
                              </span>
                              <span className="text-[8px] opacity-60 font-mono">
                                {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="font-medium">{chat.message}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Messaging post text form */}
                  <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
                    <input 
                      id="chats-message-input"
                      type="text" 
                      required
                      placeholder="Type your message reply..."
                      value={typedMessage}
                      onChange={(e) => setTypedMessage(e.target.value)}
                      className="bg-slate-50 border border-slate-200 outline-none rounded-lg p-2.5 text-xs flex-1 font-semibold text-slate-850 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                    <button 
                      id="send-message-action-btn"
                      type="submit" 
                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 flex items-center justify-center transition-all shadow-sm"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>

                </div>
              )}

              {/* ------------------------------------------------------------------------------------------ */}
              {/* TAB CONTAINER: SYSTEM BULLETINS & ANNOUNCEMENTS */}
              {/* ------------------------------------------------------------------------------------------ */}
              {activeTab === "announcements" && (
                <div id="tab-announcements" className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold tracking-tight uppercase text-slate-800">School Bulletins & Emergency Academic Advisories</h3>
                        <p className="text-[11px] text-slate-400">Official notice announcements issued by Harare Elite Academy</p>
                      </div>
                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
                        Active Alerts
                      </span>
                    </div>

                    <div className="space-y-4">
                      {db?.announcements.map(ann => (
                        <div key={ann.id} className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-2">
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold text-slate-950 text-base">{ann.title}</h4>
                            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              ann.urgency === "High" ? "bg-rose-100 text-rose-800 border border-rose-200" : "bg-slate-200 text-slate-700"
                            }`}>
                              {ann.urgency} Urgency
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 leading-relaxed font-semibold">{ann.content}</p>

                          <div className="flex justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-200/40">
                            <span>Author: <strong className="text-slate-600 font-bold">{ann.sender}</strong></span>
                            <span className="font-mono">{ann.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

        </main>
      </div>

      {/* ------------------------------------------------------------------------------------------ */}
      {/* DETAILED DIALOG MODAL: PROCESS SImulated ECO-CASH / ONE-MONEY PAYMENTS */}
      {/* ------------------------------------------------------------------------------------------ */}
      {showPaymentModal && currentLearner && (
        <div id="payment-modal-backdrop" className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl max-w-md w-full border border-slate-100 shadow-2xl relative font-medium text-slate-700">
            <button 
              onClick={() => setShowPaymentModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pb-4 mb-4 border-b border-slate-100">
              <Laptop className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-tight">EcoCash / NetOne Merchant Gateway</h3>
              <p className="text-xs text-slate-500">Process instant fees settlement on Zimbabwean payment channels</p>
            </div>

            <form onSubmit={handlePayFees} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Student account details</label>
                <input 
                  type="text" 
                  disabled 
                  value={`${currentLearner.firstName} ${currentLearner.surname} (${currentLearner.id})`}
                  className="bg-slate-50 border border-slate-200 rounded p-2 text-xs w-full text-slate-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Payment Gateway Provider</label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="bg-white border text-xs border-slate-200 p-2 rounded w-full font-bold focus:outline-none"
                >
                  <option value="EcoCash">EcoCash Mobile Wallet</option>
                  <option value="OneMoney">OneMoney Account</option>
                  <option value="Bank Transfer">Central Bank Transfer</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Recipient Gateway Merchant phone</label>
                <input 
                  type="text" 
                  required
                  placeholder="+263 77..."
                  value={paymentPhone}
                  onChange={(e) => setPaymentPhone(e.target.value)}
                  className="bg-white border text-xs text-slate-800 border-slate-200 p-2 rounded w-full font-mono font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block">Simulation Payment Value (USD)</label>
                <input 
                  type="number" 
                  required
                  min={1}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="bg-indigo-50 border border-indigo-200 text-indigo-950 p-2 font-mono font-bold rounded w-full text-base focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[10px] text-slate-500 leading-normal">
                Clicking the confirmation trigger below will dispatch an automated receipt to the primary parent and clear outstanding totals.
              </div>

              <button 
                type="submit" 
                className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md"
              >
                Dispatch Merchant Callback Prompt
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
