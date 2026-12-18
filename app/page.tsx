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
  | "notifications"
  | "student";
type PortalMode = "portal" | "login" | "desk";
type FeeFilter = "All" | "Due" | "Paid";

const WING_META: Record<
  Wing,
  {
    name: string;
    short: string;
    board: string;
    prefix: string;
    accent: string;
    button: string;
    badge: string;
    heroGradient: string;
    headerBg: string;
  }
> = {
  School: {
    name: "JMCT International School",
    short: "School Wing",
    board: "CBSE",
    prefix: "SC",
    accent: "text-sky-700",
    button: "bg-[#0F294A] hover:bg-[#173a66]",
    badge: "bg-sky-50 text-sky-900 border-sky-200",
    heroGradient: "from-[#0F294A] via-[#153966] to-[#0b1f38]",
    headerBg: "bg-[#0F294A]",
  },
  Pharmacy: {
    name: "JMCT College of Pharmacy",
    short: "Pharmacy Wing",
    board: "PCI",
    prefix: "PH",
    accent: "text-indigo-700",
    button: "bg-[#262366] hover:bg-[#322e82]",
    badge: "bg-indigo-50 text-indigo-900 border-indigo-200",
    heroGradient: "from-[#1e1b4b] via-[#2e2a72] to-[#131130]",
    headerBg: "bg-[#1e1b4b]",
  },
  Polytechnic: {
    name: "JMCT Polytechnic College",
    short: "Polytechnic Wing",
    board: "MSBTE",
    prefix: "PO",
    badge: "bg-amber-50 text-amber-900 border-amber-200",
    accent: "text-amber-700",
    button: "bg-[#6b2710] hover:bg-[#823015]",
    heroGradient: "from-[#4a1a0b] via-[#6b2710] to-[#2e1007]",
    headerBg: "bg-[#4a1a0b]",
  },
};

const DEPT_CONFIG: Record<
  DeptKey,
  {
    title: string;
    subtitle: string;
    code: string;
    pass: string;
    group: "Student" | "Academic" | "Administration" | "Operations";
    icon: string;
    officer: (w: Wing) => string;
  }
