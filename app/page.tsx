"use client";
import React, { useEffect, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

type Wing = "School" | "Pharmacy" | "Polytechnic";
type DeptKey =
  | "admission"
  | "fees"
  | "attendance"
  | "qbank"
  | "timetable"
  | "homework"
  | "peon"
  | "guard"
  | "inventory"
  | "hr"
  | "notifications";
type PortalMode = "portal" | "login" | "desk";
type FeeFilter = "All" | "Due" | "Paid";

const WING_META: Record<
  Wing,
  {
    name: string;
    short: string;
    board: string;
    prefix: string;
    badgeBg: string;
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
    buttonBg: "bg-sky-700 hover:bg-sky-600",
    headerBg: "bg-[#0F294A]",
  },
  Pharmacy: {
    name: "JMCT College of Pharmacy",
    short: "Pharmacy Wing",
    board: "PCI",
    prefix: "PH",
    badgeBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
    buttonBg: "bg-indigo-700 hover:bg-indigo-600",
    headerBg: "bg-[#312E81]",
  },
  Polytechnic: {
    name: "JMCT Polytechnic College",
    short: "Polytechnic Wing",
    board: "MSBTE",
    prefix: "PO",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
    buttonBg: "bg-amber-700 hover:bg-amber-600",
    headerBg: "bg-[#7C2D12]",
  },
};

const DEPT_CONFIG: Record<
  DeptKey,
  {
    title: string;
    subtitle: string;
    code: string;
    pass: string;
    color: string;
    officer: (w: Wing) => string;
  }
> = {
  admission: {
    title: "Admission Desk",
    subtitle: "New student enrollment & roll ID generation",
    code: "ADM",
    pass: "Adm@2026",
    color: "bg-blue-50 text-blue-800 border-blue-200",
    officer: (w) =>
      w === "School"
        ? "Dr. Meenakshi Deshpande"
        : w === "Pharmacy"
        ? "Dr. Shahzad Ahmed"
        : "Prof. Abdul Hameed",
  },
  fees: {
    title: "Fee & Accounts Desk",
    subtitle: "Fee collection ledger, pending dues & receipts",
    code: "FEE",
    pass: "Fee@2026",
    color: "bg-emerald-50 text-emerald-800 border-emerald-200",
    officer: (w) =>
      w === "School"
        ? "Mr. Kiran Sawant (Accounts)"
        : w === "Pharmacy"
        ? "Mrs. Snehal More (Accounts)"
        : "Mr. Imran Shaikh (Accounts)",
  },
  attendance: {
    title: "Attendance Desk",
    subtitle: "Daily roll call, Present/Absent marking & %",
    code: "ATT",
    pass: "Att@2026",
    color: "bg-violet-50 text-violet-800 border-violet-200",
    officer: (w) =>
      w === "School"
        ? "Mrs. Archana Joshi"
        : w === "Pharmacy"
        ? "Dr. Priya Gokhale"
        : "Prof. Rajesh Deshmukh",
  },
  qbank: {
    title: "Question Bank & Paper",
    subtitle: "Upload Word/PDF & auto-generate printable paper",
    code: "QBK",
    pass: "COORD2026",
    color: "bg-indigo-50 text-indigo-800 border-indigo-200",
    officer: (w) =>
      w === "School"
        ? "Prof. Nitin Kulkarni"
        : w === "Pharmacy"
        ? "Prof. Vandana Nair"
        : "Prof. Sameer Shaikh",
  },
  timetable: {
    title: "Timetable Desk",
    subtitle: "Class periods, labs & faculty schedule",
    code: "TTB",
    pass: "Tim@2026",
    color: "bg-cyan-50 text-cyan-800 border-cyan-200",
    officer: (w) =>
      w === "School"
        ? "Mrs. Archana Joshi"
        : w === "Pharmacy"
        ? "Dr. Priya Gokhale"
        : "Prof. Rajesh Deshmukh",
  },
  homework: {
    title: "Homework Desk",
    subtitle: "Daily assignments & completion tracking",
    code: "HWK",
    pass: "Hwk@2026",
    color: "bg-amber-50 text-amber-800 border-amber-200",
    officer: (w) =>
      w === "School"
        ? "Mrs. Archana Joshi"
        : w === "Pharmacy"
        ? "Dr. Priya Gokhale"
        : "Prof. Rajesh Deshmukh",
  },
  peon: {
    title: "Peon Duty Desk",
    subtitle: "Cleaning, lab setup, water & bell sign-off",
    code: "PEO",
    pass: "Peo@2026",
    color: "bg-orange-50 text-orange-800 border-orange-200",
    officer: (w) =>
      w === "School"
        ? "Ramesh Shinde"
        : w === "Pharmacy"
        ? "Sunita Pawar"
        : "Vikas More",
  },
  guard: {
    title: "Security & Gate Pass",
    subtitle: "Visitor, parent & vendor entry/exit log",
    code: "GRD",
    pass: "Grd@2026",
    color: "bg-rose-50 text-rose-800 border-rose-200",
    officer: (w) =>
      w === "School"
        ? "Sanjay Gaikwad"
        : w === "Pharmacy"
        ? "Manoj Patil"
        : "Subhash Mane",
  },
  inventory: {
    title: "Inventory & Stock",
    subtitle: "Lab glassware, IT assets & stationery",
    code: "INV",
    pass: "Inv@2026",
    color: "bg-teal-50 text-teal-800 border-teal-200",
    officer: (w) =>
      w === "School"
        ? "Mr. Rakesh Shinde"
        : w === "Pharmacy"
        ? "Mr. Ajay Joshi"
        : "Mr. Nilesh Pawar",
  },
  hr: {
    title: "HR & Staff Desk",
    subtitle: "Staff directory, shifts & duty status",
    code: "HRD",
    pass: "Hrd@2026",
    color: "bg-slate-100 text-slate-800 border-slate-300",
    officer: (w) =>
      w === "School"
        ? "Dr. Meenakshi Deshpande"
        : w === "Pharmacy"
        ? "Dr. Shahzad Ahmed"
        : "Prof. Abdul Hameed",
  },
  notifications: {
    title: "Notices & Alerts",
    subtitle: "Publish circulars for students & parents",
    code: "NOT",
    pass: "Not@2026",
    color: "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200",
    officer: (w) => `Office Desk (${w})`,
  },
};

