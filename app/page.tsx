"use client";
import React, { useEffect, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

type Wing = "School" | "Pharmacy" | "Polytechnic";
type RoleTab =
  | "admin"
  | "teacher"
  | "peon"
  | "guard"
  | "parent"
  | "qbank"
  | "timetable"
  | "homework"
  | "inventory"
  | "hr"
  | "notifications";
type AccountRole =
  | "admin"
  | "teacher"
  | "coordinator"
  | "peon"
  | "guard"
  | "parent"
  | "student";
type PortalMode = "portal" | "erp" | "student" | "fees" | "sis" | "idcards";
type TourTab =
  | "Dashboard"
  | "Attendance"
  | "Peon Duty"
  | "Gate Pass"
  | "Fees"
  | "Question Bank"
  | "Timetable"
  | "Homework"
  | "Inventory"
  | "HR & Staff"
  | "Notifications";
type ModuleCategory = "All" | "Academic & Exams" | "Fees & Parent" | "Operations";
type FeeFilter = "All" | "Due" | "Paid";

const COORDINATOR_PASSCODE = "COORD2026";

const WING_META: Record<
  Wing,
  {
    name: string;
    short: string;
    board: string;
    prefix: string;
    badgeBg: string;
    accentBg: string;
    buttonBg: string;
    headerBg: string;
  }
> = {
  School: {
    name: "JMCT International School",
    short: "School Wing",
    board: "CBSE",
    prefix: "SC",
    badgeBg: "bg-sky-50 text-sky-800 border-sky-200",
    accentBg: "from-sky-900 to-slate-900",
    buttonBg: "bg-sky-700 hover:bg-sky-600",
    headerBg: "bg-[#0F294A]",
  },
  Pharmacy: {
    name: "JMCT College of Pharmacy",
    short: "Pharmacy Wing",
    board: "PCI",
    prefix: "PH",
    badgeBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
    accentBg: "from-indigo-900 to-slate-900",
    buttonBg: "bg-indigo-700 hover:bg-indigo-600",
    headerBg: "bg-[#312E81]",
  },
  Polytechnic: {
    name: "JMCT Polytechnic College",
    short: "Polytechnic Wing",
    board: "MSBTE",
    prefix: "PO",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
    accentBg: "from-amber-900 to-slate-900",
    buttonBg: "bg-amber-700 hover:bg-amber-600",
    headerBg: "bg-[#7C2D12]",
  },
};

const ROLE_CREDENTIALS: Record<
  AccountRole,
  {
    title: string;
    subtitle: string;
    defaultId: (w: Wing) => string;
    defaultPass: string;
    idLabel: string;
    targetMode: PortalMode;
    targetTab?: RoleTab;
  }
> = {
  admin: {
    title: "Admin & Accounts Login",
    subtitle: "Admissions, fee ledger, ID cards & full wing ERP",
    defaultId: (w) => `ADMIN-${WING_META[w].prefix}-01`,
    defaultPass: "Admin@2026",
    idLabel: "Admin ID",
    targetMode: "erp",
    targetTab: "admin",
  },
  teacher: {
    title: "Teacher Login",
    subtitle: "Roll call, attendance, timetable, homework & question upload",
    defaultId: (w) => `TCH-${WING_META[w].prefix}-01`,
    defaultPass: "Teacher@2026",
    idLabel: "Teacher ID or Email",
    targetMode: "erp",
    targetTab: "teacher",
  },
  coordinator: {
    title: "Coordinator Login",
    subtitle: "Question Bank review, edit, paper selection & print",
    defaultId: (w) => `COORD-${WING_META[w].prefix}-01`,
    defaultPass: COORDINATOR_PASSCODE,
    idLabel: "Coordinator ID",
    targetMode: "erp",
    targetTab: "qbank",
  },
  peon: {
    title: "Peon & Support Login",
    subtitle: "Duty roster, block/lab cleaning & bell sign-off",
    defaultId: (w) => `PEON-${WING_META[w].prefix}-01`,
    defaultPass: "Peon@2026",
    idLabel: "Peon Staff ID",
    targetMode: "erp",
    targetTab: "peon",
  },
  guard: {
    title: "Security Guard Login",
    subtitle: "Visitor, parent & vendor gate pass entry/exit log",
    defaultId: (w) => `GUARD-${WING_META[w].prefix}-01`,
    defaultPass: "Guard@2026",
    idLabel: "Guard ID",
    targetMode: "erp",
    targetTab: "guard",
  },
  parent: {
    title: "Parent Desk Login",
    subtitle: "Ward attendance, personal fee balance & receipt",
    defaultId: (w) =>
      w === "School" ? "JMCT-SC-101" : w === "Pharmacy" ? "JMCT-PH-204" : "JMCT-PO-309",
    defaultPass: "Parent@2026",
    idLabel: "Student Roll ID",
    targetMode: "erp",
    targetTab: "parent",
  },
  student: {
    title: "Student Portal Login",
    subtitle: "Personal attendance, timetable, homework & fee status",
    defaultId: (w) =>
      w === "School" ? "JMCT-SC-101" : w === "Pharmacy" ? "JMCT-PH-204" : "JMCT-PO-309",
    defaultPass: "Student@2026",
    idLabel: "Student Roll ID",
    targetMode: "student",
  },
};

interface Student {
  id: string;
  name: string;
  wing: Wing;
  course: string;
  phone: string;
  presentDays: number;
  totalDays: number;
  totalFee: number;
  paidFee: number;
  todayStatus: "Present" | "Absent" | "Unmarked";
}

interface PeonTask {
  id: string;
  staffName: string;
  wing: Wing;
  zone: string;
  locationTask: string;
  shift: string;
  done: boolean;
}

interface GatePass {
  id: string;
  visitorName: string;
  roleType: "Student" | "Parent" | "Vendor" | "Visitor";
  wing: Wing;
  purpose: string;
  time: string;
  status: "Inside" | "Exited";
}

interface QuestionItem {
  id: string;
  wing: Wing;
  className: string;
  academicYear: string;
  uploadedBy: string;
  subject: string;
  unit: string;
  marks: number;
  questionText: string;
  includedInPaper?: boolean;
}

interface TimetableSlot {
  id: string;
  wing: Wing;
  className: string;
  day: string;
  timing: string;
  subject: string;
  faculty: string;
  roomOrLab: string;
}

interface HomeworkItem {
  id: string;
  wing: Wing;
  className: string;
  subject: string;
  title: string;
  dueDate: string;
  assignedBy: string;
  completed: boolean;
}

interface InventoryItem {
  id: string;
  wing: Wing;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  status: "Available" | "Low Stock" | "Out of Stock";
}

interface StaffRecord {
  id: string;
  name: string;
  roleTitle: string;
  wing: Wing;
  shift: string;
  phone: string;
  status: "On Duty" | "On Leave" | "Shift Completed";
}

interface CampusNotification {
  id: string;
  wing: Wing | "All";
  audience: "Students" | "Parents" | "Faculty & Staff" | "All";
  category: "Fee Alert" | "Attendance" | "Exam & Q-Bank" | "Operations";
  title: string;
  message: string;
  dateLabel: string;
}

interface FeePaymentRecord {
  txnId: string;
  studentId: string;
  studentName: string;
  wing: Wing;
  amount: number;
  method: "UPI" | "Card" | "NetBanking";
  upiId?: string;
  paidAt: string;
}

interface AuthSession {
  role: AccountRole;
  wing: Wing; // <--- HAR LOGIN AB WING-LOCKED HAI
  identifier: string;
  label: string;
}

const STORAGE_KEYS = {
  peon: "jmct_erp_peon_tasks_v2",
  gate: "jmct_erp_gate_passes_v2",
  qbank: "jmct_erp_questions_v4",
  timetable: "jmct_erp_timetable_v2",
  homework: "jmct_erp_homework_v2",
  inventory: "jmct_erp_inventory_v2",
  hr: "jmct_erp_hr_staff_v2",
  notifications: "jmct_erp_notifications_v2",
  payments: "jmct_erp_fee_payments_v2",
  auth: "jmct_erp_auth_session_v2",
};

const ACADEMIC_YEARS = ["2026-27", "2025-26", "2024-25"];
const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const INITIAL_STUDENTS: Student[] = [
  { id: "JMCT-SC-101", name: "Aarav Deshmukh", wing: "School", course: "Grade 10 - A (CBSE)", phone: "9823011223", presentDays: 94, totalDays: 100, totalFee: 45000, paidFee: 45000, todayStatus: "Present" },
  { id: "JMCT-SC-105", name: "Ananya Joshi", wing: "School", course: "Grade 10 - A (CBSE)", phone: "9823019988", presentDays: 88, totalDays: 100, totalFee: 45000, paidFee: 30000, todayStatus: "Unmarked" },
  { id: "JMCT-PH-204", name: "Sneha Kulkarni", wing: "Pharmacy", course: "B.Pharm Sem-IV (PCI)", phone: "9850144556", presentDays: 68, totalDays: 100, totalFee: 85000, paidFee: 60000, todayStatus: "Absent" },
  { id: "JMCT-PH-211", name: "Zoya Shaikh", wing: "Pharmacy", course: "D.Pharm FY (PCI)", phone: "9922334455", presentDays: 91, totalDays: 100, totalFee: 70000, paidFee: 70000, todayStatus: "Present" },
  { id: "JMCT-PO-309", name: "Rohan Patil", wing: "Polytechnic", course: "Diploma Computer SY (MSBTE)", phone: "9765432109", presentDays: 82, totalDays: 100, totalFee: 55000, paidFee: 40000, todayStatus: "Present" },
  { id: "JMCT-PO-315", name: "Omkar Jadhav", wing: "Polytechnic", course: "Diploma Mechanical TY (MSBTE)", phone: "9011223344", presentDays: 71, totalDays: 100, totalFee: 55000, paidFee: 30000, todayStatus: "Unmarked" },
];

const INITIAL_PEON_TASKS: PeonTask[] = [
  { id: "PT-101", staffName: "Ramesh Shinde", wing: "School", zone: "Academic Block A • Floors 1-2", locationTask: "Classroom Sanitization, Drinking Water Tank Check & Period Bell", shift: "Shift A • 07:30 AM - 03:30 PM", done: true },
  { id: "PT-102", staffName: "Sunita Pawar", wing: "Pharmacy", zone: "Pharmacy Wing • Lab 02", locationTask: "Pharmaceutics Lab Glassware Setup, Sink & Waste Bin Clearance", shift: "Shift A • 08:00 AM - 04:00 PM", done: false },
  { id: "PT-103", staffName: "Vikas More", wing: "Polytechnic", zone: "Polytechnic Wing • Admin & Labs", locationTask: "MSBTE Roll Registers, Notice Board Circulars & Lab Key Dispatch", shift: "Shift A • 08:15 AM - 04:15 PM", done: false },
];

const INITIAL_GATE_PASSES: GatePass[] = [
  { id: "GP-901", visitorName: "Mrs. Kavita Deshmukh", roleType: "Parent", wing: "School", purpose: "Fee Receipt & Grade 10 Progress Check", time: "09:15 AM", status: "Inside" },
  { id: "GP-902", visitorName: "Rohan Patil", roleType: "Student", wing: "Polytechnic", purpose: "Project Lab Equipment Return Pass", time: "11:40 AM", status: "Exited" },
  { id: "GP-903", visitorName: "MedSupply Nashik Traders", roleType: "Vendor", wing: "Pharmacy", purpose: "Lab Reagents & Distilled Water Delivery", time: "12:10 PM", status: "Inside" },
];

const INITIAL_QUESTIONS: QuestionItem[] = [
  { id: "Q-101", wing: "School", className: "Grade 10 - A (CBSE)", academicYear: "2026-27", uploadedBy: "Mrs. Archana Joshi", subject: "Mathematics", unit: "Quadratic Equations", marks: 4, questionText: "Determine the nature of roots of 2x² - 4x + 3 = 0 and find the roots if they exist.", includedInPaper: true },
  { id: "Q-201", wing: "Pharmacy", className: "B.Pharm Sem-IV (PCI)", academicYear: "2026-27", uploadedBy: "Dr. Priya Gokhale", subject: "Pharmacology", unit: "Autonomic Nervous System", marks: 5, questionText: "Classify cholinergic drugs and explain the mechanism of action and clinical uses of neostigmine.", includedInPaper: true },
  { id: "Q-301", wing: "Polytechnic", className: "Diploma Computer SY (MSBTE)", academicYear: "2025-26", uploadedBy: "Prof. Rajesh Deshmukh", subject: "Database Management", unit: "Normalization & SQL", marks: 6, questionText: "Explain 1NF, 2NF, and 3NF with a clear relational schema and write a SQL query using JOIN and GROUP BY.", includedInPaper: true },
];

const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: "TT-01", wing: "School", className: "Grade 10 - A (CBSE)", day: "Monday", timing: "08:30 AM - 09:20 AM", subject: "Mathematics", faculty: "Mrs. Archana Joshi", roomOrLab: "Room 102" },
  { id: "TT-02", wing: "Pharmacy", className: "B.Pharm Sem-IV (PCI)", day: "Monday", timing: "10:00 AM - 12:00 PM", subject: "Pharmaceutics Practical", faculty: "Dr. Priya Gokhale", roomOrLab: "Pharmacy Lab 02" },
  { id: "TT-03", wing: "Polytechnic", className: "Diploma Computer SY (MSBTE)", day: "Tuesday", timing: "11:00 AM - 01:00 PM", subject: "Database Management Lab", faculty: "Prof. Rajesh Deshmukh", roomOrLab: "Computer Lab 01" },
];