> = {
  student: {
    title: "Student Portal Login",
    subtitle: "Personal attendance, fee balance, timetable, homework & papers",
    code: "STU",
    pass: "Student@2026",
    group: "Student",
    icon: "ST",
    officer: (w) => `${w} Student`,
  },
  admission: {
    title: "Admission Desk",
    subtitle: "New student enrollment, roll ID generation & student records",
    code: "ADM",
    pass: "Adm@2026",
    group: "Administration",
    icon: "ID",
    officer: (w) =>
      w === "School"
        ? "Dr. Meenakshi Deshpande"
        : w === "Pharmacy"
        ? "Dr. Shahzad Ahmed"
        : "Prof. Abdul Hameed",
  },
  fees: {
    title: "Fee & Accounts",
    subtitle: "Fee ledger, pending dues, instant collection & official receipts",
    code: "FEE",
    pass: "Fee@2026",
    group: "Administration",
    icon: "₹",
    officer: (w) =>
      w === "School"
        ? "Mr. Kiran Sawant"
        : w === "Pharmacy"
        ? "Mrs. Snehal More"
        : "Mr. Imran Shaikh",
  },
  attendance: {
    title: "Attendance Register",
    subtitle: "Daily roll call, Present/Absent marking & attendance tracking",
    code: "ATT",
    pass: "Att@2026",
    group: "Academic",
    icon: "AT",
    officer: (w) =>
      w === "School"
        ? "Mrs. Archana Joshi"
        : w === "Pharmacy"
        ? "Dr. Priya Gokhale"
        : "Prof. Rajesh Deshmukh",
  },
  qbank: {
    title: "Examination & Q-Bank",
    subtitle: "Upload and manage Word/PDF question papers",
    code: "QBK",
    pass: "COORD2026",
    group: "Academic",
    icon: "QB",
    officer: (w) =>
      w === "School"
        ? "Prof. Nitin Kulkarni"
        : w === "Pharmacy"
        ? "Prof. Vandana Nair"
        : "Prof. Sameer Shaikh",
  },
  timetable: {
    title: "Timetable Desk",
    subtitle: "Daily periods, lab schedules, faculty & room allocation",
    code: "TTB",
    pass: "Tim@2026",
    group: "Academic",
    icon: "TT",
    officer: (w) =>
      w === "School"
        ? "Mrs. Archana Joshi"
        : w === "Pharmacy"
        ? "Dr. Priya Gokhale"
        : "Prof. Rajesh Deshmukh",
  },
  homework: {
    title: "Homework & Tasks",
    subtitle: "Daily assignments, submission dates & status tracking",
    code: "HWK",
    pass: "Hwk@2026",
    group: "Academic",
    icon: "HW",
    officer: (w) =>
      w === "School"
        ? "Mrs. Archana Joshi"
        : w === "Pharmacy"
        ? "Dr. Priya Gokhale"
        : "Prof. Rajesh Deshmukh",
  },
  peon: {
    title: "Peon Duty Roster",
    subtitle: "Block sanitization, lab setup, drinking water & bell sign-off",
    code: "PEO",
    pass: "Peo@2026",
    group: "Operations",
    icon: "PD",
    officer: (w) =>
      w === "School"
        ? "Ramesh Shinde"
        : w === "Pharmacy"
        ? "Sunita Pawar"
        : "Vikas More",
  },
  guard: {
    title: "Security & Gate Pass",
    subtitle: "Parent, student & vendor campus entry/exit register",
    code: "GRD",
    pass: "Grd@2026",
    group: "Operations",
    icon: "SG",
    officer: (w) =>
      w === "School"
        ? "Sanjay Gaikwad"
        : w === "Pharmacy"
        ? "Manoj Patil"
        : "Subhash Mane",
  },
  inventory: {
    title: "Inventory & Stores",
    subtitle: "Lab glassware, IT workstations & stationery stock control",
    code: "INV",
    pass: "Inv@2026",
    group: "Operations",
    icon: "IV",
    officer: (w) =>
      w === "School"
        ? "Mr. Rakesh Shinde"
        : w === "Pharmacy"
        ? "Mr. Ajay Joshi"
        : "Mr. Nilesh Pawar",
  },
  hr: {
    title: "HR & Staff Directory",
    subtitle: "Faculty, support staff shifts, contacts & duty status",
    code: "HRD",
    pass: "Hrd@2026",
    group: "Administration",
    icon: "HR",
    officer: (w) =>
      w === "School"
        ? "Dr. Meenakshi Deshpande"
        : w === "Pharmacy"
        ? "Dr. Shahzad Ahmed"
        : "Prof. Abdul Hameed",
  },
  notifications: {
    title: "Notices & Circulars",
    subtitle: "Official circulars for students, parents & faculty",
    code: "NOT",
    pass: "Not@2026",
    group: "Administration",
    icon: "NT",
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

interface UploadedPaper {
  id: string;
  wing: Wing;
  subject: string;
  examTitle: string;
  uploadedBy: string;
  fileName: string;
  fileType: string;
  fileSize: string;
  fileUrl: string;
  uploadedAt: string;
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
  studentId?: string;
}

const STORAGE_KEYS = {
  peon: "jmct_dept_peon_v4",
  gate: "jmct_dept_gate_v4",
  timetable: "jmct_dept_tt_v4",
  homework: "jmct_dept_hw_v4",
  inventory: "jmct_dept_inv_v4",
  hr: "jmct_dept_hr_v4",
  notifications: "jmct_dept_not_v4",
  session: "jmct_dept_session_v4",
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
  { id: "NOT-301", wing: "Polytechnic", audience: "Faculty & Staff", title: "MSBTE Question Upload", message: "Submit sessional question papers by Friday.", dateLabel: "Dec 2026" },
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
  const [selectedDept, setSelectedDept] = useState<DeptKey>("student");
  const [session, setSession] = useState<DeptSession | null>(null);
  const [deptFilter, setDeptFilter] = useState<"All" | "Student" | "Academic" | "Administration" | "Operations">("All");

  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [peonTasks, setPeonTasks] = useState<PeonTask[]>(() => readStorage(STORAGE_KEYS.peon, INITIAL_PEON_TASKS));
  const [gatePasses, setGatePasses] = useState<GatePass[]>(() => readStorage(STORAGE_KEYS.gate, INITIAL_GATE_PASSES));
  const [uploadedPapers, setUploadedPapers] = useState<UploadedPaper[]>([]);
  const [timetables, setTimetables] = useState<TimetableSlot[]>(() => readStorage(STORAGE_KEYS.timetable, INITIAL_TIMETABLE));
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(() => readStorage(STORAGE_KEYS.homework, INITIAL_HOMEWORK));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => readStorage(STORAGE_KEYS.inventory, INITIAL_INVENTORY));
  const [hrStaff, setHrStaff] = useState<StaffRecord[]>(() => readStorage(STORAGE_KEYS.hr, INITIAL_HR_STAFF));
  const [notices, setNotices] = useState<CampusNotification[]>(() => readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS));

  const [feeFilter, setFeeFilter] = useState<FeeFilter>("All");
  const [payingStudent, setPayingStudent] = useState<Student | null>(null);
  const [payAmount, setPayAmount] = useState("10000");
  const [receiptStudent, setReceiptStudent] = useState<Student | null>(null);

  const [admName, setAdmName] = useState("");
  const [admCourse, setAdmCourse] = useState("");
  const [admPhone, setAdmPhone] = useState("");
  const [admFee, setAdmFee] = useState("50000");

  const [paperSubject, setPaperSubject] = useState("");
  const [paperTitle, setPaperTitle] = useState("Unit Test / Sessional Paper");
  const [qBankUploadMsg, setQBankUploadMsg] = useState("");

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
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.timetable, JSON.stringify(timetables)); } catch {} }, [timetables]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.homework, JSON.stringify(homeworks)); } catch {} }, [homeworks]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory)); } catch {} }, [inventory]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.hr, JSON.stringify(hrStaff)); } catch {} }, [hrStaff]);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notices)); } catch {} }, [notices]);

  const openDeptLogin = (wing: Wing, dept: DeptKey) => {
    setSelectedWing(wing);
    setSelectedDept(dept);
    if (dept === "student") {
      const sample = students.find((s) => s.wing === wing);
      setLoginId(sample ? sample.id : `JMCT-${WING_META[wing].prefix}-101`);
      setLoginPass("Student@2026");
    } else {
      setLoginId(`${DEPT_CONFIG[dept].code}-${WING_META[wing].prefix}-01`);
      setLoginPass(DEPT_CONFIG[dept].pass);
    }
    setLoginError("");
    setView("login");
  };

  const handleDeptLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = loginId.trim().toUpperCase();
    const cleanPass = loginPass.trim();

    if (selectedDept === "student") {
      const matched = students.find(
        (s) => s.id.toUpperCase() === cleanId && s.wing === selectedWing
      );
      if (!matched || cleanPass !== "Student@2026") {
        setLoginError(
          `Student Roll ID ya password galat hai. Example: ${
            students.find((s) => s.wing === selectedWing)?.id || "JMCT-SC-101"
          } / Student@2026`
        );
        return;
      }
      const newSession: DeptSession = {
        wing: selectedWing,
        dept: "student",
        loginId: matched.id,
        officerName: matched.name,
        studentId: matched.id,
      };
      setSession(newSession);
      try {
        window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(newSession));
      } catch {}
      setView("desk");
      return;
    }

    const expectedId = `${DEPT_CONFIG[selectedDept].code}-${WING_META[selectedWing].prefix}-01`;
    const expectedPass = DEPT_CONFIG[selectedDept].pass;
    if (cleanId !== expectedId || cleanPass !== expectedPass) {
      setLoginError(`Invalid credentials. Expected: ${expectedId} / ${expectedPass}`);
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
    setQBankUploadMsg("");
    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } catch {}
    setView("portal");
  };

  const activeWing: Wing = session ? session.wing : selectedWing;
  const wingStudents = students.filter((s) => s.wing === activeWing);
  const wingMeta = WING_META[activeWing];
  const loggedInStudent = session?.studentId
    ? students.find((s) => s.id === session.studentId)
    : undefined;

  const handleAddAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `JMCT-${wingMeta.prefix}-${Math.floor(400 + Math.random() * 500)}`;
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

  const handlePaperFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".doc") && !lower.endsWith(".docx")) {
      setQBankUploadMsg("Sirf PDF (.pdf) ya Word (.doc, .docx) file upload karein.");
      return;
    }

    const fileUrl = URL.createObjectURL(file);
    const sizeKB = (file.size / 1024).toFixed(1) + " KB";

    const newPaper: UploadedPaper = {
      id: `QP-${Date.now()}`,
      wing: activeWing,
      subject: paperSubject.trim() || "General",
      examTitle: paperTitle.trim() || "Question Paper",
      uploadedBy: DEPT_CONFIG.qbank.officer(activeWing),
      fileName: file.name,
      fileType: lower.endsWith(".pdf") ? "PDF" : "WORD",
      fileSize: sizeKB,
      fileUrl,
      uploadedAt: new Date().toLocaleDateString("en-IN"),
    };

    setUploadedPapers((prev) => [newPaper, ...prev]);
    setPaperSubject("");
    setQBankUploadMsg(`✅ ${file.name} upload ho gaya!`);
    e.target.value = "";
  };

  const handleDeletePaper = (id: string) => {
    setUploadedPapers((prev) => prev.filter((p) => p.id !== id));
  };

  const visibleDepts = ALL_DEPTS.filter(
    (k) => deptFilter === "All" || DEPT_CONFIG[k].group === deptFilter
  );

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900 font-sans antialiased">
      {/* TOP INSTITUTIONAL BAR */}
      <div className="bg-slate-950 text-slate-300 text-[11px] py-1.5 px-6 flex items-center justify-between print:hidden">
        <span>JMCT Group of Institutions • Wadala Road, Nashik</span>
        <span className="hidden sm:inline font-mono text-amber-300">Academic Session 2026–27</span>
      </div>

      {/* MAIN HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div
            onClick={() => !session && setView("portal")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center text-amber-300 font-black text-sm shadow-sm ${
                session ? wingMeta.headerBg : "bg-[#0F294A]"
              }`}
            >
              {session ? wingMeta.prefix : "JM"}
            </div>
            <div>
              <p className="font-bold text-sm sm:text-base tracking-tight text-slate-900 leading-tight">
                {session
                  ? `${wingMeta.name} — ${DEPT_CONFIG[session.dept].title}`
                  : "JMCT Campus Management Portal"}
              </p>
              <p className="text-[11px] text-slate-500">
                {session
                  ? `${session.loginId} • ${session.dept === "student" ? "Student" : "Officer"}: ${session.officerName}`
                  : "Role-Isolated Institutional ERP • CBSE • PCI • MSBTE"}
              </p>
            </div>
          </div>

          {session ? (
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              System Operational
            </span>
          )}
        </div>
      </header>

      {/* ================= 1. PORTAL ================= */}
      {view === "portal" && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          <div className={`rounded-2xl bg-gradient-to-r ${wingMeta.heroGradient} text-white p-7 sm:p-10 shadow-lg flex flex-col lg:flex-row lg:items-end justify-between gap-6`}>
            <div className="space-y-3 max-w-2xl">
              <span className="inline-block px-3 py-1 rounded-md bg-white/10 border border-white/20 text-[11px] font-semibold tracking-wider uppercase text-amber-300">
                {wingMeta.board} Wing • Isolated Department & Student Access
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                {wingMeta.name}
              </h1>
              <p className="text-sm text-slate-200 leading-relaxed">
                Select your department or Student Portal below to sign in to a dedicated, single-purpose workspace.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center shrink-0">
              <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3">
                <p className="text-2xl font-bold">{wingStudents.length}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-300">Students</p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3">
                <p className="text-2xl font-bold">12</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-300">Logins</p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3">
                <p className="text-2xl font-bold">{wingMeta.board}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-300">Board</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
              {(["School", "Pharmacy", "Polytechnic"] as Wing[]).map((w) => (
                <button
                  key={w}
                  onClick={() => setSelectedWing(w)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    selectedWing === w
                      ? `${WING_META[w].button} text-white shadow-xs`
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {w} ({WING_META[w].board})
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["All", "Student", "Academic", "Administration", "Operations"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setDeptFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    deptFilter === cat
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDepts.map((deptKey) => {
              const d = DEPT_CONFIG[deptKey];
              const demoId =
                deptKey === "student"
                  ? students.find((s) => s.wing === selectedWing)?.id || `JMCT-${wingMeta.prefix}-101`
                  : `${d.code}-${wingMeta.prefix}-01`;
              return (
                <div
                  key={deptKey}
                  className={`bg-white rounded-2xl border p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition ${
                    deptKey === "student" ? "border-amber-300 ring-1 ring-amber-200" : "border-slate-200/90 hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-xs ${deptKey === "student" ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-slate-100 border-slate-200 text-slate-800"}`}>
                        {d.icon}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${deptKey === "student" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-600"}`}>
                        {d.group}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-slate-900">{d.title}</h2>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{d.subtitle}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-[11px] flex items-center justify-between font-mono text-slate-700">
                      <span>ID: <strong>{demoId}</strong></span>
                      <span>Pass: <strong>{d.pass}</strong></span>
                    </div>
                  </div>

                  <button
                    onClick={() => openDeptLogin(selectedWing, deptKey)}
                    className={`w-full mt-4 py-2.5 rounded-xl text-white font-semibold text-xs transition cursor-pointer ${deptKey === "student" ? "bg-amber-600 hover:bg-amber-700" : wingMeta.button}`}
                  >
                    Sign in to {d.title} →
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ================= 2. LOGIN ================= */}
      {view === "login" && (
        <main className="max-w-md mx-auto px-4 py-14">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            <div className={`${selectedDept === "student" ? "bg-amber-700" : wingMeta.headerBg} text-white px-7 py-6 space-y-1`}>
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-200">
                  {selectedWing} Wing • {DEPT_CONFIG[selectedDept].code}
                </span>
                <button
                  onClick={() => setView("portal")}
                  className="text-xs text-slate-200 hover:text-white cursor-pointer"
                >
                  ← All Desks
                </button>
              </div>
              <h1 className="text-xl font-bold">{DEPT_CONFIG[selectedDept].title}</h1>
              <p className="text-xs text-slate-200">{DEPT_CONFIG[selectedDept].subtitle}</p>
            </div>

            <div className="p-7 space-y-4">
              {loginError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleDeptLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    {selectedDept === "student" ? "Student Roll ID" : "Department Login ID"}
                  </label>
                  <input
                    required
                    type="text"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder={selectedDept === "student" ? "e.g. JMCT-SC-101" : ""}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 font-mono text-sm font-semibold focus:bg-white focus:border-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  <input
                    required
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm font-semibold focus:bg-white focus:border-slate-900 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className={`w-full py-3 rounded-lg text-white font-semibold text-sm transition cursor-pointer ${selectedDept === "student" ? "bg-amber-600 hover:bg-amber-700" : wingMeta.button}`}
                >
                  Enter {DEPT_CONFIG[selectedDept].title}
                </button>
              </form>

              {selectedDept === "student" && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[11px] text-slate-500 font-semibold mb-2">
                    Demo Student IDs ({selectedWing}):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {students
                      .filter((s) => s.wing === selectedWing)
                      .map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setLoginId(s.id)}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-mono text-[11px] font-bold text-slate-700 cursor-pointer"
                        >
                          {s.id} ({s.name.split(" ")[0]})
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ================= 3. DEDICATED WORKSPACE ================= */}
      {view === "desk" && session && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
          {/* STUDENT PERSONAL DASHBOARD */}
          {session.dept === "student" && loggedInStudent && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">
                    Student Dashboard • {loggedInStudent.wing} Wing
                  </span>
                  <h1 className="text-2xl font-bold text-slate-900 mt-1">
                    Welcome, {loggedInStudent.name}
                  </h1>
                  <p className="text-xs text-slate-500">
                    Roll ID: <strong className="font-mono text-slate-800">{loggedInStudent.id}</strong> • {loggedInStudent.course} • Ph: {loggedInStudent.phone}
                  </p>
                </div>
                <button
                  onClick={() => setReceiptStudent(loggedInStudent)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  View Fee Receipt
                </button>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">My Attendance</p>
                  <p className="text-2xl font-bold text-emerald-700 mt-1">
                    {Math.round((loggedInStudent.presentDays / loggedInStudent.totalDays) * 100)}%
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {loggedInStudent.presentDays}/{loggedInStudent.totalDays} days • Today: {loggedInStudent.todayStatus}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Fee Paid</p>
                  <p className="text-2xl font-bold text-indigo-700 mt-1">
                    ₹{loggedInStudent.paidFee.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Out of ₹{loggedInStudent.totalFee.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Pending Due</p>
                  <p className="text-2xl font-bold text-rose-700 mt-1">
                    ₹{Math.max(0, loggedInStudent.totalFee - loggedInStudent.paidFee).toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {loggedInStudent.totalFee - loggedInStudent.paidFee === 0 ? "All dues cleared" : "Pay at Accounts Desk"}
                  </p>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Timetable */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-slate-100 font-bold text-sm text-slate-900">
                    My Class Timetable ({loggedInStudent.wing})
                  </div>
                  <div className="divide-y divide-slate-100">
                    {timetables
                      .filter((t) => t.wing === loggedInStudent.wing)
                      .map((t) => (
                        <div key={t.id} className="px-6 py-3.5 text-xs flex justify-between items-center">
                          <div>
                            <strong className="text-slate-900 text-sm">{t.subject}</strong>
                            <p className="text-slate-500">{t.day} • {t.timing} • {t.roomOrLab}</p>
                          </div>
                          <span className="text-slate-600 font-semibold">{t.faculty}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Homework */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-slate-100 font-bold text-sm text-slate-900">
                    Homework & Assignments
                  </div>
                  <div className="divide-y divide-slate-100">
                    {homeworks
                      .filter((h) => h.wing === loggedInStudent.wing)
                      .map((h) => (
                        <div key={h.id} className="px-6 py-3.5 text-xs flex justify-between items-center">
                          <div>
                            <strong className="text-slate-900 text-sm">{h.title}</strong>
                            <p className="text-slate-500">{h.subject} • Due: {h.dueDate}</p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full font-semibold ${h.completed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                            {h.completed ? "Done" : "Pending"}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Notices */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-slate-100 font-bold text-sm text-slate-900">
                    School / College Notices
                  </div>
                  <div className="divide-y divide-slate-100">
                    {notices
                      .filter((n) => n.wing === "All" || n.wing === loggedInStudent.wing)
                      .map((n) => (
                        <div key={n.id} className="px-6 py-3.5 text-xs">
                          <div className="flex justify-between">
                            <strong className="text-slate-900 text-sm">{n.title}</strong>
                            <span className="text-slate-400">{n.dateLabel}</span>
                          </div>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Uploaded Question Papers */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-slate-100 font-bold text-sm text-slate-900">
                    Question Papers & Notes
                  </div>
                  <div className="divide-y divide-slate-100">
                    {uploadedPapers.filter((p) => p.wing === loggedInStudent.wing).length === 0 ? (
                      <div className="p-6 text-xs text-slate-500 text-center">
                        Abhi koi paper upload nahi hua hai.
                      </div>
                    ) : (
                      uploadedPapers
                        .filter((p) => p.wing === loggedInStudent.wing)
                        .map((p) => (
                          <div key={p.id} className="px-6 py-3.5 text-xs flex justify-between items-center">
                            <div>
                              <strong className="text-slate-900">{p.examTitle} — {p.subject}</strong>
                              <p className="text-slate-500">{p.fileName} ({p.fileType})</p>
                            </div>
                            <a href={p.fileUrl} download={p.fileName} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold">
                              Download
                            </a>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ADMISSION */}
          {session.dept === "admission" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddAdmission}
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4"
              >
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">New Student Enrollment</h2>
                  <p className="text-xs text-slate-500">{activeWing} Wing ({wingMeta.board})</p>
                </div>
                <input required value={admName} onChange={(e) => setAdmName(e.target.value)} placeholder="Student Full Name" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-900" />
                <input value={admCourse} onChange={(e) => setAdmCourse(e.target.value)} placeholder={WING_COURSES[activeWing][0]} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-900" />
                <input required value={admPhone} onChange={(e) => setAdmPhone(e.target.value)} placeholder="Parent Mobile Number" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-900" />
                <input required type="number" value={admFee} onChange={(e) => setAdmFee(e.target.value)} placeholder="Annual Fee (₹)" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-900" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold text-sm cursor-pointer ${wingMeta.button}`}>
                  Register Student
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-bold text-sm text-slate-900">Enrolled Students ({wingStudents.length})</h2>
                  <span className="text-[11px] font-semibold text-slate-500">{activeWing} Directory</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {wingStudents.map((s) => (
                    <div key={s.id} className="px-6 py-4 flex justify-between items-center text-xs hover:bg-slate-50">
                      <div>
                        <span className="font-mono font-bold text-slate-700 mr-2.5">{s.id}</span>
                        <strong className="text-slate-900 text-sm">{s.name}</strong>
                        <p className="text-slate-500 mt-0.5">{s.course} • Ph: {s.phone}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">Active</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FEES */}
          {session.dept === "fees" && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Total Collected</p>
                  <p className="text-2xl font-bold text-emerald-700 mt-1">
                    ₹{wingStudents.reduce((a, s) => a + s.paidFee, 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Pending Dues</p>
                  <p className="text-2xl font-bold text-rose-700 mt-1">
                    ₹{wingStudents.reduce((a, s) => a + Math.max(0, s.totalFee - s.paidFee), 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Accounts Officer</p>
                  <p className="text-base font-bold text-slate-900 mt-2">{session.officerName}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-bold text-sm">{activeWing} Fee Ledger</h2>
                  <div className="flex gap-1 text-xs font-semibold">
                    {(["All", "Due", "Paid"] as FeeFilter[]).map((f) => (
                      <button key={f} onClick={() => setFeeFilter(f)} className={`px-3 py-1 rounded-lg cursor-pointer ${feeFilter === f ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {wingStudents
                    .filter((s) => {
                      const due = Math.max(0, s.totalFee - s.paidFee);
                      return feeFilter === "All" ? true : feeFilter === "Due" ? due > 0 : due === 0;
                    })
                    .map((s) => {
                      const due = Math.max(0, s.totalFee - s.paidFee);
                      return (
                        <div key={s.id} className="px-6 py-4 flex flex-wrap justify-between items-center gap-3 text-xs hover:bg-slate-50">
                          <div>
                            <span className="font-mono font-bold text-slate-700 mr-2">{s.id}</span>
                            <strong className="text-sm text-slate-900">{s.name}</strong>
                            <p className="text-slate-500 mt-0.5">Paid: ₹{s.paidFee.toLocaleString("en-IN")} of ₹{s.totalFee.toLocaleString("en-IN")}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {due > 0 ? (
                              <button onClick={() => { setPayingStudent(s); setPayAmount(String(due)); }} className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold cursor-pointer">
                                Collect ₹{due.toLocaleString("en-IN")}
                              </button>
                            ) : (
                              <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">Cleared</span>
                            )}
                            <button onClick={() => setReceiptStudent(s)} className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">Receipt</button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* ATTENDANCE */}
          {session.dept === "attendance" && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-base text-slate-900">{activeWing} Daily Attendance</h2>
                  <p className="text-xs text-slate-500">Faculty: {session.officerName}</p>
                </div>
                <span className="text-xs font-semibold text-slate-600">{wingStudents.length} Students</span>
              </div>
              <div className="divide-y divide-slate-100">
                {wingStudents.map((s) => {
                  const pct = Math.round((s.presentDays / s.totalDays) * 100);
                  return (
                    <div key={s.id} className="px-6 py-4 flex justify-between items-center text-xs hover:bg-slate-50">
                      <div>
                        <span className="font-mono font-bold text-slate-700 mr-2">{s.id}</span>
                        <strong className="text-sm text-slate-900">{s.name}</strong>
                        <p className="text-slate-500 mt-0.5">{s.course} • {s.presentDays}/{s.totalDays} days (<span className={pct < 75 ? "text-rose-600 font-bold" : "text-emerald-700 font-bold"}>{pct}%</span>)</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => markAttendance(s.id, "Present")} className={`px-4 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${s.todayStatus === "Present" ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"}`}>Present</button>
                        <button onClick={() => markAttendance(s.id, "Absent")} className={`px-4 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${s.todayStatus === "Absent" ? "bg-rose-700 text-white border-rose-700" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"}`}>Absent</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* QUESTION PAPER UPLOAD DESK */}
          {session.dept === "qbank" && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Upload Question Paper</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Teachers seedha apna Word (.doc/.docx) ya PDF question paper upload kar sakti hain.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Exam / Paper Title</label>
                    <input
                      type="text"
                      value={paperTitle}
                      onChange={(e) => setPaperTitle(e.target.value)}
                      placeholder="e.g. Unit Test I"
                      className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Subject</label>
                    <input
                      type="text"
                      value={paperSubject}
                      onChange={(e) => setPaperSubject(e.target.value)}
                      placeholder="e.g. Mathematics"
                      className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold outline-none focus:border-slate-900"
                    />
                  </div>

                  <label className="block border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-xl p-6 text-center cursor-pointer transition">
                    <p className="text-sm font-bold text-slate-800">Click to Upload PDF / Word</p>
                    <p className="text-[11px] text-slate-500 mt-1">.pdf, .doc, .docx supported</p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handlePaperFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {qBankUploadMsg && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    {qBankUploadMsg}
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-bold text-sm text-slate-900">
                    {activeWing} Uploaded Papers ({uploadedPapers.filter((p) => p.wing === activeWing).length})
                  </h2>
                  <span className="text-[11px] font-semibold text-slate-500">Faculty Submissions</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {uploadedPapers.filter((p) => p.wing === activeWing).length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Abhi tak koi question paper upload nahi hua hai. Left side se Word ya PDF upload karein.
                    </div>
                  ) : (
                    uploadedPapers
                      .filter((p) => p.wing === activeWing)
                      .map((p) => (
                        <div key={p.id} className="px-6 py-4 flex flex-wrap justify-between items-center gap-3 text-xs hover:bg-slate-50">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                  p.fileType === "PDF"
                                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                                    : "bg-blue-50 text-blue-700 border border-blue-200"
                                }`}
                              >
                                {p.fileType}
                              </span>
                              <strong className="text-sm text-slate-900">
                                {p.examTitle} — {p.subject}
                              </strong>
                            </div>
                            <p className="text-slate-500">
                              {p.fileName} • {p.fileSize} • Uploaded by {p.uploadedBy} ({p.uploadedAt})
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={p.fileUrl}
                              download={p.fileName}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
                            >
                              Download
                            </a>
                            <button
                              onClick={() => handleDeletePaper(p.id)}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TIMETABLE */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Add Timetable Slot</h2>
                <select value={ttDay} onChange={(e) => setTtDay(e.target.value)} className="w-full p-2.5 bg-slate-50 border rounded-lg">{DAYS_OF_WEEK.map((d) => <option key={d}>{d}</option>)}</select>
                <input required value={ttTime} onChange={(e) => setTtTime(e.target.value)} placeholder="Time Slot" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <input required value={ttSub} onChange={(e) => setTtSub(e.target.value)} placeholder="Subject" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <input value={ttRoom} onChange={(e) => setTtRoom(e.target.value)} placeholder="Room / Lab" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Save Slot</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {timetables.filter((t) => t.wing === activeWing).map((t) => (
                  <div key={t.id} className="px-6 py-4 text-xs flex justify-between items-center">
                    <div><strong className="text-sm text-slate-900">{t.subject}</strong><p className="text-slate-500 mt-0.5">{t.day} • {t.timing} • {t.roomOrLab}</p></div>
                    <span className="font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">{t.className}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HOMEWORK */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Assign Homework</h2>
                <input required value={hwSub} onChange={(e) => setHwSub(e.target.value)} placeholder="Subject" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <textarea required value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder="Assignment details" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <input type="date" value={hwDate} onChange={(e) => setHwDate(e.target.value)} className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Publish Assignment</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {homeworks.filter((h) => h.wing === activeWing).map((h) => (
                  <div key={h.id} className="px-6 py-4 text-xs flex justify-between items-center">
                    <div><strong className="text-sm text-slate-900">{h.title}</strong><p className="text-slate-500 mt-0.5">{h.subject} • Due: {h.dueDate}</p></div>
                    <button onClick={() => setHomeworks((p) => p.map((x) => x.id === h.id ? { ...x, completed: !x.completed } : x))} className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${h.completed ? "bg-emerald-700 text-white" : "bg-amber-100 text-amber-800"}`}>
                      {h.completed ? "Completed" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PEON */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Add Duty Task</h2>
                <input value={peonZone} onChange={(e) => setPeonZone(e.target.value)} placeholder="Zone / Floor" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <input required value={peonWork} onChange={(e) => setPeonWork(e.target.value)} placeholder="Task Details" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Add Duty</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {peonTasks.filter((t) => t.wing === activeWing).map((t) => (
                  <div key={t.id} className="px-6 py-4 text-xs flex justify-between items-center">
                    <div><strong className="text-sm text-slate-900">{t.locationTask}</strong><p className="text-slate-500 mt-0.5">{t.staffName} • {t.zone}</p></div>
                    <button onClick={() => setPeonTasks((p) => p.map((x) => x.id === t.id ? { ...x, done: !x.done } : x))} className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${t.done ? "bg-emerald-700 text-white" : "bg-amber-100 text-amber-800"}`}>
                      {t.done ? "Completed" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GUARD */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Log Gate Pass</h2>
                <input required value={visName} onChange={(e) => setVisName(e.target.value)} placeholder="Visitor Name" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <select value={visRole} onChange={(e) => setVisRole(e.target.value as GatePass["roleType"])} className="w-full p-2.5 bg-slate-50 border rounded-lg">
                  <option>Parent</option><option>Student</option><option>Vendor</option><option>Visitor</option>
                </select>
                <input value={visPurpose} onChange={(e) => setVisPurpose(e.target.value)} placeholder="Purpose of Visit" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Log Entry</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {gatePasses.filter((g) => g.wing === activeWing).map((g) => (
                  <div key={g.id} className="px-6 py-4 text-xs flex justify-between items-center">
                    <div><strong className="text-sm text-slate-900">{g.visitorName} ({g.roleType})</strong><p className="text-slate-500 mt-0.5">{g.purpose} • {g.time}</p></div>
                    <button onClick={() => setGatePasses((p) => p.map((x) => x.id === g.id ? { ...x, status: x.status === "Inside" ? "Exited" : "Inside" } : x))} className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${g.status === "Inside" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-200 text-slate-700"}`}>
                      {g.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INVENTORY */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Add Stock Item</h2>
                <input required value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="Item Name" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={invQty} onChange={(e) => setInvQty(e.target.value)} placeholder="Qty" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                  <input value={invUnit} onChange={(e) => setInvUnit(e.target.value)} placeholder="Unit" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                </div>
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Save Item</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {inventory.filter((i) => i.wing === activeWing).map((i) => (
                  <div key={i.id} className="px-6 py-4 text-xs flex justify-between items-center">
                    <div><strong className="text-sm text-slate-900">{i.itemName}</strong><p className="text-slate-500 mt-0.5">{i.quantity} {i.unit}</p></div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 font-semibold text-slate-700">{i.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HR */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Add Staff Member</h2>
                <input required value={hrName} onChange={(e) => setHrName(e.target.value)} placeholder="Full Name" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <input required value={hrRole} onChange={(e) => setHrRole(e.target.value)} placeholder="Designation" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <input value={hrPhone} onChange={(e) => setHrPhone(e.target.value)} placeholder="Phone" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Add Staff</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {hrStaff.filter((s) => s.wing === activeWing).map((s) => (
                  <div key={s.id} className="px-6 py-4 text-xs flex justify-between items-center">
                    <div><strong className="text-sm text-slate-900">{s.name}</strong><p className="text-slate-500 mt-0.5">{s.roleTitle} • {s.phone}</p></div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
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
                className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
              >
                <h2 className="font-bold text-sm">Publish Official Circular</h2>
                <select value={notAud} onChange={(e) => setNotAud(e.target.value as CampusNotification["audience"])} className="w-full p-2.5 bg-slate-50 border rounded-lg">
                  <option>All</option><option>Students</option><option>Parents</option><option>Faculty & Staff</option>
                </select>
                <input required value={notTitle} onChange={(e) => setNotTitle(e.target.value)} placeholder="Notice Headline" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <textarea required value={notMsg} onChange={(e) => setNotMsg(e.target.value)} placeholder="Notice Message" className="w-full p-2.5 bg-slate-50 border rounded-lg" />
                <button type="submit" className={`w-full py-2.5 rounded-lg text-white font-semibold cursor-pointer ${wingMeta.button}`}>Publish Notice</button>
              </form>
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {notices.filter((n) => n.wing === "All" || n.wing === activeWing).map((n) => (
                  <div key={n.id} className="px-6 py-4 text-xs">
                    <div className="flex justify-between">
                      <strong className="text-sm text-slate-900">{n.title}</strong>
                      <span className="text-[11px] text-slate-500">{n.dateLabel} • {n.audience}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{n.message}</p>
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
          <form onSubmit={handlePayFee} className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-lg">Collect Fee — {payingStudent.name}</h3>
            <input required type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg font-bold" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setPayingStudent(null)} className="flex-1 py-2.5 bg-slate-100 rounded-lg font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="flex-1 py-2.5 bg-emerald-700 text-white rounded-lg font-semibold cursor-pointer">Confirm Payment</button>
            </div>
          </form>
        </div>
      )}

      {/* RECEIPT MODAL */}
      {receiptStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="text-center border-b border-dashed pb-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Official Fee Receipt</p>
              <h3 className="font-bold text-lg">{WING_META[receiptStudent.wing].name}</h3>
            </div>
            <div className="text-xs space-y-2 py-2">
              <div className="flex justify-between"><span>Student:</span><strong>{receiptStudent.name}</strong></div>
              <div className="flex justify-between"><span>Roll ID:</span><strong className="font-mono">{receiptStudent.id}</strong></div>
              <div className="flex justify-between"><span>Paid:</span><strong className="text-emerald-700">₹{receiptStudent.paidFee.toLocaleString("en-IN")}</strong></div>
              <div className="flex justify-between border-t pt-2"><span>Balance Due:</span><strong className="text-rose-700">₹{Math.max(0, receiptStudent.totalFee - receiptStudent.paidFee).toLocaleString("en-IN")}</strong></div>
            </div>
            <div className="flex gap-2 print:hidden">
              <button onClick={() => window.print()} className="flex-1 py-2 bg-slate-900 text-white rounded-lg font-semibold cursor-pointer">Print</button>
              <button onClick={() => setReceiptStudent(null)} className="flex-1 py-2 bg-slate-100 rounded-lg font-semibold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}