const ALL_DEPTS = Object.keys(DEPT_CONFIG) as DeptKey[];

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
  guardName: string;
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
  title: string;
  message: string;
  dateLabel: string;
}

interface DeptSession {
  wing: Wing;
  dept: DeptKey;
  loginId: string;
  officerName: string;
}

const STORAGE_KEYS = {
  peon: "jmct_dept_peon_v2",
  gate: "jmct_dept_gate_v2",
  qbank: "jmct_dept_qbank_v2",
  timetable: "jmct_dept_tt_v2",
  homework: "jmct_dept_hw_v2",
  inventory: "jmct_dept_inv_v2",
  hr: "jmct_dept_hr_v2",
  notifications: "jmct_dept_not_v2",
  session: "jmct_dept_session_v2",
};

const WING_COURSES: Record<Wing, string[]> = {
  School: ["Grade 10 - A (CBSE)", "Grade 9 - B (CBSE)", "Grade 8 - A (CBSE)"],
  Pharmacy: ["B.Pharm Sem-IV (PCI)", "B.Pharm FY (PCI)", "D.Pharm FY (PCI)"],
  Polytechnic: [
    "Diploma Computer SY (MSBTE)",
    "Diploma Mechanical TY (MSBTE)",
    "Diploma Civil FY (MSBTE)",
  ],
};

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const INITIAL_STUDENTS: Student[] = [
  { id: "JMCT-SC-101", name: "Aarav Deshmukh", wing: "School", course: "Grade 10 - A (CBSE)", phone: "9823011223", presentDays: 94, totalDays: 100, totalFee: 45000, paidFee: 45000, todayStatus: "Present" },
  { id: "JMCT-SC-105", name: "Ananya Joshi", wing: "School", course: "Grade 10 - A (CBSE)", phone: "9823019988", presentDays: 88, totalDays: 100, totalFee: 45000, paidFee: 30000, todayStatus: "Present" },
  { id: "JMCT-PH-204", name: "Sneha Kulkarni", wing: "Pharmacy", course: "B.Pharm Sem-IV (PCI)", phone: "9850144556", presentDays: 68, totalDays: 100, totalFee: 85000, paidFee: 60000, todayStatus: "Absent" },
  { id: "JMCT-PH-211", name: "Zoya Shaikh", wing: "Pharmacy", course: "D.Pharm FY (PCI)", phone: "9922334455", presentDays: 91, totalDays: 100, totalFee: 70000, paidFee: 70000, todayStatus: "Present" },
  { id: "JMCT-PO-309", name: "Rohan Patil", wing: "Polytechnic", course: "Diploma Computer SY (MSBTE)", phone: "9765432109", presentDays: 82, totalDays: 100, totalFee: 55000, paidFee: 40000, todayStatus: "Present" },
  { id: "JMCT-PO-315", name: "Omkar Jadhav", wing: "Polytechnic", course: "Diploma Mechanical TY (MSBTE)", phone: "9011223344", presentDays: 71, totalDays: 100, totalFee: 55000, paidFee: 30000, todayStatus: "Unmarked" },
];

const INITIAL_PEON_TASKS: PeonTask[] = [
  { id: "PT-101", staffName: "Ramesh Shinde", wing: "School", zone: "Block A • Floors 1–2", locationTask: "Morning Assembly Bell & Classroom Sanitization", shift: "07:30 AM – 03:30 PM", done: true },
  { id: "PT-201", staffName: "Sunita Pawar", wing: "Pharmacy", zone: "Pharmacy Lab 02", locationTask: "Glassware Cleaning & Sink Check", shift: "08:00 AM – 04:00 PM", done: false },
  { id: "PT-301", staffName: "Vikas More", wing: "Polytechnic", zone: "Computer Lab 01", locationTask: "Lab Keys Dispatch & UPS Check", shift: "08:15 AM – 04:15 PM", done: true },
];

const INITIAL_GATE_PASSES: GatePass[] = [
  { id: "GP-101", visitorName: "Mrs. Kavita Deshmukh", guardName: "Sanjay Gaikwad", roleType: "Parent", wing: "School", purpose: "Fee Receipt Check", time: "09:15 AM", status: "Inside" },
  { id: "GP-201", visitorName: "MedSupply Traders", guardName: "Manoj Patil", roleType: "Vendor", wing: "Pharmacy", purpose: "Lab Reagents Delivery", time: "11:05 AM", status: "Inside" },
  { id: "GP-301", visitorName: "Rohan Patil", guardName: "Subhash Mane", roleType: "Student", wing: "Polytechnic", purpose: "Equipment Return", time: "11:40 AM", status: "Exited" },
];

const INITIAL_QUESTIONS: QuestionItem[] = [
  { id: "Q-101", wing: "School", className: "Grade 10 - A (CBSE)", academicYear: "2026-27", uploadedBy: "Mrs. Archana Joshi", subject: "Mathematics", unit: "Quadratic Equations", marks: 4, questionText: "Determine the nature of roots of 2x² - 4x + 3 = 0." },
  { id: "Q-201", wing: "Pharmacy", className: "B.Pharm Sem-IV (PCI)", academicYear: "2026-27", uploadedBy: "Dr. Priya Gokhale", subject: "Pharmacology", unit: "ANS", marks: 5, questionText: "Classify cholinergic drugs and explain clinical uses of neostigmine." },
  { id: "Q-301", wing: "Polytechnic", className: "Diploma Computer SY (MSBTE)", academicYear: "2026-27", uploadedBy: "Prof. Rajesh Deshmukh", subject: "DBMS", unit: "Normalization", marks: 6, questionText: "Explain 1NF, 2NF, and 3NF with examples." },
];