const INITIAL_HOMEWORK: HomeworkItem[] = [
  { id: "HW-101", wing: "School", className: "Grade 10 - A (CBSE)", subject: "Mathematics", title: "Solve NCERT Exercise 4.3 (Quadratic Equations Q1-Q8)", dueDate: "2026-11-24", assignedBy: "Mrs. Archana Joshi", completed: false },
  { id: "HW-201", wing: "Pharmacy", className: "B.Pharm Sem-IV (PCI)", subject: "Pharmacology", title: "Prepare chart on Cholinergic & Anticholinergic Drug Classification", dueDate: "2026-11-25", assignedBy: "Dr. Priya Gokhale", completed: true },
  { id: "HW-301", wing: "Polytechnic", className: "Diploma Computer SY (MSBTE)", subject: "Database Management", title: "Write SQL queries for ER-to-3NF normalization case study", dueDate: "2026-11-26", assignedBy: "Prof. Rajesh Deshmukh", completed: false },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: "INV-01", wing: "Pharmacy", itemName: "Borosilicate Beakers (250 ml)", category: "Lab Glassware", quantity: 48, unit: "Units", status: "Available" },
  { id: "INV-02", wing: "Pharmacy", itemName: "Distilled Water Carboys (20L)", category: "Lab Consumables", quantity: 4, unit: "Cans", status: "Low Stock" },
  { id: "INV-03", wing: "Polytechnic", itemName: "Desktop Workstations (Lab 01)", category: "IT & Lab Assets", quantity: 30, unit: "Systems", status: "Available" },
  { id: "INV-04", wing: "School", itemName: "Whiteboard Markers & Dusters Pack", category: "Classroom Supplies", quantity: 0, unit: "Boxes", status: "Out of Stock" },
];