const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: "TT-101", wing: "School", className: "Grade 10 - A (CBSE)", day: "Monday", timing: "08:30 AM – 09:20 AM", subject: "Mathematics", faculty: "Mrs. Archana Joshi", roomOrLab: "Room 102" },
  { id: "TT-201", wing: "Pharmacy", className: "B.Pharm Sem-IV (PCI)", day: "Monday", timing: "10:00 AM – 12:00 PM", subject: "Pharmaceutics Practical", faculty: "Dr. Priya Gokhale", roomOrLab: "Lab 02" },
  { id: "TT-301", wing: "Polytechnic", className: "Diploma Computer SY (MSBTE)", day: "Tuesday", timing: "11:00 AM – 01:00 PM", subject: "DBMS Lab", faculty: "Prof. Rajesh Deshmukh", roomOrLab: "Computer Lab 01" },
];

const INITIAL_HOMEWORK: HomeworkItem[] = [
  { id: "HW-101", wing: "School", className: "Grade 10 - A (CBSE)", subject: "Mathematics", title: "Solve NCERT Exercise 4.3 (Q1–Q8)", dueDate: "2026-12-22", assignedBy: "Mrs. Archana Joshi", completed: false },
  { id: "HW-201", wing: "Pharmacy", className: "B.Pharm Sem-IV (PCI)", subject: "Pharmacology", title: "Prepare Cholinergic Drug Chart", dueDate: "2026-12-23", assignedBy: "Dr. Priya Gokhale", completed: true },
  { id: "HW-301", wing: "Polytechnic", className: "Diploma Computer SY (MSBTE)", subject: "DBMS", title: "Write ER-to-3NF SQL Queries", dueDate: "2026-12-22", assignedBy: "Prof. Rajesh Deshmukh", completed: false },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: "INV-101", wing: "School", itemName: "Whiteboard Markers & Dusters", category: "Stationery", quantity: 12, unit: "Boxes", status: "Available" },
  { id: "INV-201", wing: "Pharmacy", itemName: "Borosilicate Beakers (250 ml)", category: "Lab Glassware", quantity: 48, unit: "Units", status: "Available" },
  { id: "INV-301", wing: "Polytechnic", itemName: "Desktop Workstations", category: "IT Assets", quantity: 30, unit: "Systems", status: "Available" },
];

const INITIAL_HR_STAFF: StaffRecord[] = [
  { id: "HR-101", name: "Dr. Meenakshi Deshpande", roleTitle: "Principal", wing: "School", shift: "08:00 AM – 03:30 PM", phone: "9823051100", status: "On Duty" },
  { id: "HR-201", name: "Dr. Shahzad Ahmed", roleTitle: "Principal", wing: "Pharmacy", shift: "09:00 AM – 05:00 PM", phone: "9850151100", status: "On Duty" },
  { id: "HR-301", name: "Prof. Abdul Hameed", roleTitle: "Principal", wing: "Polytechnic", shift: "09:00 AM – 05:00 PM", phone: "9765451200", status: "On Duty" },
];

const INITIAL_NOTIFICATIONS: CampusNotification[] = [
  { id: "NOT-101", wing: "School", audience: "Parents", title: "CBSE Unit Test Schedule", message: "Grade 10 Unit Test starts next Monday.", dateLabel: "Dec 2026" },
  { id: "NOT-201", wing: "Pharmacy", audience: "Students", title: "75% Attendance Notice", message: "Students below 75% must meet HOD.", dateLabel: "Dec 2026" },
  { id: "NOT-301", wing: "Polytechnic", audience: "Faculty & Staff", title: "MSBTE Question Upload", message: "Submit sessional questions by Friday.", dateLabel: "Dec 2026" },
];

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

export default function JMCTCampusERP() {
  const supabase = getSupabase();

  const [view, setView] = useState<PortalMode>("portal");
  const [selectedWing, setSelectedWing] = useState<Wing>("School");
  const [selectedDept, setSelectedDept] = useState<DeptKey>("admission");
  const [session, setSession] = useState<DeptSession | null>(null);

  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [peonTasks, setPeonTasks] = useState<PeonTask[]>(() => readStorage(STORAGE_KEYS.peon, INITIAL_PEON_TASKS));
  const [gatePasses, setGatePasses] = useState<GatePass[]>(() => readStorage(STORAGE_KEYS.gate, INITIAL_GATE_PASSES));
  const [questions, setQuestions] = useState<QuestionItem[]>(() => readStorage(STORAGE_KEYS.qbank, INITIAL_QUESTIONS));
  const [timetables, setTimetables] = useState<TimetableSlot[]>(() => readStorage(STORAGE_KEYS.timetable, INITIAL_TIMETABLE));
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(() => readStorage(STORAGE_KEYS.homework, INITIAL_HOMEWORK));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => readStorage(STORAGE_KEYS.inventory, INITIAL_INVENTORY));
  const [hrStaff, setHrStaff] = useState<StaffRecord[]>(() => readStorage(STORAGE_KEYS.hr, INITIAL_HR_STAFF));
  const [notices, setNotices] = useState<CampusNotification[]>(() => readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS));

  // Fee Modals
  const [feeFilter, setFeeFilter] = useState<FeeFilter>("All");
  const [payingStudent, setPayingStudent] = useState<Student | null>(null);
  const [payAmount, setPayAmount] = useState("10000");
  const [receiptStudent, setReceiptStudent] = useState<Student | null>(null);

  // Forms
  const [admName, setAdmName] = useState("");
  const [admCourse, setAdmCourse] = useState("");
  const [admPhone, setAdmPhone] = useState("");
  const [admFee, setAdmFee] = useState("50000");

  // Auto Question Paper Generator States
  const [paperTitle, setPaperTitle] = useState("Unit Test / Sessional Examination");
  const [paperSubject, setPaperSubject] = useState("");
  const [paperDuration, setPaperDuration] = useState("2 Hours");
  const [paperTotalMarks, setPaperTotalMarks] = useState("40");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [extractingFile, setExtractingFile] = useState(false);
  const [generatedPaper, setGeneratedPaper] = useState<QuestionItem[] | null>(null);
  const [qBankUploadMsg, setQBankUploadMsg] = useState("");

  // Timetable, HW, Peon, Guard, Inventory, HR, Notice States
  const [ttDay, setTtDay] = useState("Monday");
  const [ttTime, setTtTime] = useState("09:00 AM – 10:00 AM");
  const [ttSub, setTtSub] = useState("");
  const [ttRoom, setTtRoom] = useState("Room 101");

  const [hwSub, setHwSub] = useState("");
  const [hwTitle, setHwTitle] = useState("");
  const [hwDate, setHwDate] = useState("2026-12-25");

  const [peonZone, setPeonZone] = useState("");
  const [peonWork, setPeonWork] = useState("");

  const [visName, setVisName] = useState("");
  const [visRole, setVisRole] = useState<GatePass["roleType"]>("Parent");
  const [visPurpose, setVisPurpose] = useState("");

  const [invName, setInvName] = useState("");
  const [invQty, setInvQty] = useState("10");
  const [invUnit, setInvUnit] = useState("Units");

  const [hrName, setHrName] = useState("");
  const [hrRole, setHrRole] = useState("");
  const [hrPhone, setHrPhone] = useState("");

  const [notTitle, setNotTitle] = useState("");
  const [notMsg, setNotMsg] = useState("");
  const [notAud, setNotAud] = useState<CampusNotification["audience"]>("All");

  // Restore Session & LocalStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.session);
      if (saved) {
        const parsed = JSON.parse(saved) as DeptSession;
        if (parsed.wing && parsed.dept) {
          setSession(parsed);
          setSelectedWing(parsed.wing);
          setSelectedDept(parsed.dept);
          setView("desk");
        }
      }
    } catch {}
  }, []);

  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.peon, JSON.stringify(peonTasks)); } catch {} }, [peonTasks]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.gate, JSON.stringify(gatePasses)); } catch {} }, [gatePasses]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.qbank, JSON.stringify(questions)); } catch {} }, [questions]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.timetable, JSON.stringify(timetables)); } catch {} }, [timetables]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.homework, JSON.stringify(homeworks)); } catch {} }, [homeworks]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory)); } catch {} }, [inventory]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.hr, JSON.stringify(hrStaff)); } catch {} }, [hrStaff]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notices)); } catch {} }, [notices]);

  const openDeptLogin = (wing: Wing, dept: DeptKey) => {
    setSelectedWing(wing);
    setSelectedDept(dept);
    setLoginId(`${DEPT_CONFIG[dept].code}-${WING_META[wing].prefix}-01`);
    setLoginPass(DEPT_CONFIG[dept].pass);
    setLoginError("");
    setView("login");
  };

  const handleDeptLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedId = `${DEPT_CONFIG[selectedDept].code}-${WING_META[selectedWing].prefix}-01`;
    const expectedPass = DEPT_CONFIG[selectedDept].pass;
    if (
      loginId.trim().toUpperCase() !== expectedId ||
      loginPass.trim() !== expectedPass
    ) {
      setLoginError(`Galat ID ya Password! (${expectedId} / ${expectedPass})`);
      return;
    }
    const newSession: DeptSession = {
      wing: selectedWing,
      dept: selectedDept,
      loginId: expectedId,
      officerName: DEPT_CONFIG[selectedDept].officer(selectedWing),
    };
    setSession(newSession);
    try {
      window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(newSession));
    } catch {}
    setView("desk");
  };

  const handleLogout = () => {
    setSession(null);
    setGeneratedPaper(null);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } catch {}
    setView("portal");
  };

  const activeWing: Wing = session ? session.wing : selectedWing;
  const wingStudents = students.filter((s) => s.wing === activeWing);

  // Handlers
  const handleAddAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `JMCT-${WING_META[activeWing].prefix}-${Math.floor(400 + Math.random() * 500)}`;
    const newStudent: Student = {
      id,
      name: admName,
      wing: activeWing,
      course: admCourse || WING_COURSES[activeWing][0],
      phone: admPhone,
      presentDays: 1,
      totalDays: 1,
      totalFee: Number(admFee) || 50000,
      paidFee: 0,
      todayStatus: "Present",
    };
    if (supabase) {
      await supabase.from("students").insert({
        id: newStudent.id,
        name: newStudent.name,
        wing: newStudent.wing,
        course: newStudent.course,
        phone: newStudent.phone,
        present_days: 1,
        total_days: 1,
        total_fee: newStudent.totalFee,
        paid_fee: 0,
        today_status: "Present",
      });
    }
    setStudents((prev) => [newStudent, ...prev]);
    setAdmName("");
    setAdmCourse("");
    setAdmPhone("");
  };

  const markAttendance = (id: string, status: "Present" | "Absent") => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        let presentDays = s.presentDays;
        let totalDays = s.totalDays;
        if (s.todayStatus === "Unmarked") {
          totalDays += 1;
          if (status === "Present") presentDays += 1;
        } else if (status === "Present" && s.todayStatus !== "Present") {
          presentDays += 1;
        } else if (status === "Absent" && s.todayStatus === "Present") {
          presentDays = Math.max(0, presentDays - 1);
        }
        return { ...s, todayStatus: status, presentDays, totalDays };
      })
    );
  };

  const handlePayFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingStudent) return;
    const due = Math.max(0, payingStudent.totalFee - payingStudent.paidFee);
    const amt = Math.min(due, Math.max(1, Number(payAmount) || 0));
    const updated = { ...payingStudent, paidFee: payingStudent.paidFee + amt };
    setStudents((prev) => prev.map((s) => (s.id === payingStudent.id ? updated : s)));
    setPayingStudent(null);
    setReceiptStudent(updated);
  };

  // Word / PDF Upload & Auto Extract Questions
  const handleQBankFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setExtractingFile(true);
    setQBankUploadMsg("");

    try {
      let rawText = "";
      const lowerName = file.name.toLowerCase();

      if (lowerName.endsWith(".docx")) {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        rawText = result.value;
      } else if (lowerName.endsWith(".txt")) {
        rawText = await file.text();
      } else if (lowerName.endsWith(".pdf")) {
        const arrayBuffer = await file.arrayBuffer();
        const decoder = new TextDecoder("latin1");
        const content = decoder.decode(arrayBuffer);
        const matches = content.match(/\(([^()]{15,300})\)/g) || [];
        rawText = matches.map((m) => m.slice(1, -1)).join("\n");
        if (!rawText.trim()) {
          setQBankUploadMsg("Note: Yeh scanned PDF hai. Kripya Word (.docx) ya text PDF upload karein.");
          setExtractingFile(false);
          return;
        }
      } else {
        setQBankUploadMsg("Sirf .docx (Word), .pdf, ya .txt file upload karein.");
        setExtractingFile(false);
        return;
      }

      const lines = rawText
        .split(/\r?\n+/)
        .map((l) => l.replace(/^\d+[\.\)]\s*/, "").trim())
        .filter((l) => l.length >= 10);

      if (lines.length === 0) {
        setQBankUploadMsg("File me koi clear question text nahi mila.");
        setExtractingFile(false);
        return;
      }

      const newItems: QuestionItem[] = lines.map((qLine, idx) => {
        const marksMatch = qLine.match(/[\(\[](\d+)\s*(?:m|marks?)?[\)\]]/i);
        const detectedMarks = marksMatch ? Number(marksMatch[1]) : 5;
        return {
          id: `Q-UP-${Date.now()}-${idx}`,
          wing: activeWing,
          className: WING_COURSES[activeWing][0],
          academicYear: "2026-27",
          uploadedBy: DEPT_CONFIG.qbank.officer(activeWing),
          subject: paperSubject.trim() || "General",
          unit: `File: ${file.name}`,
          marks: detectedMarks,
          questionText: qLine,
        };
      });

      setQuestions((prev) => [...newItems, ...prev]);
      setQBankUploadMsg(`✅ ${file.name} se ${newItems.length} questions extract aur save ho gaye!`);
    } catch {
      setQBankUploadMsg("File read karne me error aaya. Terminal me 'npm install mammoth' check karein.");
    } finally {
      setExtractingFile(false);
      e.target.value = "";
    }
  };

  const handleAutoGeneratePaper = () => {
    const targetMarks = Math.max(5, Number(paperTotalMarks) || 40);
    const pool = questions.filter((q) => {
      if (q.wing !== activeWing) return false;
      if (
        paperSubject.trim() &&
        !q.subject.toLowerCase().includes(paperSubject.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    if (pool.length === 0) {
      setQBankUploadMsg("Is wing/subject me questions nahi mile. Pehle Word/PDF upload karein.");
      return;
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const picked: QuestionItem[] = [];
    let currentSum = 0;

    for (const q of shuffled) {
      if (currentSum + q.marks <= targetMarks) {
        picked.push(q);
        currentSum += q.marks;
      }
      if (currentSum >= targetMarks) break;
    }

    if (picked.length === 0 && shuffled.length > 0) picked.push(shuffled[0]);
    setGeneratedPaper(picked);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between print:hidden">
        <div
          onClick={() => !session && setView("portal")}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center text-amber-300 font-black ${
              session ? WING_META[session.wing].headerBg : "bg-[#0F294A]"
            }`}
          >
            {session ? session.wing[0] : "J"}
          </div>
          <div>
            <p className="font-black text-sm leading-none">
              {session
                ? `${WING_META[session.wing].name} — ${DEPT_CONFIG[session.dept].title}`
                : "JMCT Campus ERP"}
            </p>
            <p className="text-[10px] font-bold text-slate-500">
              {session
                ? `${session.loginId} • ${session.officerName}`
                : "11 Separate Department Logins per Wing"}
            </p>
          </div>
        </div>
        {session && (
          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold cursor-pointer"
          >
            Logout
          </button>
        )}
      </header>

      {/* ================= 1. PORTAL VIEW ================= */}
      {view === "portal" && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-black text-slate-900">
              Department-Wise Isolated ERP Logins
            </h1>
            <p className="text-sm text-slate-600">
              Pehle Wing chunein, phir jis department me kaam karna hai uske alag login par click karein.
            </p>
          </div>

          <div className="flex justify-center gap-2">
            {(["School", "Pharmacy", "Polytechnic"] as Wing[]).map((w) => (
              <button
                key={w}
                onClick={() => setSelectedWing(w)}
                className={`px-5 py-2.5 rounded-xl text-sm font-black border cursor-pointer transition ${
                  selectedWing === w
                    ? `${WING_META[w].buttonBg} text-white border-transparent shadow`
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {w} ({WING_META[w].board})
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_DEPTS.map((deptKey) => {
              const d = DEPT_CONFIG[deptKey];
              const demoId = `${d.code}-${WING_META[selectedWing].prefix}-01`;
              return (
                <div
                  key={deptKey}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md transition"
                >
                  <div className="space-y-2">
                    <span className={`inline-block px-2.5 py-0.5 rounded-lg border text-[10px] font-black uppercase ${d.color}`}>
                      {selectedWing} • {d.code}
                    </span>
                    <h2 className="text-lg font-black text-slate-900">{d.title}</h2>
                    <p className="text-xs text-slate-500">{d.subtitle}</p>
                    <p className="text-[11px] font-mono bg-slate-50 p-2 rounded-lg border border-slate-100 text-slate-700">
                      ID: <strong>{demoId}</strong> | Pass: <strong>{d.pass}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => openDeptLogin(selectedWing, deptKey)}
                    className={`w-full py-2.5 rounded-xl text-white font-black text-xs cursor-pointer ${WING_META[selectedWing].buttonBg}`}
                  >
                    Open {d.title} Login →
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ================= 2. LOGIN SCREEN ================= */}
      {view === "login" && (
        <main className="max-w-md mx-auto px-4 py-14">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-7 space-y-5">
            <div className="border-b border-slate-100 pb-4 flex justify-between items-start">
              <div>
                <span className={`inline-block px-2.5 py-0.5 rounded border text-[10px] font-black uppercase ${DEPT_CONFIG[selectedDept].color}`}>
                  {selectedWing} • {DEPT_CONFIG[selectedDept].code}
                </span>
                <h1 className="text-2xl font-black text-slate-900 mt-1">
                  {DEPT_CONFIG[selectedDept].title}
                </h1>
                <p className="text-xs text-slate-500">
                  {DEPT_CONFIG[selectedDept].subtitle}
                </p>
              </div>
              <button
                onClick={() => setView("portal")}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                ← Back
              </button>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                ⚠️ {loginError}
              </div>
            )}

            <form onSubmit={handleDeptLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Department Login ID</label>
                <input
                  required
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Password</label>
                <input
                  required
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                />
              </div>
              <button
                type="submit"
                className={`w-full py-3 rounded-xl text-white font-black text-sm cursor-pointer ${WING_META[selectedWing].buttonBg}`}
              >
                Login to {DEPT_CONFIG[selectedDept].title} →
              </button>
            </form>
          </div>
        </main>
      )}

      {/* ================= 3. ISOLATED DEPARTMENT DESKS ================= */}
      {view === "desk" && session && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* ADMISSION DESK */}
          {session.dept === "admission" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddAdmission}
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3"
              >
                <h2 className="text-lg font-black">+ New {activeWing} Admission</h2>
                <input required value={admName} onChange={(e) => setAdmName(e.target.value)} placeholder="Student Full Name" className="w-full p-2.5 border rounded-xl text-sm" />
                <input value={admCourse} onChange={(e) => setAdmCourse(e.target.value)} placeholder={WING_COURSES[activeWing][0]} className="w-full p-2.5 border rounded-xl text-sm" />
                <input required value={admPhone} onChange={(e) => setAdmPhone(e.target.value)} placeholder="Phone Number" className="w-full p-2.5 border rounded-xl text-sm" />
                <input required type="number" value={admFee} onChange={(e) => setAdmFee(e.target.value)} placeholder="Annual Fee (₹)" className="w-full p-2.5 border rounded-xl text-sm" />
                <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-black text-sm cursor-pointer ${WING_META[activeWing].buttonBg}`}>
                  Confirm Admission
                </button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b font-black text-sm">{activeWing} Enrolled Students ({wingStudents.length})</div>
                <div className="divide-y">
                  {wingStudents.map((s) => (
                    <div key={s.id} className="p-4 flex justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-indigo-700 mr-2">{s.id}</span>
                        <strong className="text-slate-900">{s.name}</strong>
                        <p className="text-slate-500">{s.course} • Ph: {s.phone}</p>
                      </div>
                      <span className="font-bold text-emerald-700">Enrolled</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FEE & ACCOUNTS DESK */}
          {session.dept === "fees" && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="font-black text-base">{activeWing} Fee & Accounts Ledger</h2>
                <div className="flex gap-1 text-xs font-bold">
                  {(["All", "Due", "Paid"] as FeeFilter[]).map((f) => (
                    <button key={f} onClick={() => setFeeFilter(f)} className={`px-3 py-1 rounded-lg cursor-pointer ${feeFilter === f ? "bg-slate-900 text-white" : "bg-slate-100"}`}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="divide-y">
                {wingStudents
                  .filter((s) => {
                    const due = Math.max(0, s.totalFee - s.paidFee);
                    return feeFilter === "All" ? true : feeFilter === "Due" ? due > 0 : due === 0;
                  })
                  .map((s) => {
                    const due = Math.max(0, s.totalFee - s.paidFee);
                    return (
                      <div key={s.id} className="p-4 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-mono font-bold text-indigo-700 mr-2">{s.id}</span>
                          <strong>{s.name}</strong>
                          <p className="text-slate-500">Paid: ₹{s.paidFee.toLocaleString("en-IN")} / ₹{s.totalFee.toLocaleString("en-IN")}</p>
                        </div>
                        <div className="space-x-2">
                          {due > 0 && (
                            <button onClick={() => { setPayingStudent(s); setPayAmount(String(due)); }} className="px-3 py-1.5 rounded-lg bg-amber-400 font-black cursor-pointer">
                              Collect ₹{due}
                            </button>
                          )}
                          <button onClick={() => setReceiptStudent(s)} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">Receipt</button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ATTENDANCE DESK */}
          {session.dept === "attendance" && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b font-black text-base">{activeWing} Daily Attendance ({wingStudents.length})</div>
              <div className="divide-y">
                {wingStudents.map((s) => (
                  <div key={s.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-mono font-bold text-indigo-700 mr-2">{s.id}</span>
                      <strong>{s.name}</strong>
                      <p className="text-slate-500">{s.course} • {s.presentDays}/{s.totalDays} days ({Math.round((s.presentDays / s.totalDays) * 100)}%)</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => markAttendance(s.id, "Present")} className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${s.todayStatus === "Present" ? "bg-emerald-600 text-white" : "bg-slate-100"}`}>Present</button>
                      <button onClick={() => markAttendance(s.id, "Absent")} className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${s.todayStatus === "Absent" ? "bg-rose-600 text-white" : "bg-slate-100"}`}>Absent</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* QUESTION BANK & AUTO PAPER GENERATOR DESK */}
          {session.dept === "qbank" && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-12 gap-6 print:hidden">
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">1. Upload Word / PDF File</h2>
                    <p className="text-xs text-slate-500">
                      Teacher sirf `.docx` (Word) ya `.pdf` upload karengi — system questions khud nikaal kar save kar lega.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={paperSubject}
                    onChange={(e) => setPaperSubject(e.target.value)}
                    placeholder="Subject Name (optional, e.g. Mathematics)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                  />
                  <label className="block border-2 border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 rounded-2xl p-6 text-center cursor-pointer transition">
                    <p className="text-sm font-black text-indigo-900">
                      {extractingFile ? "Reading file..." : "Click to Upload .docx / .pdf"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Har question nayi line me hona chahiye (e.g. `1. Define Osmosis (5 marks)`)
                    </p>
                    <input
                      type="file"
                      accept=".docx,.pdf,.txt"
                      onChange={handleQBankFileUpload}
                      className="hidden"
                    />
                  </label>
                  {uploadedFileName && <p className="text-[11px] font-bold text-slate-600">Last file: {uploadedFileName}</p>}
                  {qBankUploadMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                      {qBankUploadMsg}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">2. Auto-Generate Question Paper</h2>
                    <p className="text-xs text-slate-500">
                      Marks aur exam heading dalein — system apne aap question paper taiyar kar dega.
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">Exam Title</label>
                      <input type="text" value={paperTitle} onChange={(e) => setPaperTitle(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border text-xs font-bold" />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">Duration</label>
                      <input type="text" value={paperDuration} onChange={(e) => setPaperDuration(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border text-xs font-bold" />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">Total Marks</label>
                      <input type="number" value={paperTotalMarks} onChange={(e) => setPaperTotalMarks(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border text-xs font-bold" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="button" onClick={handleAutoGeneratePaper} className={`px-5 py-2.5 rounded-xl text-white font-black text-xs cursor-pointer ${WING_META[activeWing].buttonBg}`}>
                      Auto Generate Question Paper →
                    </button>
                    {generatedPaper && (
                      <button type="button" onClick={() => window.print()} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-black text-xs cursor-pointer">
                        Print / Save as PDF
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {generatedPaper && (
                <div className="bg-white rounded-2xl border-2 border-slate-800 p-8 space-y-5 shadow-md print:border-none print:shadow-none print:p-0">
                  <div className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-600">
                      JMCT Group of Institutions • {WING_META[activeWing].board} Wing
                    </p>
                    <h2 className="text-2xl font-black text-slate-900">{WING_META[activeWing].name}</h2>
                    <p className="text-sm font-bold text-slate-700">{paperTitle}</p>
                    <div className="flex justify-between text-xs font-extrabold pt-2 px-2">
                      <span>Subject: {paperSubject || "Mixed / General"}</span>
                      <span>Time: {paperDuration}</span>
                      <span>Max Marks: {generatedPaper.reduce((sum, q) => sum + q.marks, 0)}</span>
                    </div>
                  </div>
                  <ol className="space-y-4 list-decimal pl-6 text-sm">
                    {generatedPaper.map((q) => (
                      <li key={q.id} className="font-semibold text-slate-900">
                        <div className="flex justify-between items-start gap-4">
                          <span>{q.questionText}</span>
                          <span className="font-black text-xs whitespace-nowrap">[{q.marks} Marks]</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* TIMETABLE DESK */}
          {session.dept === "timetable" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTimetables((prev) => [
                    { id: `TT-${Date.now()}`, wing: activeWing, className: WING_COURSES[activeWing][0], day: ttDay, timing: ttTime, subject: ttSub, faculty: session.officerName, roomOrLab: ttRoom },
                    ...prev,
                  ]);
                  setTtSub("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Add Period</h2>
                <select value={ttDay} onChange={(e) => setTtDay(e.target.value)} className="w-full p-2 border rounded-xl">{DAYS_OF_WEEK.map((d) => <option key={d}>{d}</option>)}</select>
                <input required value={ttTime} onChange={(e) => setTtTime(e.target.value)} placeholder="Time" className="w-full p-2 border rounded-xl" />
                <input required value={ttSub} onChange={(e) => setTtSub(e.target.value)} placeholder="Subject" className="w-full p-2 border rounded-xl" />
                <input value={ttRoom} onChange={(e) => setTtRoom(e.target.value)} placeholder="Room/Lab" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Add Slot</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {timetables.filter((t) => t.wing === activeWing).map((t) => (
                  <div key={t.id} className="p-4 text-xs flex justify-between">
                    <div><strong>{t.subject}</strong><p className="text-slate-500">{t.day} • {t.timing} • {t.roomOrLab}</p></div>
                    <span className="font-bold text-indigo-700">{t.className}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HOMEWORK DESK */}
          {session.dept === "homework" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setHomeworks((prev) => [
                    { id: `HW-${Date.now()}`, wing: activeWing, className: WING_COURSES[activeWing][0], subject: hwSub, title: hwTitle, dueDate: hwDate, assignedBy: session.officerName, completed: false },
                    ...prev,
                  ]);
                  setHwSub(""); setHwTitle("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Assign Homework</h2>
                <input required value={hwSub} onChange={(e) => setHwSub(e.target.value)} placeholder="Subject" className="w-full p-2 border rounded-xl" />
                <textarea required value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder="Homework Details" className="w-full p-2 border rounded-xl" />
                <input type="date" value={hwDate} onChange={(e) => setHwDate(e.target.value)} className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Publish</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {homeworks.filter((h) => h.wing === activeWing).map((h) => (
                  <div key={h.id} className="p-4 text-xs flex justify-between items-center">
                    <div><strong>{h.title}</strong><p className="text-slate-500">{h.subject} • Due: {h.dueDate}</p></div>
                    <button onClick={() => setHomeworks((p) => p.map((x) => x.id === h.id ? { ...x, completed: !x.completed } : x))} className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${h.completed ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"}`}>
                      {h.completed ? "Done" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PEON DUTY DESK */}
          {session.dept === "peon" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPeonTasks((prev) => [
                    { id: `PT-${Date.now()}`, staffName: session.officerName, wing: activeWing, zone: peonZone || "Main Block", locationTask: peonWork, shift: "08:00 AM – 04:00 PM", done: false },
                    ...prev,
                  ]);
                  setPeonZone(""); setPeonWork("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Add Duty Task</h2>
                <input value={peonZone} onChange={(e) => setPeonZone(e.target.value)} placeholder="Zone / Floor" className="w-full p-2 border rounded-xl" />
                <input required value={peonWork} onChange={(e) => setPeonWork(e.target.value)} placeholder="Task Details" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Add Task</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {peonTasks.filter((t) => t.wing === activeWing).map((t) => (
                  <div key={t.id} className="p-4 text-xs flex justify-between items-center">
                    <div><strong>{t.locationTask}</strong><p className="text-slate-500">{t.staffName} • {t.zone}</p></div>
                    <button onClick={() => setPeonTasks((p) => p.map((x) => x.id === t.id ? { ...x, done: !x.done } : x))} className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${t.done ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"}`}>
                      {t.done ? "Done" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECURITY / GATE PASS DESK */}
          {session.dept === "guard" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setGatePasses((prev) => [
                    { id: `GP-${Date.now()}`, visitorName: visName, guardName: session.officerName, roleType: visRole, wing: activeWing, purpose: visPurpose || "Visit", time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), status: "Inside" },
                    ...prev,
                  ]);
                  setVisName(""); setVisPurpose("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Log Gate Entry</h2>
                <input required value={visName} onChange={(e) => setVisName(e.target.value)} placeholder="Visitor Name" className="w-full p-2 border rounded-xl" />
                <select value={visRole} onChange={(e) => setVisRole(e.target.value as GatePass["roleType"])} className="w-full p-2 border rounded-xl">
                  <option>Parent</option><option>Student</option><option>Vendor</option><option>Visitor</option>
                </select>
                <input value={visPurpose} onChange={(e) => setVisPurpose(e.target.value)} placeholder="Purpose" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Log Entry</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {gatePasses.filter((g) => g.wing === activeWing).map((g) => (
                  <div key={g.id} className="p-4 text-xs flex justify-between items-center">
                    <div><strong>{g.visitorName} ({g.roleType})</strong><p className="text-slate-500">{g.purpose} • {g.time}</p></div>
                    <button onClick={() => setGatePasses((p) => p.map((x) => x.id === g.id ? { ...x, status: x.status === "Inside" ? "Exited" : "Inside" } : x))} className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${g.status === "Inside" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200"}`}>
                      {g.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INVENTORY DESK */}
          {session.dept === "inventory" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setInventory((prev) => [
                    { id: `INV-${Date.now()}`, wing: activeWing, itemName: invName, category: "General", quantity: Number(invQty) || 0, unit: invUnit, status: Number(invQty) > 5 ? "Available" : "Low Stock" },
                    ...prev,
                  ]);
                  setInvName("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Add Stock Item</h2>
                <input required value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="Item Name" className="w-full p-2 border rounded-xl" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={invQty} onChange={(e) => setInvQty(e.target.value)} placeholder="Qty" className="w-full p-2 border rounded-xl" />
                  <input value={invUnit} onChange={(e) => setInvUnit(e.target.value)} placeholder="Unit" className="w-full p-2 border rounded-xl" />
                </div>
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Save Item</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {inventory.filter((i) => i.wing === activeWing).map((i) => (
                  <div key={i.id} className="p-4 text-xs flex justify-between">
                    <div><strong>{i.itemName}</strong><p className="text-slate-500">{i.quantity} {i.unit}</p></div>
                    <span className="font-bold">{i.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HR DESK */}
          {session.dept === "hr" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setHrStaff((prev) => [
                    { id: `HR-${Date.now()}`, name: hrName, roleTitle: hrRole, wing: activeWing, shift: "09:00 AM – 05:00 PM", phone: hrPhone, status: "On Duty" },
                    ...prev,
                  ]);
                  setHrName(""); setHrRole(""); setHrPhone("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Add Staff</h2>
                <input required value={hrName} onChange={(e) => setHrName(e.target.value)} placeholder="Name" className="w-full p-2 border rounded-xl" />
                <input required value={hrRole} onChange={(e) => setHrRole(e.target.value)} placeholder="Role" className="w-full p-2 border rounded-xl" />
                <input value={hrPhone} onChange={(e) => setHrPhone(e.target.value)} placeholder="Phone" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Add Staff</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {hrStaff.filter((s) => s.wing === activeWing).map((s) => (
                  <div key={s.id} className="p-4 text-xs flex justify-between">
                    <div><strong>{s.name}</strong><p className="text-slate-500">{s.roleTitle} • {s.phone}</p></div>
                    <span className="font-bold text-emerald-700">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS DESK */}
          {session.dept === "notifications" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotices((prev) => [
                    { id: `NOT-${Date.now()}`, wing: activeWing, audience: notAud, title: notTitle, message: notMsg, dateLabel: "Dec 2026" },
                    ...prev,
                  ]);
                  setNotTitle(""); setNotMsg("");
                }}
                className="lg:col-span-4 bg-white p-5 rounded-2xl border space-y-3 text-xs"
              >
                <h2 className="font-black text-sm">+ Publish Notice</h2>
                <select value={notAud} onChange={(e) => setNotAud(e.target.value as CampusNotification["audience"])} className="w-full p-2 border rounded-xl">
                  <option>All</option><option>Students</option><option>Parents</option><option>Faculty & Staff</option>
                </select>
                <input required value={notTitle} onChange={(e) => setNotTitle(e.target.value)} placeholder="Title" className="w-full p-2 border rounded-xl" />
                <textarea required value={notMsg} onChange={(e) => setNotMsg(e.target.value)} placeholder="Message" className="w-full p-2 border rounded-xl" />
                <button type="submit" className={`w-full py-2 rounded-xl text-white font-black cursor-pointer ${WING_META[activeWing].buttonBg}`}>Publish</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border divide-y">
                {notices.filter((n) => n.wing === "All" || n.wing === activeWing).map((n) => (
                  <div key={n.id} className="p-4 text-xs">
                    <strong>{n.title}</strong>
                    <p className="text-slate-500">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      )}

      {/* PAYMENT MODAL */}
      {payingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form onSubmit={handlePayFee} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-black text-lg">Collect Fee • {payingStudent.name}</h3>
            <input required type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setPayingStudent(null)} className="flex-1 py-2 bg-slate-100 rounded-xl font-bold cursor-pointer">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded-xl font-black cursor-pointer">Confirm</button>
            </div>
          </form>
        </div>
      )}

      {/* RECEIPT MODAL */}
      {receiptStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-black text-lg text-center">{WING_META[receiptStudent.wing].name}</h3>
            <div className="text-xs space-y-1.5 border-y py-3">
              <div className="flex justify-between"><span>Name:</span><strong>{receiptStudent.name}</strong></div>
              <div className="flex justify-between"><span>Roll ID:</span><strong>{receiptStudent.id}</strong></div>
              <div className="flex justify-between"><span>Paid:</span><strong className="text-emerald-600">₹{receiptStudent.paidFee.toLocaleString("en-IN")}</strong></div>
              <div className="flex justify-between"><span>Due:</span><strong className="text-rose-600">₹{Math.max(0, receiptStudent.totalFee - receiptStudent.paidFee).toLocaleString("en-IN")}</strong></div>
            </div>
            <div className="flex gap-2 print:hidden">
              <button onClick={() => window.print()} className="flex-1 py-2 bg-slate-900 text-white rounded-xl font-bold cursor-pointer">Print</button>
              <button onClick={() => setReceiptStudent(null)} className="flex-1 py-2 bg-slate-100 rounded-xl font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}