const INITIAL_HR_STAFF: StaffRecord[] = [
  { id: "HR-101", name: "Mrs. Archana Joshi", roleTitle: "Senior TGT Mathematics", wing: "School", shift: "08:00 AM - 03:30 PM", phone: "9823051101", status: "On Duty" },
  { id: "HR-102", name: "Dr. Priya Gokhale", roleTitle: "Associate Professor • Pharmaceutics", wing: "Pharmacy", shift: "08:30 AM - 04:00 PM", phone: "9850151102", status: "On Duty" },
  { id: "HR-103", name: "Ramesh Shinde", roleTitle: "Peon & Block Support", wing: "School", shift: "07:30 AM - 03:30 PM", phone: "9765451103", status: "On Duty" },
  { id: "HR-104", name: "Subhash Mane", roleTitle: "Main Gate Security Guard", wing: "Polytechnic", shift: "08:00 AM - 08:00 PM", phone: "9011251104", status: "On Duty" },
];

const INITIAL_NOTIFICATIONS: CampusNotification[] = [
  { id: "NOT-01", wing: "Pharmacy", audience: "Students", category: "Attendance", title: "75% Attendance Alert — B.Pharm Sem-IV", message: "Students below 75% attendance must submit explanation at the academic desk.", dateLabel: "Nov 2026" },
  { id: "NOT-02", wing: "All", audience: "Parents", category: "Fee Alert", title: "Term Fee Payment & Instant Receipt Reminder", message: "Pending fee installments can be paid online via UPI/Card/NetBanking.", dateLabel: "Nov 2026" },
  { id: "NOT-03", wing: "Polytechnic", audience: "Faculty & Staff", category: "Exam & Q-Bank", title: "MSBTE Sessional Question Upload Notice", message: "Teachers upload questions by Wing, Class & Year; Coordinators finalize papers.", dateLabel: "Active" },
];

const INITIAL_PAYMENTS: FeePaymentRecord[] = [
  { txnId: "TXN-JMCT-741025", studentId: "JMCT-PH-204", studentName: "Sneha Kulkarni", wing: "Pharmacy", amount: 60000, method: "NetBanking", paidAt: "15 Oct 2026, 11:20 AM" },
  { txnId: "TXN-JMCT-752910", studentId: "JMCT-SC-105", studentName: "Ananya Joshi", wing: "School", amount: 30000, method: "UPI", upiId: "joshi.parent@okaxis", paidAt: "20 Oct 2026, 04:05 PM" },
];

const WING_COURSES: Record<Wing, string[]> = {
  School: ["Grade 10 - A (CBSE)", "Grade 9 - B (CBSE)", "Grade 8 - A (CBSE)"],
  Pharmacy: ["B.Pharm Sem-IV (PCI)", "B.Pharm FY (PCI)", "D.Pharm FY (PCI)"],
  Polytechnic: ["Diploma Computer SY (MSBTE)", "Diploma Mechanical TY (MSBTE)", "Diploma Civil FY (MSBTE)"],
};

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
let cachedSupabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!cachedSupabase) cachedSupabase = createClient(supabaseUrl, supabaseAnonKey);
  return cachedSupabase;
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function readAuthStorage(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.auth);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return parsed && parsed.role && parsed.wing ? parsed : null;
  } catch {
    return null;
  }
}

function mapRowToStudent(row: Record<string, unknown>): Student {
  const rawWing = String(row.wing || "School");
  const wing: Wing = rawWing === "Pharmacy" || rawWing === "Polytechnic" ? rawWing : "School";
  const rawStatus = String(row.today_status || "Unmarked");
  const todayStatus: "Present" | "Absent" | "Unmarked" =
    rawStatus === "Present" || rawStatus === "Absent" ? rawStatus : "Unmarked";
  return {
    id: String(row.id),
    name: String(row.name),
    wing,
    course: String(row.course),
    phone: String(row.phone),
    presentDays: Number(row.present_days ?? 1),
    totalDays: Number(row.total_days ?? 1),
    totalFee: Number(row.total_fee ?? 50000),
    paidFee: Number(row.paid_fee ?? 0),
    todayStatus,
  };
}

function mapStudentToRow(s: Student) {
  return {
    id: s.id,
    name: s.name,
    wing: s.wing,
    course: s.course,
    phone: s.phone,
    present_days: s.presentDays,
    total_days: s.totalDays,
    total_fee: s.totalFee,
    paid_fee: s.paidFee,
    today_status: s.todayStatus,
  };
}

export default function JMCTCampusERP() {
  const supabase = getSupabase();

  // Primary navigation & session
  const [view, setView] = useState<PortalMode>("portal");
  const [roleTab, setRoleTab] = useState<RoleTab>("admin");
  const [authUser, setAuthUser] = useState<AuthSession | null>(() => readAuthStorage());

  // Selected wing BEFORE login (used on login gate & public preview)
  const [selectedGateWing, setSelectedGateWing] = useState<Wing>("School");

  // ACTIVE WING: Once logged in, strictly locked to authUser.wing!
  const activeWing: Wing = authUser ? authUser.wing : selectedGateWing;

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [dbStatus, setDbStatus] = useState<"connecting" | "live" | "local">("connecting");
  const [dbError, setDbError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [feeFilter, setFeeFilter] = useState<FeeFilter>("All");

  // Gate Login form state
  const [gateRole, setGateRole] = useState<AccountRole>("admin");
  const [gateIdentifier, setGateIdentifier] = useState(ROLE_CREDENTIALS.admin.defaultId("School"));
  const [gatePassword, setGatePassword] = useState(ROLE_CREDENTIALS.admin.defaultPass);
  const [gateError, setGateError] = useState("");

  // Coordinator Q-Bank unlock
  const [hasCoordinatorPermission, setHasCoordinatorPermission] = useState(false);
  const [coordPasscodeInput, setCoordPasscodeInput] = useState(COORDINATOR_PASSCODE);
  const [coordAuthError, setCoordAuthError] = useState("");

  // Student self-service login
  const [studentPortalId, setStudentPortalId] = useState("JMCT-SC-101");
  const [studentLoginRollInput, setStudentLoginRollInput] = useState("JMCT-SC-101");
  const [studentLoginPassInput, setStudentLoginPassInput] = useState("Student@2026");
  const [studentLoginError, setStudentLoginError] = useState("");

  // Module states
  const [peonTasks, setPeonTasks] = useState<PeonTask[]>(() => readStorage(STORAGE_KEYS.peon, INITIAL_PEON_TASKS));
  const [gatePasses, setGatePasses] = useState<GatePass[]>(() => readStorage(STORAGE_KEYS.gate, INITIAL_GATE_PASSES));
  const [questions, setQuestions] = useState<QuestionItem[]>(() => readStorage(STORAGE_KEYS.qbank, INITIAL_QUESTIONS));
  const [timetablesSlots, setTimetablesSlots] = useState<TimetableSlot[]>(() => readStorage(STORAGE_KEYS.timetable, INITIAL_TIMETABLE));
  const [homeworkList, setHomeworkList] = useState<HomeworkItem[]>(() => readStorage(STORAGE_KEYS.homework, INITIAL_HOMEWORK));
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>(() => readStorage(STORAGE_KEYS.inventory, INITIAL_INVENTORY));
  const [hrStaffList, setHrStaffList] = useState<StaffRecord[]>(() => readStorage(STORAGE_KEYS.hr, INITIAL_HR_STAFF));
  const [notificationsData, setNotificationsData] = useState<CampusNotification[]>(() => readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS));
  const [paymentHistory, setPaymentHistory] = useState<FeePaymentRecord[]>(() => readStorage(STORAGE_KEYS.payments, INITIAL_PAYMENTS));

  // Form states
  const [newName, setNewName] = useState("");
  const [newCourse, setNewCourse] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newFee, setNewFee] = useState("55000");

  const [teacherClass, setTeacherClass] = useState(WING_COURSES.School[0]);
  const [uploadSubject, setUploadSubject] = useState("");
  const [uploadUnit, setUploadUnit] = useState("");
  const [uploadMarks, setUploadMarks] = useState("5");
  const [uploadQuestionText, setUploadQuestionText] = useState("");
  const [uploadNotice, setUploadNotice] = useState("");

  const [peonStaff, setPeonStaff] = useState("Ramesh Shinde");
  const [peonZone, setPeonZone] = useState("Academic Block • Ground Floor");
  const [peonTaskText, setPeonTaskText] = useState("");

  const [visitorName, setVisitorName] = useState("");
  const [visitorRole, setVisitorRole] = useState<GatePass["roleType"]>("Parent");
  const [visitorPurpose, setVisitorPurpose] = useState("");

  const [ttDay, setTtDay] = useState("Monday");
  const [ttTiming, setTtTiming] = useState("09:20 AM - 10:10 AM");
  const [ttSubject, setTtSubject] = useState("");
  const [ttFaculty, setTtFaculty] = useState("");
  const [ttRoom, setTtRoom] = useState("Room 104");

  const [hwSubject, setHwSubject] = useState("");
  const [hwTitle, setHwTitle] = useState("");
  const [hwDueDate, setHwDueDate] = useState("2026-11-27");

  const [invName, setInvName] = useState("");
  const [invCategory, setInvCategory] = useState("Lab Glassware");
  const [invQty, setInvQty] = useState("10");
  const [invUnit, setInvUnit] = useState("Units");

  const [hrName, setHrName] = useState("");
  const [hrRoleTitle, setHrRoleTitle] = useState("");
  const [hrPhone, setHrPhone] = useState("");

  const [notTitle, setNotTitle] = useState("");
  const [notMessage, setNotMessage] = useState("");
  const [notAudience, setNotAudience] = useState<CampusNotification["audience"]>("All");

  // Modals
  const [selectedIdCardStudentId, setSelectedIdCardStudentId] = useState<string | null>(null);
  const [payingStudent, setPayingStudent] = useState<Student | null>(null);
  const [payAmount, setPayAmount] = useState("15000");
  const [payMethod, setPayMethod] = useState<"UPI" | "Card" | "NetBanking">("UPI");
  const [upiId, setUpiId] = useState("parent.jmct@okicici");
  const [receiptStudent, setReceiptStudent] = useState<Student | null>(null);

  // Sync teacherClass when activeWing changes
  useEffect(() => {
    setTeacherClass(WING_COURSES[activeWing][0]);
  }, [activeWing]);

  // Persist local storage
  useEffect(() => {
    try {
      if (authUser) window.localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(authUser));
      else window.localStorage.removeItem(STORAGE_KEYS.auth);
    } catch {}
  }, [authUser]);

  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.peon, JSON.stringify(peonTasks)); } catch {} }, [peonTasks]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.gate, JSON.stringify(gatePasses)); } catch {} }, [gatePasses]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.qbank, JSON.stringify(questions)); } catch {} }, [questions]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.timetable, JSON.stringify(timetablesSlots)); } catch {} }, [timetablesSlots]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.homework, JSON.stringify(homeworkList)); } catch {} }, [homeworkList]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventoryList)); } catch {} }, [inventoryList]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.hr, JSON.stringify(hrStaffList)); } catch {} }, [hrStaffList]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notificationsData)); } catch {} }, [notificationsData]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(paymentHistory)); } catch {} }, [paymentHistory]);

  // Load students from Supabase (fallback to local)
  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) {
        if (active) setDbStatus("local");
        return;
      }
      const { data, error } = await supabase.from("students").select("*").order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        setDbStatus("local");
        setDbError(`Supabase Read Error: ${error.message}`);
        return;
      }
      if (!data || data.length === 0) {
        await supabase.from("students").upsert(INITIAL_STUDENTS.map(mapStudentToRow));
        setStudents(INITIAL_STUDENTS);
      } else {
        setStudents(data.map(mapRowToStudent));
      }
      setDbStatus("live");
    }
    load();
    return () => { active = false; };
  }, [supabase]);

  // Open a specific Wing's Login Gate
  const openWingERP = (wing: Wing, tab: RoleTab = "admin") => {
    setSelectedGateWing(wing);
    const mappedRole: AccountRole =
      tab === "admin" ? "admin"
      : tab === "teacher" || tab === "timetable" || tab === "homework" ? "teacher"
      : tab === "peon" || tab === "inventory" || tab === "hr" || tab === "notifications" ? "peon"
      : tab === "guard" ? "guard"
      : tab === "parent" ? "parent"
      : "coordinator";
    setGateRole(mappedRole);
    setGateIdentifier(ROLE_CREDENTIALS[mappedRole].defaultId(wing));
    setGatePassword(ROLE_CREDENTIALS[mappedRole].defaultPass);
    setGateError("");
    setRoleTab(tab);
    setView("erp");
  };

  const handleLogout = () => {
    setAuthUser(null);
    setHasCoordinatorPermission(false);
    setView("portal");
  };

  // Switch role inside the login gate (keeps selectedGateWing intact!)
  const handleSelectGateRole = (r: AccountRole) => {
    setGateRole(r);
    setGateIdentifier(ROLE_CREDENTIALS[r].defaultId(selectedGateWing));
    setGatePassword(ROLE_CREDENTIALS[r].defaultPass);
    setGateError("");
  };

  // Strictly Wing-Locked Login Submit
  const handleRoleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGateError("");
    const cleanId = gateIdentifier.trim();
    const cleanPass = gatePassword.trim();
    if (!cleanId) {
      setGateError("Please enter Login ID.");
      return;
    }

    if (gateRole === "coordinator") {
      if (cleanPass !== COORDINATOR_PASSCODE && cleanPass.length < 6) {
        setGateError(`Use Coordinator code ${COORDINATOR_PASSCODE}.`);
        return;
      }
      setHasCoordinatorPermission(true);
      setAuthUser({
        role: "coordinator",
        wing: selectedGateWing,
        identifier: cleanId,
        label: `${selectedGateWing} • Coordinator (${cleanId})`,
      });
      setRoleTab("qbank");
      return;
    }

    if (cleanPass.length < 4) {
      setGateError("Please enter a valid password (min 4 characters).");
      return;
    }

    if (gateRole === "parent" || gateRole === "student") {
      const matched = students.find(
        (s) => s.id.toLowerCase() === cleanId.toLowerCase() && s.wing === selectedGateWing
      );
      if (!matched) {
        setGateError(`Roll ID "${cleanId}" ${selectedGateWing} Wing me nahi mila.`);
        return;
      }
      setAuthUser({
        role: gateRole,
        wing: selectedGateWing,
        identifier: matched.id,
        label: `${selectedGateWing} • ${gateRole === "parent" ? "Parent" : "Student"} (${matched.name})`,
      });
      if (gateRole === "student") {
        setStudentPortalId(matched.id);
        setView("student");
      } else {
        setRoleTab("parent");
      }
      return;
    }

    setAuthUser({
      role: gateRole,
      wing: selectedGateWing,
      identifier: cleanId,
      label: `${selectedGateWing} • ${gateRole.toUpperCase()} (${cleanId})`,
    });
    setRoleTab(ROLE_CREDENTIALS[gateRole].targetTab || "admin");
  };

  // STRICT WING-FILTERED DATA (Only activeWing data is visible & editable!)
  const wingStudents = students.filter((s) => s.wing === activeWing);
  const filteredWingStudents = wingStudents.filter((s) => {
    const due = Math.max(0, s.totalFee - s.paidFee);
    const feeOk = feeFilter === "All" ? true : feeFilter === "Due" ? due > 0 : due === 0;
    const q = searchQuery.trim().toLowerCase();
    const searchOk =
      !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.course.toLowerCase().includes(q);
    return feeOk && searchOk;
  });

  const wingPeonTasks = peonTasks.filter((t) => t.wing === activeWing);
  const wingGatePasses = gatePasses.filter((g) => g.wing === activeWing);
  const wingQuestions = questions.filter((q) => q.wing === activeWing);
  const wingTimetable = timetablesSlots.filter((t) => t.wing === activeWing);
  const wingHomework = homeworkList.filter((h) => h.wing === activeWing);
  const wingInventory = inventoryList.filter((i) => i.wing === activeWing);
  const wingHrStaff = hrStaffList.filter((h) => h.wing === activeWing);
  const wingNotifications = notificationsData.filter((n) => n.wing === "All" || n.wing === activeWing);

  const totalCollected = wingStudents.reduce((acc, s) => acc + s.paidFee, 0);
  const totalPending = wingStudents.reduce((acc, s) => acc + Math.max(0, s.totalFee - s.paidFee), 0);

  // Handlers (All automatically stamp activeWing!)
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const prefix = WING_META[activeWing].prefix;
    const id = `JMCT-${prefix}-${Math.floor(400 + Math.random() * 500)}`;
    const created: Student = {
      id,
      name: newName,
      wing: activeWing,
      course: newCourse || WING_COURSES[activeWing][0],
      phone: newPhone,
      presentDays: 1,
      totalDays: 1,
      totalFee: Number(newFee) || 50000,
      paidFee: 0,
      todayStatus: "Present",
    };
    if (supabase) await supabase.from("students").insert(mapStudentToRow(created));
    setStudents((prev) => [created, ...prev]);
    setNewName("");
    setNewCourse("");
    setNewPhone("");
  };

  const markAttendance = async (id: string, status: "Present" | "Absent") => {
    const current = students.find((s) => s.id === id);
    if (!current || current.wing !== activeWing) return;
    let presentDays = current.presentDays;
    let totalDays = current.totalDays;
    if (current.todayStatus === "Unmarked") {
      totalDays += 1;
      if (status === "Present") presentDays += 1;
    } else if (status === "Present" && current.todayStatus !== "Present") {
      presentDays += 1;
    } else if (status === "Absent" && current.todayStatus === "Present") {
      presentDays = Math.max(0, presentDays - 1);
    }
    const updated: Student = { ...current, todayStatus: status, presentDays, totalDays };
    if (supabase) {
      await supabase.from("students").update({ today_status: status, present_days: presentDays, total_days: totalDays }).eq("id", id);
    }
    setStudents((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingStudent || payingStudent.wing !== activeWing) return;
    const due = Math.max(0, payingStudent.totalFee - payingStudent.paidFee);
    const amt = Math.min(due, Math.max(1, Number(payAmount) || 0));
    const updated: Student = { ...payingStudent, paidFee: payingStudent.paidFee + amt };
    if (supabase) await supabase.from("students").update({ paid_fee: updated.paidFee }).eq("id", payingStudent.id);
    setStudents((prev) => prev.map((s) => (s.id === payingStudent.id ? updated : s)));
    setPaymentHistory((prev) => [
      {
        txnId: `TXN-${WING_META[activeWing].prefix}-${Math.floor(100000 + Math.random() * 900000)}`,
        studentId: payingStudent.id,
        studentName: payingStudent.name,
        wing: activeWing,
        amount: amt,
        method: payMethod,
        upiId: payMethod === "UPI" ? upiId : undefined,
        paidAt: new Date().toLocaleString("en-IN"),
      },
      ...prev,
    ]);
    setPayingStudent(null);
    setReceiptStudent(updated);
  };

  const handleUploadQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadQuestionText.trim()) return;
    setQuestions((prev) => [
      {
        id: `Q-${Math.floor(100 + Math.random() * 900)}`,
        wing: activeWing,
        className: teacherClass,
        academicYear: "2026-27",
        uploadedBy: authUser?.identifier || "Faculty",
        subject: uploadSubject || "General",
        unit: uploadUnit || "Unit 1",
        marks: Number(uploadMarks) || 5,
        questionText: uploadQuestionText.trim(),
        includedInPaper: true,
      },
      ...prev,
    ]);
    setUploadSubject("");
    setUploadUnit("");
    setUploadQuestionText("");
    setUploadNotice(`Saved to ${activeWing} Question Bank.`);
  };

  const handleAddPeonTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!peonTaskText.trim()) return;
    setPeonTasks((prev) => [
      {
        id: `PT-${Math.floor(100 + Math.random() * 900)}`,
        staffName: peonStaff,
        wing: activeWing,
        zone: peonZone,
        locationTask: peonTaskText.trim(),
        shift: "Shift A • 08:00 AM - 04:00 PM",
        done: false,
      },
      ...prev,
    ]);
    setPeonTaskText("");
  };

  const handleAddGatePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim()) return;
    setGatePasses((prev) => [
      {
        id: `GP-${Math.floor(100 + Math.random() * 900)}`,
        visitorName: visitorName.trim(),
        roleType: visitorRole,
        wing: activeWing,
        purpose: visitorPurpose.trim() || "Campus Visit",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        status: "Inside",
      },
      ...prev,
    ]);
    setVisitorName("");
    setVisitorPurpose("");
  };

  const handleAddTimetable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ttSubject.trim()) return;
    setTimetablesSlots((prev) => [
      {
        id: `TT-${Math.floor(10 + Math.random() * 89)}`,
        wing: activeWing,
        className: teacherClass,
        day: ttDay,
        timing: ttTiming,
        subject: ttSubject.trim(),
        faculty: ttFaculty.trim() || "Faculty",
        roomOrLab: ttRoom.trim() || "Room 101",
      },
      ...prev,
    ]);
    setTtSubject("");
  };

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    setHomeworkList((prev) => [
      {
        id: `HW-${Math.floor(100 + Math.random() * 900)}`,
        wing: activeWing,
        className: teacherClass,
        subject: hwSubject.trim() || "General",
        title: hwTitle.trim(),
        dueDate: hwDueDate,
        assignedBy: authUser?.identifier || "Faculty",
        completed: false,
      },
      ...prev,
    ]);
    setHwSubject("");
    setHwTitle("");
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) return;
    setInventoryList((prev) => [
      {
        id: `INV-${Math.floor(10 + Math.random() * 89)}`,
        wing: activeWing,
        itemName: invName.trim(),
        category: invCategory,
        quantity: Number(invQty) || 0,
        unit: invUnit,
        status: Number(invQty) > 5 ? "Available" : Number(invQty) > 0 ? "Low Stock" : "Out of Stock",
      },
      ...prev,
    ]);
    setInvName("");
  };

  const handleAddHr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hrName.trim()) return;
    setHrStaffList((prev) => [
      {
        id: `HR-${Math.floor(100 + Math.random() * 900)}`,
        name: hrName.trim(),
        roleTitle: hrRoleTitle.trim() || "Staff",
        wing: activeWing,
        shift: "08:00 AM - 04:00 PM",
        phone: hrPhone.trim() || "9823000000",
        status: "On Duty",
      },
      ...prev,
    ]);
    setHrName("");
    setHrRoleTitle("");
    setHrPhone("");
  };

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notTitle.trim() || !notMessage.trim()) return;
    setNotificationsData((prev) => [
      {
        id: `NOT-${Math.floor(10 + Math.random() * 89)}`,
        wing: activeWing,
        audience: notAudience,
        category: "Operations",
        title: notTitle.trim(),
        message: notMessage.trim(),
        dateLabel: "Dec 2026",
      },
      ...prev,
    ]);
    setNotTitle("");
    setNotMessage("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* TOP HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div onClick={() => setView("portal")} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-amber-300 font-black text-base ${authUser ? WING_META[authUser.wing].headerBg : "bg-[#0F294A]"}`}>
              {authUser ? authUser.wing[0] : "J"}
            </div>
            <div>
              <span className="font-black text-sm sm:text-base tracking-tight text-slate-900 block leading-none">
                {authUser ? WING_META[authUser.wing].name : "JMCT Campus ERP"}
              </span>
              <span className="text-[10px] font-bold text-slate-500">
                {authUser ? `${authUser.wing} Wing (${WING_META[authUser.wing].board}) • ISOLATED ERP` : "School • Pharmacy • Polytechnic"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {!authUser ? (
              <>
                <button onClick={() => setView("portal")} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${view === "portal" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>Home</button>
                <button onClick={() => openWingERP("School", "admin")} className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-100 cursor-pointer">School Login</button>
                <button onClick={() => openWingERP("Pharmacy", "admin")} className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100 cursor-pointer">Pharmacy Login</button>
                <button onClick={() => openWingERP("Polytechnic", "admin")} className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 cursor-pointer">Polytechnic Login</button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${WING_META[authUser.wing].badgeBg}`}>
                  {authUser.label}
                </span>
                <button onClick={() => setView("erp")} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer">My ERP</button>
                <button onClick={() => setView("idcards")} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-violet-50 hover:bg-violet-100 text-violet-800 cursor-pointer">ID Cards</button>
                <button onClick={handleLogout} className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer">Logout</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {dbError && (
        <div className="max-w-7xl mx-auto px-6 pt-3">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex justify-between">
            <span>{dbError}</span>
            <button onClick={() => setDbError("")} className="underline">Dismiss</button>
          </div>
        </div>
      )}

      {/* ================= 1. HOME / PORTAL VIEW (3 SPLIT WING LOGINS) ================= */}
      {view === "portal" && (
        <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-extrabold uppercase tracking-widest">
              JMCT Group of Institutions • Nashik
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Select Your Institution ERP Login
            </h1>
            <p className="text-sm text-slate-600">
              Teeno sections ka alag-alag login aur completely isolated ERP workspace hai. Jis wing me login karenge, usi wing ka data aur operations open honge.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {(["School", "Pharmacy", "Polytechnic"] as Wing[]).map((w) => {
              const meta = WING_META[w];
              const count = students.filter((s) => s.wing === w).length;
              return (
                <div key={w} className={`rounded-3xl bg-gradient-to-br ${meta.accentBg} text-white p-7 flex flex-col justify-between space-y-6 shadow-xl`}>
                  <div className="space-y-3">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-white/15 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                      {meta.board} WING • {count} Students
                    </span>
                    <h2 className="text-2xl font-black">{meta.name}</h2>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      Separate Admin, Teacher, Coordinator, Peon, Guard, Parent & Student login strictly for {meta.short}.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => openWingERP(w, "admin")}
                      className={`w-full py-3 rounded-xl font-black text-sm text-white transition cursor-pointer shadow ${meta.buttonBg}`}
                    >
                      Open {w} ERP Login →
                    </button>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                      <button onClick={() => openWingERP(w, "teacher")} className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer">Teacher</button>
                      <button onClick={() => openWingERP(w, "peon")} className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer">Peon</button>
                      <button onClick={() => openWingERP(w, "guard")} className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer">Guard</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ================= 2. DEDICATED WING ERP LOGIN GATE ================= */}
      {view === "erp" && (!authUser || authUser.wing !== activeWing) && (
        <main className="max-w-lg mx-auto px-4 py-12">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className={`inline-block px-2.5 py-0.5 rounded border text-[10px] font-black uppercase ${WING_META[selectedGateWing].badgeBg}`}>
                  {selectedGateWing} Wing ({WING_META[selectedGateWing].board})
                </span>
                <h1 className="text-xl font-black text-slate-900 mt-1">{ROLE_CREDENTIALS[gateRole].title}</h1>
                <p className="text-xs text-slate-500">{ROLE_CREDENTIALS[gateRole].subtitle}</p>
              </div>
              <button onClick={() => setView("portal")} className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer">← Change Wing</button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["admin", "teacher", "coordinator", "peon", "guard", "parent", "student"] as AccountRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSelectGateRole(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold capitalize cursor-pointer transition ${gateRole === r ? `${WING_META[selectedGateWing].buttonBg} text-white` : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >
                  {r}
                </button>
              ))}
            </div>

            {gateError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                ⚠️ {gateError}
              </div>
            )}

            <form onSubmit={handleRoleGateSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700">{ROLE_CREDENTIALS[gateRole].idLabel}</label>
                <input
                  required
                  type="text"
                  value={gateIdentifier}
                  onChange={(e) => setGateIdentifier(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">
                  {gateRole === "coordinator" ? "Coordinator Passcode" : "Password"}
                </label>
                <input
                  required
                  type="password"
                  value={gatePassword}
                  onChange={(e) => setGatePassword(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                />
              </div>
              <button
                type="submit"
                className={`w-full py-3 rounded-xl text-white font-black text-sm cursor-pointer transition ${WING_META[selectedGateWing].buttonBg}`}
              >
                Login to {selectedGateWing} {gateRole.toUpperCase()} Desk →
              </button>
            </form>
          </div>
        </main>
      )}

      {/* ================= 3. ISOLATED WING ERP WORKSPACE ================= */}
      {view === "erp" && authUser && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Header & Search */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className={`inline-block px-2.5 py-0.5 rounded border text-[10px] font-black uppercase ${WING_META[activeWing].badgeBg}`}>
                Locked Workspace • {activeWing} Wing ({WING_META[activeWing].board})
              </span>
              <h1 className="text-2xl font-black text-slate-900 mt-1">{WING_META[activeWing].name} — ERP</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search in ${activeWing}...`}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold w-52"
              />
              <button onClick={handleLogout} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold cursor-pointer">
                Switch Wing / Logout
              </button>
            </div>
          </div>

          {/* Module Tabs */}
          <div className="flex flex-wrap gap-2 print:hidden">
            {([
              ["admin", "Admissions & Fees"],
              ["teacher", "Attendance & Q-Upload"],
              ["qbank", "Question Bank"],
              ["timetable", "Timetable"],
              ["homework", "Homework"],
              ["peon", "Peon Duty"],
              ["guard", "Gate Pass"],
              ["inventory", "Inventory"],
              ["hr", "HR & Staff"],
              ["notifications", "Notifications"],
            ] as [RoleTab, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setRoleTab(key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition ${roleTab === key ? `${WING_META[activeWing].buttonBg} text-white border-transparent` : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB: ADMIN (Admissions & Fees for activeWing only) */}
          {roleTab === "admin" && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">{activeWing} Students</p>
                  <p className="text-2xl font-black text-slate-900">{wingStudents.length}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">{activeWing} Fee Collected</p>
                  <p className="text-2xl font-black text-emerald-600">₹{totalCollected.toLocaleString("en-IN")}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">{activeWing} Pending Due</p>
                  <p className="text-2xl font-black text-rose-600">₹{totalPending.toLocaleString("en-IN")}</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleAddStudent} className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                  <h2 className="text-base font-black">+ New {activeWing} Admission</h2>
                  <input required type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Student Full Name" className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <input type="text" value={newCourse} onChange={(e) => setNewCourse(e.target.value)} placeholder={WING_COURSES[activeWing][0]} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <input required type="tel" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="Phone Number" className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <input required type="number" value={newFee} onChange={(e) => setNewFee(e.target.value)} placeholder="Annual Fee (₹)" className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-black text-sm cursor-pointer ${WING_META[activeWing].buttonBg}`}>
                    Add to {activeWing}
                  </button>
                </form>

                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-black text-sm">{activeWing} Fee & Student Ledger ({filteredWingStudents.length})</h2>
                    <div className="flex gap-1 text-xs font-bold">
                      {(["All", "Due", "Paid"] as FeeFilter[]).map((f) => (
                        <button key={f} onClick={() => setFeeFilter(f)} className={`px-2.5 py-1 rounded-lg cursor-pointer ${feeFilter === f ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{f}</button>
                      ))}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase">
                        <tr>
                          <th className="p-3">Roll ID</th>
                          <th className="p-3">Name</th>
                          <th className="p-3">Fee Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredWingStudents.map((s) => {
                          const due = Math.max(0, s.totalFee - s.paidFee);
                          return (
                            <tr key={s.id}>
                              <td className="p-3 font-mono font-bold text-indigo-700">{s.id}</td>
                              <td className="p-3">
                                <div className="font-bold text-slate-900">{s.name}</div>
                                <div className="text-slate-500">{s.course}</div>
                              </td>
                              <td className="p-3 font-bold">
                                ₹{s.paidFee.toLocaleString("en-IN")} / ₹{s.totalFee.toLocaleString("en-IN")}
                              </td>
                              <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                {due > 0 && (
                                  <button onClick={() => { setPayingStudent(s); setPayAmount(String(due)); }} className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-extrabold cursor-pointer">
                                    Pay ₹{due}
                                  </button>
                                )}
                                <button onClick={() => setReceiptStudent(s)} className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">Receipt</button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TEACHER (Attendance & Question Upload for activeWing only) */}
          {roleTab === "teacher" && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-black text-sm">{activeWing} Daily Attendance ({wingStudents.length})</h2>
                  <select value={teacherClass} onChange={(e) => setTeacherClass(e.target.value)} className="px-2.5 py-1 rounded-lg bg-slate-50 border text-xs font-bold">
                    {WING_COURSES[activeWing].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="divide-y divide-slate-100">
                  {wingStudents.map((s) => (
                    <div key={s.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-mono font-bold text-indigo-700 mr-2">{s.id}</span>
                        <strong className="text-slate-900">{s.name}</strong>
                        <p className="text-slate-500">{s.course} • {s.presentDays}/{s.totalDays} days</p>
                      </div>
                      <div className="flex gap-1.5">
                        <button onClick={() => markAttendance(s.id, "Present")} className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${s.todayStatus === "Present" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"}`}>Present</button>
                        <button onClick={() => markAttendance(s.id, "Absent")} className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${s.todayStatus === "Absent" ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-700"}`}>Absent</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleUploadQuestion} className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">Upload Question ({activeWing})</h2>
                {uploadNotice && <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg font-bold">{uploadNotice}</div>}
                <input required type="text" value={uploadSubject} onChange={(e) => setUploadSubject(e.target.value)} placeholder="Subject" className="w-full px-3 py-2 rounded-xl bg-slate-50 border" />
                <input type="text" value={uploadUnit} onChange={(e) => setUploadUnit(e.target.value)} placeholder="Unit / Topic" className="w-full px-3 py-2 rounded-xl bg-slate-50 border" />
                <input required type="number" value={uploadMarks} onChange={(e) => setUploadMarks(e.target.value)} placeholder="Marks" className="w-full px-3 py-2 rounded-xl bg-slate-50 border" />
                <textarea required rows={3} value={uploadQuestionText} onChange={(e) => setUploadQuestionText(e.target.value)} placeholder="Enter question..." className="w-full px-3 py-2 rounded-xl bg-slate-50 border" />
                <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Upload to {activeWing} Q-Bank</button>
              </form>
            </div>
          )}

          {/* TAB: QUESTION BANK */}
          {roleTab === "qbank" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              {!hasCoordinatorPermission && authUser.role !== "admin" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (coordPasscodeInput.trim() === COORDINATOR_PASSCODE) {
                      setHasCoordinatorPermission(true);
                      setCoordAuthError("");
                    } else setCoordAuthError("Invalid Coordinator Code (Use COORD2026)");
                  }}
                  className="max-w-sm mx-auto space-y-3 py-6"
                >
                  <h2 className="font-black text-base text-center">Coordinator Passcode Required</h2>
                  {coordAuthError && <p className="text-xs text-rose-600 font-bold text-center">{coordAuthError}</p>}
                  <input type="password" value={coordPasscodeInput} onChange={(e) => setCoordPasscodeInput(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="COORD2026" />
                  <button type="submit" className={`w-full py-2 rounded-xl text-white font-black text-xs cursor-pointer ${WING_META[activeWing].buttonBg}`}>Unlock {activeWing} Q-Bank</button>
                </form>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <h2 className="font-black text-base">{activeWing} Question Bank ({wingQuestions.length})</h2>
                    <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer">Print Paper</button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {wingQuestions.map((q) => (
                      <div key={q.id} className="py-3 text-xs space-y-1">
                        <div className="flex justify-between font-bold text-indigo-700">
                          <span>{q.className} • {q.subject} ({q.unit})</span>
                          <span>{q.marks} Marks</span>
                        </div>
                        <p className="font-semibold text-slate-900">{q.questionText}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB: TIMETABLE */}
          {roleTab === "timetable" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddTimetable} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ Add {activeWing} Period</h2>
                <select value={ttDay} onChange={(e) => setTtDay(e.target.value)} className="w-full p-2 border rounded-xl">{DAYS_OF_WEEK.map((d) => <option key={d}>{d}</option>)}</select>
                <input required value={ttTiming} onChange={(e) => setTtTiming(e.target.value)} placeholder="Time Slot" className="w-full p-2 border rounded-xl" />
                <input required value={ttSubject} onChange={(e) => setTtSubject(e.target.value)} placeholder="Subject" className="w-full p-2 border rounded-xl" />
                <input value={ttFaculty} onChange={(e) => setTtFaculty(e.target.value)} placeholder="Faculty Name" className="w-full p-2 border rounded-xl" />
                <input value={ttRoom} onChange={(e) => setTtRoom(e.target.value)} placeholder="Room / Lab" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Add Slot</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingTimetable.map((t) => (
                  <div key={t.id} className="p-4 flex justify-between text-xs">
                    <div>
                      <p className="font-black text-slate-900">{t.subject}</p>
                      <p className="text-slate-500">{t.day} • {t.timing} • {t.roomOrLab} • {t.faculty}</p>
                    </div>
                    <span className="font-bold text-indigo-700">{t.className}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: HOMEWORK */}
          {roleTab === "homework" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddHomework} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ Assign {activeWing} Homework</h2>
                <input required value={hwSubject} onChange={(e) => setHwSubject(e.target.value)} placeholder="Subject" className="w-full p-2 border rounded-xl" />
                <textarea required value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder="Task details..." className="w-full p-2 border rounded-xl" />
                <input type="date" value={hwDueDate} onChange={(e) => setHwDueDate(e.target.value)} className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Publish</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingHomework.map((h) => (
                  <div key={h.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-black text-slate-900">{h.title}</p>
                      <p className="text-slate-500">{h.subject} • Due: {h.dueDate}</p>
                    </div>
                    <button onClick={() => setHomeworkList((prev) => prev.map((x) => (x.id === h.id ? { ...x, completed: !x.completed } : x)))} className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${h.completed ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"}`}>
                      {h.completed ? "Completed" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PEON DUTY */}
          {roleTab === "peon" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddPeonTask} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ Assign {activeWing} Peon Duty</h2>
                <input required value={peonStaff} onChange={(e) => setPeonStaff(e.target.value)} placeholder="Staff Name" className="w-full p-2 border rounded-xl" />
                <input value={peonZone} onChange={(e) => setPeonZone(e.target.value)} placeholder="Zone / Floor" className="w-full p-2 border rounded-xl" />
                <input required value={peonTaskText} onChange={(e) => setPeonTaskText(e.target.value)} placeholder="Duty Instructions" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Add Duty</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingPeonTasks.map((t) => (
                  <div key={t.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-black text-slate-900">{t.locationTask}</p>
                      <p className="text-slate-500">{t.staffName} • {t.zone}</p>
                    </div>
                    <button onClick={() => setPeonTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${t.done ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"}`}>
                      {t.done ? "Done" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: GATE PASS */}
          {roleTab === "guard" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddGatePass} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ {activeWing} Gate Pass</h2>
                <input required value={visitorName} onChange={(e) => setVisitorName(e.target.value)} placeholder="Visitor Name" className="w-full p-2 border rounded-xl" />
                <select value={visitorRole} onChange={(e) => setVisitorRole(e.target.value as GatePass["roleType"])} className="w-full p-2 border rounded-xl">
                  <option>Parent</option><option>Student</option><option>Vendor</option><option>Visitor</option>
                </select>
                <input value={visitorPurpose} onChange={(e) => setVisitorPurpose(e.target.value)} placeholder="Purpose" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Log Entry</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingGatePasses.map((g) => (
                  <div key={g.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-black text-slate-900">{g.visitorName} ({g.roleType})</p>
                      <p className="text-slate-500">{g.purpose} • {g.time}</p>
                    </div>
                    <button onClick={() => setGatePasses((prev) => prev.map((x) => (x.id === g.id ? { ...x, status: x.status === "Inside" ? "Exited" : "Inside" } : x)))} className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${g.status === "Inside" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                      {g.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: INVENTORY */}
          {roleTab === "inventory" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddInventory} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ Add {activeWing} Stock</h2>
                <input required value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="Item Name" className="w-full p-2 border rounded-xl" />
                <input value={invCategory} onChange={(e) => setInvCategory(e.target.value)} placeholder="Category" className="w-full p-2 border rounded-xl" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={invQty} onChange={(e) => setInvQty(e.target.value)} placeholder="Qty" className="w-full p-2 border rounded-xl" />
                  <input value={invUnit} onChange={(e) => setInvUnit(e.target.value)} placeholder="Unit" className="w-full p-2 border rounded-xl" />
                </div>
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Save Item</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingInventory.map((i) => (
                  <div key={i.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-black text-slate-900">{i.itemName}</p>
                      <p className="text-slate-500">{i.category} • {i.quantity} {i.unit}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-bold">{i.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: HR & STAFF */}
          {roleTab === "hr" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddHr} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ Add {activeWing} Staff</h2>
                <input required value={hrName} onChange={(e) => setHrName(e.target.value)} placeholder="Staff Name" className="w-full p-2 border rounded-xl" />
                <input required value={hrRoleTitle} onChange={(e) => setHrRoleTitle(e.target.value)} placeholder="Role / Designation" className="w-full p-2 border rounded-xl" />
                <input value={hrPhone} onChange={(e) => setHrPhone(e.target.value)} placeholder="Phone" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Add Staff</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingHrStaff.map((s) => (
                  <div key={s.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-black text-slate-900">{s.name}</p>
                      <p className="text-slate-500">{s.roleTitle} • {s.phone}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: NOTIFICATIONS */}
          {roleTab === "notifications" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddNotice} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h2 className="font-black text-sm">+ {activeWing} Notice</h2>
                <select value={notAudience} onChange={(e) => setNotAudience(e.target.value as CampusNotification["audience"])} className="w-full p-2 border rounded-xl">
                  <option>All</option><option>Students</option><option>Parents</option><option>Faculty & Staff</option>
                </select>
                <input required value={notTitle} onChange={(e) => setNotTitle(e.target.value)} placeholder="Notice Headline" className="w-full p-2 border rounded-xl" />
                <textarea required value={notMessage} onChange={(e) => setNotMessage(e.target.value)} placeholder="Message..." className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Publish Notice</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {wingNotifications.map((n) => (
                  <div key={n.id} className="p-4 text-xs">
                    <p className="font-black text-slate-900">{n.title}</p>
                    <p className="text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      )}

      {/* ================= 4. ID CARDS VIEW (WING-ISOLATED) ================= */}
      {view === "idcards" && authUser && (
        <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-black">{activeWing} Wing ID Cards</h1>
            <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer print:hidden">Print ID Cards</button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {wingStudents.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl border border-slate-300 overflow-hidden shadow-sm">
                <div className={`p-3.5 text-white ${WING_META[s.wing].headerBg}`}>
                  <p className="text-[10px] font-bold text-amber-300 uppercase">JMCT Group • {s.wing} Wing</p>
                  <p className="text-sm font-black">{WING_META[s.wing].name}</p>
                </div>
                <div className="p-4 space-y-1 text-xs">
                  <p className="text-base font-black text-slate-900">{s.name}</p>
                  <p className="font-mono font-bold text-indigo-700">{s.id}</p>
                  <p className="text-slate-600">{s.course}</p>
                  <p className="text-slate-500">Ph: {s.phone}</p>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* PAYMENT MODAL */}
      {payingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form onSubmit={handleConfirmPayment} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-black text-lg">Pay Fee • {payingStudent.name}</h3>
            <input required type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold" />
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as "UPI" | "Card" | "NetBanking")} className="w-full p-2.5 border rounded-xl font-bold">
              <option value="UPI">UPI</option><option value="Card">Card</option><option value="NetBanking">NetBanking</option>
            </select>
            {payMethod === "UPI" && <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@upi" className="w-full p-2.5 border rounded-xl" />}
            <div className="flex gap-2">
              <button type="button" onClick={() => setPayingStudent(null)} className="flex-1 py-2.5 rounded-xl bg-slate-100 font-bold cursor-pointer">Cancel</button>
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-black cursor-pointer">Confirm Pay</button>
            </div>
          </form>
        </div>
      )}

      {/* RECEIPT MODAL */}
      {receiptStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-black text-lg text-center">{WING_META[receiptStudent.wing].name}</h3>
            <p className="text-xs text-center text-slate-500">Official Fee Receipt • {receiptStudent.id}</p>
            <div className="space-y-1.5 text-sm border-y py-3">
              <div className="flex justify-between"><span>Name:</span><strong>{receiptStudent.name}</strong></div>
              <div className="flex justify-between"><span>Course:</span><strong>{receiptStudent.course}</strong></div>
              <div className="flex justify-between"><span>Paid Fee:</span><strong className="text-emerald-600">₹{receiptStudent.paidFee.toLocaleString("en-IN")}</strong></div>
              <div className="flex justify-between"><span>Balance Due:</span><strong className="text-rose-600">₹{Math.max(0, receiptStudent.totalFee - receiptStudent.paidFee).toLocaleString("en-IN")}</strong></div>
            </div>
            <div className="flex gap-2 print:hidden">
              <button onClick={() => window.print()} className="flex-1 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer">Print</button>
              <button onClick={() => setReceiptStudent(null)} className="flex-1 py-2 rounded-xl bg-slate-100 font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}