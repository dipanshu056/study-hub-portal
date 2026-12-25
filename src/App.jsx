import React, { useState, useEffect } from "react";
import {
  RefreshCw, ShieldCheck, ArrowLeft, FlaskConical,
  Calculator, Globe, BookOpen, Languages, ChevronRight, Clock,
  CheckCircle2, Download, Sparkles, Lock, UserX, Settings, KeyRound,
  FileText, ClipboardList, ArrowRight, Layers, Trophy,
  PlayCircle, Bell, XCircle, Search, Sun, Moon, Timer, Printer, UserCheck
} from "lucide-react";

// Paste your Google Apps Script Web App URL here:
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyvCUgPSX6IZSGaLLapEBnylSY1NfGIr0qfoBbYwaScWVyaI5yWlbzqfk5m9j8kk9oeHA/exec";

const CLASSES = [
  { id: "Class 6", label: "Class 6th", tag: "Middle School", color: "from-sky-500 to-cyan-600" },
  { id: "Class 7", label: "Class 7th", tag: "Middle School", color: "from-teal-500 to-emerald-600" },
  { id: "Class 8", label: "Class 8th", tag: "Foundation", color: "from-indigo-500 to-blue-600" },
  { id: "Class 9", label: "Class 9th", tag: "Secondary", color: "from-violet-500 to-purple-600" },
  { id: "Class 10", label: "Class 10th", tag: "Board Exam", color: "from-rose-500 to-orange-500" }
];

const SUBJECTS = [
  {
    id: "Science",
    name: "Science",
    subtitle: "Physics, Chemistry & Biology",
    icon: FlaskConical,
    gradient: "from-blue-600 to-cyan-500",
    lightBg: "bg-blue-50 text-blue-600",
    accentText: "text-blue-600"
  },
  {
    id: "Mathematics",
    name: "Mathematics",
    subtitle: "Algebra, Geometry & Arithmetic",
    icon: Calculator,
    gradient: "from-indigo-600 to-violet-600",
    lightBg: "bg-indigo-50 text-indigo-600",
    accentText: "text-indigo-600"
  },
  {
    id: "Social Science",
    name: "Social Science (SST)",
    subtitle: "History, Geography & Civics",
    icon: Globe,
    gradient: "from-amber-500 to-orange-500",
    lightBg: "bg-amber-50 text-amber-600",
    accentText: "text-amber-600"
  },
  {
    id: "English",
    name: "English",
    subtitle: "Literature, Grammar & Writing",
    icon: BookOpen,
    gradient: "from-emerald-600 to-teal-500",
    lightBg: "bg-emerald-50 text-emerald-600",
    accentText: "text-emerald-600"
  },
  {
    id: "Hindi",
    name: "Hindi",
    subtitle: "Literature & Vyakaran",
    icon: Languages,
    gradient: "from-rose-600 to-pink-500",
    lightBg: "bg-rose-50 text-rose-600",
    accentText: "text-rose-600"
  }
];

const getSubjectBadge = (subject = "") => {
  const s = subject.toLowerCase();
  if (s.includes("sci")) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (s.includes("math")) return "bg-indigo-100 text-indigo-800 border-indigo-200";
  if (s.includes("social") || s.includes("sst")) return "bg-amber-100 text-amber-800 border-amber-200";
  if (s.includes("eng")) return "bg-sky-100 text-sky-800 border-sky-200";
  if (s.includes("hin")) return "bg-rose-100 text-rose-800 border-rose-200";
  return "bg-slate-100 text-slate-800 border-slate-200";
};

function getPlayCircleEmbedUrl(url) {
  if (!url) return null;
  const cleanUrl = String(url).trim();
  if (cleanUrl.includes("/embed/") || cleanUrl.includes("/videos/embed/")) return cleanUrl;

  const watchMatch = cleanUrl.match(/^(https?:\/\/[^/]+)\/(?:videos\/watch|watch|w)\/([a-zA-Z0-9_-]+)/);
  if (watchMatch) {
    return `${watchMatch[1]}/videos/embed/${watchMatch[2]}`;
  }
  return cleanUrl.startsWith("http") ? cleanUrl : null;
}

function formatDuration(totalSeconds) {
  const secs = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  return `${String(mins).padStart(2, "0")}m ${String(remSecs).padStart(2, "0")}s`;
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [appData, setAppData] = useState({
    materials: [],
    tests: [],
    questions: [],
    results: [],
    blocked: [],
    settings: {
      Portal_Name: "SKPS Study Hub",
      Portal_Subtitle: "Sunder Kiran Public School • Class 6th – 10th",
      Notice_Text: "",
      Single_Attempt: "Yes"
    }
  });
  const [loading, setLoading] = useState(false);

  // Student Profile State (Auto-saved in localStorage)
  const [studentName, setStudentName] = useState(() => localStorage.getItem("skps_student_name") || "");
  const [studentClass, setStudentClass] = useState(() => localStorage.getItem("skps_student_class") || "Class 10");
  const [classRoll, setClassRoll] = useState(() => localStorage.getItem("skps_student_roll") || "");
  const [isStudentReady, setIsStudentReady] = useState(() => Boolean(localStorage.getItem("skps_student_name")));

  // Navigation States
  const [view, setView] = useState(() => (localStorage.getItem("skps_student_name") ? "home" : "onboarding"));
  const [selectedSubject, setSelectedSubject] = useState("Science");
  const [subTab, setSubTab] = useState("Notes");

  // Score Lookup & Leaderboard States
  const [lookupRoll, setLookupRoll] = useState(() => localStorage.getItem("skps_student_roll") || "");
  const [leaderboardTest, setLeaderboardTest] = useState(null);

  // Exam States (Includes Countdown + Live Elapsed Stopwatch + Question Palette)
  const [activeTest, setActiveTest] = useState(null);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [enteredTestCode, setEnteredTestCode] = useState("");
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [lastScore, setLastScore] = useState({ score: 0, total: 0, timeTaken: "00m 00s" });
  const [submitting, setSubmitting] = useState(false);

  // Admin States
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [adminTab, setAdminTab] = useState("results");
  const [selectedResultTest, setSelectedResultTest] = useState(null);

  // Create Test Form States
  const [newTestClass, setNewTestClass] = useState("Class 10");
  const [newTestSub, setNewTestSub] = useState("Science");
  const [newTestName, setNewTestName] = useState("");
  const [newTestTimer, setNewTestTimer] = useState(15);
  const [newTestCode, setNewTestCode] = useState("");
  const [bulkJsonInput, setBulkJsonInput] = useState("");
  const [showBulkBox, setShowBulkBox] = useState(true);
  const [newQuestions, setNewQuestions] = useState([
    { question: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" }
  ]);

  // Upload Material / Video Form States
  const [matClass, setMatClass] = useState("Class 10");
  const [matSub, setMatSub] = useState("Science");
  const [matType, setMatType] = useState("Notes");
  const [matTitle, setMatTitle] = useState("");
  const [matLink, setMatLink] = useState("");

  // Block Student Form States
  const [blkName, setBlkName] = useState("");
  const [blkRoll, setBlkRoll] = useState("");
  const [blkReason, setBlkReason] = useState("");

  // Settings Form States
  const [setPortalName, setSetPortalName] = useState("SKPS Study Hub");
  const [setPortalSub, setSetPortalSub] = useState("Sunder Kiran Public School • Class 6th – 10th");
  const [setNoticeText, setSetNoticeText] = useState("");
  const [setSingleAttempt, setSetSingleAttempt] = useState("Yes");
  const [newAdminPin, setNewAdminPin] = useState("");

  useEffect(() => {
    fetchAllData();
  }, []);

  // Live Elapsed Stopwatch
  useEffect(() => {
    if (view !== "exam" || !activeTest || submitting) return;
    const stopwatch = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(stopwatch);
  }, [view, activeTest, submitting]);

  // Countdown Timer
  useEffect(() => {
    if (view !== "exam" || !activeTest || Number(activeTest.Timer_Minutes) <= 0 || submitting) return;
    if (timeLeft <= 0) {
      alert("Time is up! Your test is being submitted automatically.");
      submitExam();
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [view, timeLeft, submitting]);

  const fetchAllData = async () => {
    if (!SCRIPT_URL || SCRIPT_URL.includes("PASTE_YOUR")) return;
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL);
      const json = await res.json();
      if (json.status === "success") {
        const pName =
          !json.settings?.Portal_Name ||
          json.settings.Portal_Name === "Study & Exam Portal" ||
          json.settings.Portal_Name === "Dipanshu's Study Hub"
            ? "SKPS Study Hub"
            : json.settings.Portal_Name;
        const pSub = json.settings?.Portal_Subtitle || "Sunder Kiran Public School • Class 6th – 10th";
        const nText = json.settings?.Notice_Text || "";
        const sAttempt = json.settings?.Single_Attempt || "Yes";

        setAppData({
          ...json,
          settings: {
            Portal_Name: pName,
            Portal_Subtitle: pSub,
            Notice_Text: nText,
            Single_Attempt: sAttempt
          }
        });
        setSetPortalName(pName);
        setSetPortalSub(pSub);
        setSetNoticeText(nText);
        setSetSingleAttempt(sAttempt);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const enterStudentPortal = () => {
    if (!studentName.trim()) {
      alert("Please enter your Full Name to continue.");
      return;
    }
    localStorage.setItem("skps_student_name", studentName.trim());
    localStorage.setItem("skps_student_class", studentClass);
    if (classRoll.trim()) {
      localStorage.setItem("skps_student_roll", classRoll.trim());
      setLookupRoll(classRoll.trim());
    }
    setIsStudentReady(true);
    setView("home");
  };

  const openSubject = (subId) => {
    setSelectedSubject(subId);
    setSubTab("Notes");
    setSearchQuery("");
    setView("subject");
  };

  const prepareExam = (test) => {
    const qs = appData.questions.filter((q) => q.Test_ID === test.Test_ID);
    if (qs.length === 0) {
      alert("No questions have been added to this test yet.");
      return;
    }
    setActiveTest(test);
    setActiveQuestions(qs);
    setAnswers({});
    setEnteredTestCode("");
    setView("test-intro");
  };

  const beginExam = () => {
    const cleanName = studentName.trim();
    const cleanRoll = classRoll.trim();

    if (!cleanName || !cleanRoll) {
      alert("Please enter both your Full Name and Roll Number.");
      return;
    }

    localStorage.setItem("skps_student_name", cleanName);
    localStorage.setItem("skps_student_roll", cleanRoll);

    const isBlocked = (appData.blocked || []).some((b) => {
      const bName = String(b.Student_Name || "").trim().toLowerCase();
      const bRoll = String(b.Class_Roll || "").trim().toLowerCase();
      return (
        (bRoll && bRoll === cleanRoll.toLowerCase()) ||
        (bName && bName === cleanName.toLowerCase())
      );
    });

    if (isBlocked) {
      alert("Access Denied: You have been blocked by the Admin from taking online tests.");
      return;
    }

    if (appData.settings?.Single_Attempt === "Yes") {
      const alreadyAttempted = (appData.results || []).some(
        (r) =>
          String(r.Class || "").trim().toLowerCase() === studentClass.toLowerCase() &&
          String(r.Class_Roll || "").trim().toLowerCase() === cleanRoll.toLowerCase() &&
          String(r.Test_Name || "").trim().toLowerCase() === String(activeTest.Test_Name || "").trim().toLowerCase()
      );
      if (alreadyAttempted) {
        alert(`Attempt Blocked: Roll Number "${cleanRoll}" in ${studentClass} has already submitted "${activeTest.Test_Name}".`);
        return;
      }
    }

    const requiredCode = String(activeTest.Access_Code || "").trim();
    if (requiredCode !== "") {
      if (enteredTestCode.trim() !== requiredCode) {
        alert("Invalid Test Access Code! Please enter the correct code shared by your teacher.");
        return;
      }
    }

    const mins = Number(activeTest.Timer_Minutes);
    if (mins > 0) setTimeLeft(mins * 60);
    setElapsedSeconds(0);
    setView("exam");
  };

  const submitExam = async () => {
    if (submitting) return;
    setSubmitting(true);
    let score = 0;
    activeQuestions.forEach((q, idx) => {
      if ((answers[idx] || "").toUpperCase() === String(q.Correct_Option).trim().toUpperCase()) {
        score++;
      }
    });

    const formattedTimeTaken = formatDuration(elapsedSeconds);

    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "submit_result",
          studentName: studentName.trim(),
          studentClass: studentClass,
          classRoll: classRoll.trim(),
          subject: activeTest.Subject,
          testName: activeTest.Test_Name,
          score,
          totalMarks: activeQuestions.length,
          timeTaken: formattedTimeTaken
        })
      });
      const json = await res.json();
      if (json.status === "error") {
        alert(json.message);
        setView("home");
        return;
      }
      setLastScore({ score, total: activeQuestions.length, timeTaken: formattedTimeTaken });
      setLookupRoll(classRoll.trim());
      setView("result");
      fetchAllData();
    } catch (e) {
      alert("Error saving result. Please check your internet connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const openAdminLogin = () => {
    if (adminPin) {
      setView("admin");
    } else {
      setPinInput("");
      setShowPinModal(true);
    }
  };

  const handleAdminLogin = async () => {
    if (!pinInput.trim()) return;
    setVerifyingPin(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "verify_pin", pin: pinInput.trim() })
      });
      const json = await res.json();
      if (json.status === "success") {
        setAdminPin(pinInput.trim());
        setShowPinModal(false);
        setSelectedResultTest(null);
        setView("admin");
      } else {
        alert("Incorrect Admin PIN!");
      }
    } catch (e) {
      alert("Could not verify PIN. Check your internet or Apps Script deployment.");
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleBulkImport = () => {
    if (!bulkJsonInput.trim()) {
      alert("Please paste the AI-generated question block first.");
      return;
    }
    try {
      const cleaned = bulkJsonInput.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("Invalid format");
      const formatted = parsed.map((item) => ({
        question: item.question || item.Question || "",
        optionA: item.optionA || item.Option_A || item.A || "",
        optionB: item.optionB || item.Option_B || item.B || "",
        optionC: item.optionC || item.Option_C || item.C || "",
        optionD: item.optionD || item.Option_D || item.D || "",
        correctOption: String(item.correctOption || item.Correct_Option || item.answer || "A").trim().toUpperCase()
      }));
      setNewQuestions(formatted);
      setBulkJsonInput("");
      alert(`${formatted.length} questions imported successfully!`);
    } catch (err) {
      alert("Could not read the pasted format. Please copy the exact code block provided by AI.");
    }
  };

  const saveNewTest = async () => {
    if (!newTestName.trim() || newQuestions.length === 0) {
      alert("Please enter a Test Title and at least 1 question.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "add_test",
          pin: adminPin,
          studentClass: newTestClass,
          subject: newTestSub,
          testName: newTestName.trim(),
          timerMinutes: newTestTimer || 0,
          accessCode: newTestCode.trim(),
          questions: newQuestions
        })
      });
      const json = await res.json();
      if (json.status === "success") {
        alert(`Test published for ${newTestClass}!`);
        setNewTestName("");
        setNewTestCode("");
        setNewQuestions([{ question: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" }]);
        fetchAllData();
      } else {
        alert("Error: " + json.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const saveMaterial = async () => {
    if (!matTitle.trim() || !matLink.trim()) {
      alert("Please enter both Title and Link.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "add_material",
          pin: adminPin,
          studentClass: matClass,
          subject: matSub,
          type: matType,
          title: matTitle.trim(),
          link: matLink.trim()
        })
      });
      const json = await res.json();
      if (json.status === "success") {
        alert(`${matType} published for ${matClass}!`);
        setMatTitle("");
        setMatLink("");
        fetchAllData();
      } else {
        alert("Error: " + json.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (sheetName, id, newStatus) => {
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "toggle_status", pin: adminPin, sheetName, id, newStatus })
      });
      const json = await res.json();
      if (json.status === "success") fetchAllData();
      else alert("Error: " + json.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockStudent = async () => {
    if (!blkName.trim() && !blkRoll.trim()) {
      alert("Please enter either Student Name or Roll Number to block.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "block_student",
          pin: adminPin,
          studentName: blkName.trim(),
          classRoll: blkRoll.trim(),
          reason: blkReason.trim()
        })
      });
      const json = await res.json();
      if (json.status === "success") {
        alert("Student added to Blocklist.");
        setBlkName("");
        setBlkRoll("");
        setBlkReason("");
        fetchAllData();
      } else {
        alert("Error: " + json.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUnblockStudent = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "unblock_student", pin: adminPin, id })
      });
      const json = await res.json();
      if (json.status === "success") fetchAllData();
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "update_settings",
          pin: adminPin,
          portalName: setPortalName.trim() || "SKPS Study Hub",
          portalSubtitle: setPortalSub.trim() || "Sunder Kiran Public School • Class 6th – 10th",
          noticeText: setNoticeText.trim(),
          singleAttempt: setSingleAttempt,
          newPin: newAdminPin.trim()
        })
      });
      const json = await res.json();
      if (json.status === "success") {
        if (newAdminPin.trim()) {
          setAdminPin(newAdminPin.trim());
          setNewAdminPin("");
        }
        alert("Admin settings updated successfully!");
        fetchAllData();
      } else {
        alert("Error: " + json.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (appData.results.length === 0) return alert("No results available to download.");
    const headers = ["Timestamp", "Student_Name", "Class", "Class_Roll", "Subject", "Test_Name", "Score", "Total_Marks", "Time_Taken"];
    const rows = [headers.join(",")];
    appData.results.forEach((r) => {
      rows.push(headers.map((h) => `"${String(r[h] || "").replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "All_Student_Exam_Results.csv";
    a.click();
  };

  const portalTitle = appData.settings?.Portal_Name || "SKPS Study Hub";
  const portalSubtitle = appData.settings?.Portal_Subtitle || "Sunder Kiran Public School • Class 6th – 10th";
  const noticeText = appData.settings?.Notice_Text || "";

  const getTestLeaderboard = (test) => {
    return (appData.results || [])
      .filter(
        (r) =>
          String(r.Test_Name || "").trim() === String(test.Test_Name || "").trim() &&
          (!r.Class || r.Class === (test.Class || studentClass))
      )
      .sort((a, b) => Number(b.Score) - Number(a.Score))
      .slice(0, 5);
  };

  const classLiveTests = appData.tests.filter(
    (t) => t.Status === "Live" && (!t.Class || t.Class === studentClass)
  );
  const classLiveNotes = appData.materials.filter(
    (m) => m.Status === "Live" && m.Type !== "Video" && (!m.Class || m.Class === studentClass)
  );
  const classLiveVideos = appData.materials.filter(
    (m) => m.Status === "Live" && m.Type === "Video" && (!m.Class || m.Class === studentClass)
  );

  // Recent items for Home Dashboard
  const recentClassMaterials = appData.materials
    .filter((m) => m.Status === "Live" && (!m.Class || m.Class === studentClass))
    .slice(-3)
    .reverse();

  const cardBg = darkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-800";
  const inputBg = darkMode
    ? "bg-slate-800 border-slate-700 text-white placeholder-slate-400"
    : "bg-white border-slate-300 text-slate-900 placeholder-slate-400";

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-slate-100"
          : "bg-gradient-to-br from-slate-50 via-blue-50/40 to-amber-50/30 text-slate-800"
      }`}
    >
      {/* ROYAL BLUE + GOLD SCHOOL HEADER WITH SKPS CREST LOGO */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white shadow-lg border-b-2 border-amber-400 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div
            onClick={() => setView(isStudentReady ? "home" : "onboarding")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-blue-950 flex flex-col items-center justify-center shadow-md ring-2 ring-amber-300/60 shrink-0 group-hover:scale-105 transition">
              <span className="font-black text-sm leading-none tracking-tighter">SKPS</span>
              <span className="text-[7px] font-extrabold uppercase tracking-widest mt-0.5">KHANPUR</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  {portalTitle}
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Digital Portal
                </span>
              </div>
              <p className="text-xs text-blue-200 font-medium">
                {portalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 border border-white/10 transition"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={fetchAllData}
              title="Refresh Data from Sheet"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-amber-300" : ""}`} />
            </button>

            {view === "admin" ? (
              <button
                onClick={() => setView(isStudentReady ? "home" : "onboarding")}
                className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-blue-950 font-extrabold text-xs sm:text-sm shadow transition"
              >
                Student View
              </button>
            ) : (
              <button
                onClick={openAdminLogin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-blue-950 font-extrabold text-xs sm:text-sm shadow-md transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* LIVE NOTICE BOARD STRIP */}
      {noticeText && (
        <div className="bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400 text-blue-950 text-xs sm:text-sm py-2 px-4 font-bold shadow-sm print:hidden">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 text-center">
            <Bell className="w-4 h-4 shrink-0 animate-bounce" />
            <span>{noticeText}</span>
          </div>
        </div>
      )}

      {loading && (
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 text-white text-xs py-1.5 text-center font-semibold print:hidden">
          Syncing latest notes, videos & online tests...
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-10">
        {/* VIEW 0: 2-COLUMN SPLIT HERO STUDENT ONBOARDING */}
        {view === "onboarding" && (
          <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-blue-800/70 relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* LEFT COLUMN: SCHOOL IDENTITY, HIGHLIGHTS & STATS */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-full">
                    <Sparkles className="w-3.5 h-3.5" /> Sunder Kiran Public School
                  </span>
                </div>

                <div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                    Smart Learning &{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300">
                      Online Exam Hub
                    </span>
                  </h2>
                  <p className="text-blue-100/80 text-sm sm:text-base mt-3 leading-relaxed">
                    Access chapter-wise revision notes, sample papers, PlayCircle video lectures, and timed MCQ mock tests—all in one place for Classes 6th to 10th.
                  </p>
                </div>

                {/* Feature Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                    <FileText className="w-5 h-5 text-emerald-300 mb-1.5" />
                    <div className="text-xs font-bold text-white">PDF Notes</div>
                    <div className="text-[11px] text-blue-200/70 mt-0.5">Chapter summaries</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                    <PlayCircle className="w-5 h-5 text-cyan-300 mb-1.5" />
                    <div className="text-xs font-bold text-white">Video Lessons</div>
                    <div className="text-[11px] text-blue-200/70 mt-0.5">PlayCircle lectures</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                    <Trophy className="w-5 h-5 text-amber-300 mb-1.5" />
                    <div className="text-xs font-bold text-white">Live Ranking</div>
                    <div className="text-[11px] text-blue-200/70 mt-0.5">Instant scorecards</div>
                  </div>
                </div>

                {/* Quick Resume Banner if previous session exists */}
                {studentName && (
                  <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-emerald-200">Saved Student Profile</p>
                        <p className="text-sm font-bold text-white">
                          {studentName} • {studentClass} {classRoll ? `(${classRoll})` : ""}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={enterStudentPortal}
                      className="shrink-0 bg-emerald-400 hover:bg-emerald-300 text-blue-950 font-extrabold text-xs px-4 py-2 rounded-xl transition"
                    >
                      Resume →
                    </button>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: GLASSMORPHISM STUDENT LOGIN CARD */}
              <div className="lg:col-span-6">
                <div className="bg-white/10 backdrop-blur-xl border border-white/15 p-6 sm:p-7 rounded-3xl shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h3 className="text-base sm:text-lg font-extrabold text-white">Student Portal Entry</h3>
                    <button
                      type="button"
                      onClick={openAdminLogin}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Teacher Login
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && enterStudentPortal()}
                        placeholder="e.g. Aarav Verma"
                        className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-blue-800 text-white placeholder-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200 mb-1.5">
                        Roll No.
                      </label>
                      <input
                        type="text"
                        value={classRoll}
                        onChange={(e) => setClassRoll(e.target.value)}
                        placeholder="e.g. 14"
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-900/90 border border-blue-800 text-white placeholder-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200 mb-2">
                      Select Your Class *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {CLASSES.map((cls) => {
                        const selected = studentClass === cls.id;
                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => setStudentClass(cls.id)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              selected
                                ? `bg-gradient-to-br ${cls.color} border-amber-300 text-white shadow-lg scale-[1.02]`
                                : "bg-slate-900/70 border-slate-700/80 text-slate-300 hover:border-amber-400/50"
                            }`}
                          >
                            <div className="font-bold text-sm">{cls.label}</div>
                            <div className={`text-[10px] mt-0.5 ${selected ? "text-white/90" : "text-slate-400"}`}>
                              {cls.tag}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={enterStudentPortal}
                    className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-blue-950 font-extrabold py-3.5 rounded-xl transition shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <span>Enter {studentClass} Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="absolute -right-20 -top-20 w-72 h-72 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
          </div>
        )}

        {/* VIEW 1: SUBJECT SELECTION (CLASS-FILTERED DASHBOARD + HERO STATS + RECENT UPLOADS) */}
        {view === "home" && (
          <div>
            <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-8 mb-8 text-white shadow-lg border border-blue-800/70 relative overflow-hidden">
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-full mb-3">
                    <Layers className="w-3.5 h-3.5" /> {studentClass} {classRoll ? `• Roll ${classRoll}` : ""} • Sunder Kiran Public School
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Welcome back, <span className="text-amber-300">{studentName}</span>!
                  </h2>
                  <p className="text-blue-100/80 text-sm sm:text-base mt-1.5 max-w-xl">
                    "Consistent practice today builds tomorrow's board topper." Select a subject below to begin.
                  </p>

                  <div className="flex flex-wrap gap-2.5 mt-5">
                    <button
                      onClick={() => setView("my-scores")}
                      className="bg-amber-400 hover:bg-amber-300 text-blue-950 text-xs font-extrabold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Trophy className="w-4 h-4" /> Check My Results
                    </button>
                    <button
                      onClick={() => setView("onboarding")}
                      className="bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                    >
                      Change Student / Class
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center shrink-0">
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 rounded-2xl">
                    <div className="text-2xl font-black text-amber-300">{classLiveTests.length}</div>
                    <div className="text-[11px] font-semibold text-blue-100 mt-0.5">Live Tests</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 rounded-2xl">
                    <div className="text-2xl font-black text-emerald-300">{classLiveNotes.length}</div>
                    <div className="text-[11px] font-semibold text-blue-100 mt-0.5">Notes/PDFs</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 rounded-2xl">
                    <div className="text-2xl font-black text-cyan-300">{classLiveVideos.length}</div>
                    <div className="text-[11px] font-semibold text-blue-100 mt-0.5">Lectures</div>
                  </div>
                </div>
              </div>
              <div className="hidden md:block absolute -right-10 -bottom-12 w-56 h-56 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
            </div>

            <div className="mb-5 flex items-center justify-between">
              <h3 className={`text-lg sm:text-xl font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                {studentClass} Subjects
              </h3>
              <span className="text-xs font-bold text-blue-800 bg-amber-200/80 px-3 py-1 rounded-full">
                5 Core Subjects
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SUBJECTS.map((sub) => {
                const Icon = sub.icon;
                const matCount = appData.materials.filter(
                  (m) =>
                    m.Subject === sub.id &&
                    m.Status === "Live" &&
                    (!m.Class || m.Class === studentClass)
                ).length;
                const testCount = appData.tests.filter(
                  (t) =>
                    t.Subject === sub.id &&
                    t.Status === "Live" &&
                    (!t.Class || t.Class === studentClass)
                ).length;

                return (
                  <div
                    key={sub.id}
                    onClick={() => openSubject(sub.id)}
                    className={`${cardBg} border hover:border-amber-400 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 shadow-sm hover:shadow-xl hover:-translate-y-1 group`}
                  >
                    <div className={`h-2 w-full bg-gradient-to-r ${sub.gradient}`} />
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-12 h-12 ${sub.lightBg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${getSubjectBadge(sub.id)}`}>
                          <span>{matCount} Items</span>
                          <span>•</span>
                          <span>{testCount} Tests</span>
                        </div>
                      </div>
                      <h3 className={`text-lg font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>{sub.name}</h3>
                      <p className={`text-sm mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{sub.subtitle}</p>
                      <div className={`mt-5 pt-3.5 border-t ${darkMode ? "border-slate-800" : "border-slate-100"} flex items-center justify-between text-xs font-bold ${darkMode ? "text-amber-400" : sub.accentText}`}>
                        <span>Open {studentClass} Resources</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RECENTLY ADDED FOR THIS CLASS */}
            {recentClassMaterials.length > 0 && (
              <div className="mt-10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-base sm:text-lg font-bold flex items-center gap-2 ${darkMode ? "text-white" : "text-slate-900"}`}>
                    <Sparkles className="w-4 h-4 text-amber-500" /> Recently Added for {studentClass}
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recentClassMaterials.map((item) => (
                    <div
                      key={item.ID}
                      onClick={() => {
                        setSelectedSubject(item.Subject);
                        setSubTab(item.Type === "Video" ? "Video" : item.Type);
                        setView("subject");
                      }}
                      className={`${cardBg} border hover:border-amber-400 rounded-2xl p-4 cursor-pointer transition shadow-sm flex items-center justify-between gap-3`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSubjectBadge(item.Subject)}`}>
                            {item.Subject}
                          </span>
                          <span className="text-[10px] font-semibold opacity-60">{item.Type}</span>
                        </div>
                        <h4 className="font-bold text-sm truncate mt-1.5">{item.Title}</h4>
                      </div>
                      <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: SUBJECT RESOURCES */}
        {view === "subject" && (
          <div>
            <button
              onClick={() => setView("home")}
              className={`inline-flex items-center gap-1.5 text-sm font-semibold mb-6 ${
                darkMode ? "text-slate-300 hover:text-amber-400" : "text-slate-600 hover:text-blue-700"
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Back to {studentClass} Subjects
            </button>

            <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 mb-6 shadow-md border border-blue-800/60">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-950 bg-amber-400 px-2.5 py-0.5 rounded-lg">
                      {studentClass}
                    </span>
                    <span className="text-xs text-blue-200">• {studentName}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
                    {SUBJECTS.find((s) => s.id === selectedSubject)?.name}
                  </h2>
                </div>
                <div className="flex flex-wrap bg-white/10 p-1 rounded-xl self-start lg:self-center gap-1">
                  {[
                    { id: "Notes", label: "Notes" },
                    { id: "Sample Paper", label: "Sample Papers" },
                    { id: "Video", label: "PlayCircle Lessons" },
                    { id: "Tests", label: "Online Tests" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSubTab(tab.id)}
                      className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                        subTab === tab.id ? "bg-amber-400 text-blue-950 shadow-sm" : "text-blue-100 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 relative">
                <Search className="w-4 h-4 text-blue-300 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${selectedSubject} ${subTab.toLowerCase()} by chapter or title...`}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-900/90 border border-blue-800 text-white placeholder-blue-300/60 focus:border-amber-400 outline-none"
                />
              </div>
            </div>

            {/* TAB CONTENT: NOTES / SAMPLE PAPER */}
            {(subTab === "Notes" || subTab === "Sample Paper") && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(() => {
                  const items = appData.materials.filter(
                    (m) =>
                      m.Subject === selectedSubject &&
                      m.Type === subTab &&
                      m.Status === "Live" &&
                      (!m.Class || m.Class === studentClass) &&
                      String(m.Title || "").toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  if (items.length === 0) {
                    return (
                      <div className={`col-span-2 ${cardBg} border rounded-2xl p-10 text-center opacity-80 shadow-sm`}>
                        <FileText className="w-9 h-9 opacity-40 mx-auto mb-2" />
                        No {subTab.toLowerCase()}s found for <strong>{studentClass} {selectedSubject}</strong>.
                      </div>
                    );
                  }
                  return items.map((item) => (
                    <div key={item.ID} className={`${cardBg} border hover:border-amber-400 rounded-2xl p-5 flex items-center justify-between gap-4 transition shadow-sm`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getSubjectBadge(item.Subject)}`}>
                            {item.Type}
                          </span>
                          <span className="text-[11px] font-semibold opacity-70">{item.Class || studentClass}</span>
                        </div>
                        <h4 className="font-bold mt-1.5">{item.Title}</h4>
                      </div>
                      <a href={item.Link} target="_blank" rel="noreferrer" className="shrink-0 bg-blue-900 hover:bg-amber-400 hover:text-blue-950 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition">
                        Open PDF
                      </a>
                    </div>
                  ));
                })()}
              </div>
            )}

            {/* TAB CONTENT: PLAYCIRCLE VIDEO LESSONS */}
            {subTab === "Video" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(() => {
                  const videos = appData.materials.filter(
                    (m) =>
                      m.Subject === selectedSubject &&
                      m.Type === "Video" &&
                      m.Status === "Live" &&
                      (!m.Class || m.Class === studentClass) &&
                      String(m.Title || "").toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  if (videos.length === 0) {
                    return (
                      <div className={`col-span-2 ${cardBg} border rounded-2xl p-10 text-center opacity-80 shadow-sm`}>
                        <PlayCircle className="w-10 h-10 text-indigo-400 mx-auto mb-2" />
                        No PlayCircle lectures found for <strong>{studentClass} {selectedSubject}</strong>.
                      </div>
                    );
                  }
                  return videos.map((vid) => {
                    const playCircleEmbed = getPlayCircleEmbedUrl(vid.Link);
                    return (
                      <div key={vid.ID} className={`${cardBg} border rounded-2xl overflow-hidden shadow-sm`}>
                        {playCircleEmbed ? (
                          <div className="aspect-video w-full bg-slate-950">
                            <iframe
                              className="w-full h-full"
                              src={playCircleEmbed}
                              title={vid.Title}
                              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="p-6 bg-indigo-500/10 text-center">
                            <a href={vid.Link} target="_blank" rel="noreferrer" className="text-indigo-500 font-bold underline">
                              Watch Lecture on PlayCircle
                            </a>
                          </div>
                        )}
                        <div className="p-4 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">PlayCircle Lesson</span>
                            <h4 className="font-bold mt-1">{vid.Title}</h4>
                          </div>
                          <button
                            onClick={() => setSubTab("Tests")}
                            className="shrink-0 text-xs font-bold text-amber-600 hover:bg-amber-500/10 px-3 py-2 rounded-lg transition"
                          >
                            Take Quiz →
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}

            {/* TAB CONTENT: ONLINE TESTS + TOP 5 LEADERBOARD */}
            {subTab === "Tests" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(() => {
                  const tests = appData.tests.filter(
                    (t) =>
                      t.Subject === selectedSubject &&
                      t.Status === "Live" &&
                      (!t.Class || t.Class === studentClass) &&
                      String(t.Test_Name || "").toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  if (tests.length === 0) {
                    return (
                      <div className={`col-span-2 ${cardBg} border rounded-2xl p-10 text-center opacity-80 shadow-sm`}>
                        <ClipboardList className="w-9 h-9 opacity-40 mx-auto mb-2" />
                        No live online tests found for <strong>{studentClass} {selectedSubject}</strong>.
                      </div>
                    );
                  }
                  return tests.map((test, idx) => {
                    const qCount = appData.questions.filter((q) => q.Test_ID === test.Test_ID).length;
                    const hasCode = String(test.Access_Code || "").trim() !== "";
                    return (
                      <div key={test.Test_ID} className={`${cardBg} border hover:border-amber-400 rounded-2xl p-5 flex flex-col justify-between gap-4 transition shadow-sm`}>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getSubjectBadge(test.Subject)}`}>
                              {test.Class || studentClass} • {test.Subject}
                            </span>
                            {idx === 0 && (
                              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-blue-950 px-2 py-0.5 rounded-full">
                                NEW
                              </span>
                            )}
                            {hasCode && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                                <Lock className="w-3 h-3" /> Code Required
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-lg mt-2">{test.Test_Name}</h4>
                          <p className="text-xs opacity-70 mt-1">
                            {qCount} Questions • {Number(test.Timer_Minutes) > 0 ? `${test.Timer_Minutes} Mins` : "No Time Limit"}
                          </p>
                        </div>

                        <div className={`flex items-center justify-between gap-2 pt-3 border-t ${darkMode ? "border-slate-800" : "border-slate-100"}`}>
                          <button
                            onClick={() => setLeaderboardTest(test)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-2 rounded-xl transition"
                          >
                            <Trophy className="w-3.5 h-3.5" /> Top 5 Rank
                          </button>
                          <button
                            onClick={() => prepareExam(test)}
                            className="bg-blue-900 hover:bg-amber-400 hover:text-blue-950 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition shadow-sm"
                          >
                            Start Test
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: TEST INTRO */}
        {view === "test-intro" && activeTest && (
          <div className={`max-w-md mx-auto ${cardBg} border rounded-3xl p-6 sm:p-8 shadow-md`}>
            <button onClick={() => setView("subject")} className="text-sm opacity-70 hover:opacity-100 mb-4 inline-flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Go Back
            </button>
            <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-lg border mb-2 ${getSubjectBadge(activeTest.Subject)}`}>
              {studentClass} • {activeTest.Subject}
            </span>
            <h3 className="text-xl font-bold">{activeTest.Test_Name}</h3>
            <p className="text-sm opacity-70 mt-1 mb-6">
              Total Questions: {activeQuestions.length} • Duration: {Number(activeTest.Timer_Minutes) > 0 ? `${activeTest.Timer_Minutes} Minutes` : "No Time Limit"}
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">Student Name *</label>
                <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} className={`w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-amber-400 font-medium ${inputBg}`} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">Roll Number *</label>
                <input type="text" value={classRoll} onChange={(e) => setClassRoll(e.target.value)} placeholder="e.g. Roll 14" className={`w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-amber-400 ${inputBg}`} />
              </div>

              {String(activeTest.Access_Code || "").trim() !== "" && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-amber-600 mb-1">Test Access Code *</label>
                  <input
                    type="text"
                    value={enteredTestCode}
                    onChange={(e) => setEnteredTestCode(e.target.value)}
                    placeholder="Enter code provided by teacher"
                    className={`w-full px-3.5 py-2.5 border border-amber-400 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 ${inputBg}`}
                  />
                </div>
              )}

              {appData.settings?.Single_Attempt === "Yes" && (
                <p className={`text-[11px] p-2.5 rounded-lg ${darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
                  Note: Only <strong>1 attempt</strong> is allowed per Roll Number for this test.
                </p>
              )}

              <button onClick={beginExam} className="w-full bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-amber-400 hover:to-amber-500 text-white hover:text-blue-950 font-extrabold py-3.5 rounded-xl transition shadow-md">
                Start Test Now
              </button>
            </div>
          </div>
        )}

        {/* VIEW 4: LIVE EXAM WITH STOPWATCH, COUNTDOWN & CBT QUESTION PALETTE */}
        {view === "exam" && activeTest && (
          <div className="max-w-5xl mx-auto">
            {/* STICKY TOP BAR WITH STOPWATCH & COUNTDOWN */}
            <div className="bg-gradient-to-r from-blue-950 to-indigo-950 text-white rounded-2xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3 sticky top-20 z-20 shadow-lg border border-amber-400/40">
              <div>
                <h3 className="font-bold text-sm sm:text-base">{activeTest.Test_Name}</h3>
                <p className="text-xs text-blue-200">{studentName} • {studentClass} ({classRoll})</p>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Live Elapsed Stopwatch */}
                <div className="flex items-center gap-1.5 bg-emerald-400/15 text-emerald-300 border border-emerald-400/30 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm" title="Time Elapsed">
                  <Timer className="w-4 h-4" />
                  <span>{String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:{String(elapsedSeconds % 60).padStart(2, "0")}</span>
                </div>

                {/* Countdown Timer (if set) */}
                {Number(activeTest.Timer_Minutes) > 0 && (
                  <div className="flex items-center gap-1.5 bg-amber-400/20 text-amber-300 border border-amber-400/40 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm" title="Time Remaining">
                    <Clock className="w-4 h-4" />
                    <span>{String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* QUESTIONS LIST */}
              <div className="lg:col-span-8 space-y-5">
                {activeQuestions.map((q, idx) => (
                  <div id={`question-card-${idx}`} key={idx} className={`${cardBg} border rounded-2xl p-5 shadow-sm scroll-mt-40`}>
                    <p className="font-bold mb-3 text-sm sm:text-base">Q{idx + 1}. {q.Question}</p>
                    <div className="space-y-2">
                      {["A", "B", "C", "D"].map((opt) => (
                        <label
                          key={opt}
                          className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition ${
                            answers[idx] === opt
                              ? darkMode
                                ? "border-amber-400 bg-amber-400/15"
                                : "border-blue-600 bg-blue-50/70"
                              : darkMode
                              ? "border-slate-800 hover:bg-slate-800/60"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q_${idx}`}
                            checked={answers[idx] === opt}
                            onChange={() => setAnswers({ ...answers, [idx]: opt })}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-sm"><strong>{opt}.</strong> {q[`Option_${opt}`]}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex justify-end">
                  <button disabled={submitting} onClick={submitExam} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-md transition">
                    {submitting ? "Submitting..." : "Submit Exam"}
                  </button>
                </div>
              </div>

              {/* CBT QUESTION PALETTE SIDEBAR */}
              <div className="lg:col-span-4 lg:sticky lg:top-40">
                <div className={`${cardBg} border rounded-2xl p-5 shadow-sm`}>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider opacity-75">Question Palette</h4>
                    <span className="text-xs font-bold text-emerald-600">
                      {Object.keys(answers).length} / {activeQuestions.length} Done
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {activeQuestions.map((_, idx) => {
                      const answered = Boolean(answers[idx]);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const el = document.getElementById(`question-card-${idx}`);
                            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                          }}
                          className={`h-9 rounded-lg text-xs font-extrabold transition border ${
                            answered
                              ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                              : darkMode
                              ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-amber-400"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-500"
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-200/60 text-[11px] opacity-75">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Answered
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded border border-slate-300 bg-slate-100 inline-block" /> Unanswered
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: RESULT + PRINTABLE SKPS OFFICIAL SCORE CARD + ANSWER REVIEW */}
        {view === "result" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className={`${cardBg} border-2 border-amber-400/70 rounded-3xl p-6 sm:p-8 text-center shadow-lg relative overflow-hidden`}>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest bg-blue-950 text-amber-300 px-3 py-1 rounded-full mb-4">
                Sunder Kiran Public School • Official Score Card
              </div>
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-extrabold">Test Submitted Successfully!</h2>
              <p className="text-sm opacity-75 mt-1">
                {studentName} ({studentClass} • {classRoll}) — {activeTest?.Test_Name}
              </p>

              <div className="bg-gradient-to-br from-blue-950 to-indigo-950 text-white border border-amber-400/40 rounded-2xl p-6 my-6 max-w-sm mx-auto shadow-md">
                <p className="text-xs uppercase tracking-wider text-amber-300 font-bold">Your Final Score</p>
                <p className="text-4xl font-black text-white mt-1">
                  {lastScore.score} <span className="text-xl text-blue-200">/ {lastScore.total}</span>
                </p>
                <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-white/10 text-xs font-bold">
                  <span className="text-emerald-300">
                    Accuracy: {lastScore.total > 0 ? Math.round((lastScore.score / lastScore.total) * 100) : 0}%
                  </span>
                  <span className="text-cyan-300 inline-flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5" /> {lastScore.timeTaken}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 bg-blue-950 hover:bg-blue-900 text-white font-bold px-6 py-3 rounded-xl transition shadow"
                >
                  <Printer className="w-4 h-4 text-amber-300" /> Print / Save Score Card
                </button>
                <button
                  onClick={() => setView("home")}
                  className="bg-amber-400 hover:bg-amber-300 text-blue-950 font-extrabold px-6 py-3 rounded-xl transition shadow"
                >
                  Back to {studentClass} Dashboard
                </button>
              </div>
            </div>

            <div className={`${cardBg} border rounded-3xl p-6 shadow-sm print:hidden`}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" /> Answer Sheet Review
              </h3>
              <div className="space-y-4">
                {activeQuestions.map((q, idx) => {
                  const chosen = (answers[idx] || "").toUpperCase();
                  const correct = String(q.Correct_Option).trim().toUpperCase();
                  const isRight = chosen === correct;

                  return (
                    <div key={idx} className={`p-4 rounded-2xl border ${isRight ? "border-emerald-400/50 bg-emerald-500/10" : "border-rose-400/50 bg-rose-500/10"}`}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-bold text-sm">Q{idx + 1}. {q.Question}</p>
                        {isRight ? (
                          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                            <XCircle className="w-3.5 h-3.5" /> {chosen ? "Wrong" : "Skipped"}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mt-2">
                        {["A", "B", "C", "D"].map((opt) => {
                          let style = darkMode
                            ? "bg-slate-900 border-slate-800 text-slate-300"
                            : "bg-white border-slate-200 text-slate-600";
                          if (opt === correct) style = "bg-emerald-600 border-emerald-600 text-white font-bold";
                          else if (opt === chosen && !isRight) style = "bg-rose-600 border-rose-600 text-white font-bold";

                          return (
                            <div key={opt} className={`p-2.5 rounded-xl border ${style}`}>
                              {opt}. {q[`Option_${opt}`]}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5B: STUDENT SCORE LOOKUP ("MY RESULTS") */}
        {view === "my-scores" && (
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => setView("home")}
              className={`inline-flex items-center gap-1.5 text-sm font-semibold mb-6 ${
                darkMode ? "text-slate-300 hover:text-amber-400" : "text-slate-600 hover:text-blue-700"
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Back to {studentClass} Dashboard
            </button>

            <div className={`${cardBg} border rounded-3xl p-6 sm:p-8 shadow-sm`}>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-amber-100 text-amber-600 p-2.5 rounded-xl">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">Check My Test Results</h2>
                  <p className="text-xs sm:text-sm opacity-70">Enter your Roll Number to view your past scores for {studentClass}.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 my-6">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 opacity-50 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={lookupRoll}
                    onChange={(e) => setLookupRoll(e.target.value)}
                    placeholder="Enter your Roll Number (e.g. Roll 14)"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-amber-400 text-sm ${inputBg}`}
                  />
                </div>
              </div>

              {(() => {
                const cleanQuery = lookupRoll.trim().toLowerCase();
                if (!cleanQuery) {
                  return <p className="text-center text-sm opacity-50 py-8">Type your Roll Number above to see your scorecard.</p>;
                }
                const matches = (appData.results || []).filter(
                  (r) =>
                    String(r.Class_Roll || "").trim().toLowerCase() === cleanQuery &&
                    (!r.Class || r.Class === studentClass)
                );
                if (matches.length === 0) {
                  return <p className="text-center text-sm opacity-60 py-8">No test records found for Roll Number "{lookupRoll}" in {studentClass}.</p>;
                }
                return (
                  <div className="space-y-3">
                    {matches.slice().reverse().map((r, i) => (
                      <div key={i} className={`p-4 border rounded-2xl flex items-center justify-between gap-4 ${darkMode ? "border-slate-800 bg-slate-800/50" : "border-slate-200 bg-slate-50/50"}`}>
                        <div>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getSubjectBadge(r.Subject)}`}>{r.Subject}</span>
                          <h4 className="font-bold mt-1">{r.Test_Name}</h4>
                          <p className="text-xs opacity-60 mt-0.5">
                            {r.Student_Name} • {r.Timestamp} {r.Time_Taken ? `• ⏱ ${r.Time_Taken}` : ""}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-extrabold text-emerald-500">{r.Score} / {r.Total_Marks}</span>
                          <p className="text-[11px] opacity-50">Score</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* VIEW 6: COMPLETE ADMIN PANEL */}
        {view === "admin" && (
          <div className="text-slate-800">
            <div className="bg-gradient-to-r from-blue-950 to-indigo-950 text-white rounded-3xl p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md border border-amber-400/50">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" /> Teacher & Admin Workspace
                </div>
                <h2 className="text-2xl font-extrabold">Admin Control Panel</h2>
                <p className="text-xs sm:text-sm text-blue-200 mt-0.5">Manage test-wise results, online tests, notes, PlayCircle videos, blocklist & settings.</p>
              </div>
              <button
                onClick={() => {
                  setAdminPin("");
                  setPinInput("");
                  setSelectedResultTest(null);
                  setView(isStudentReady ? "home" : "onboarding");
                }}
                className="self-start sm:self-center text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 px-4 py-2.5 rounded-xl shadow transition"
              >
                Logout Admin
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-6">
              {[
                { id: "results", label: "Student Results" },
                { id: "create-test", label: "+ Create Test" },
                { id: "manage-tests", label: "Manage Tests" },
                { id: "materials", label: "Notes / PlayCircle" },
                { id: "blocklist", label: "Block User" },
                { id: "settings", label: "Settings" }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setAdminTab(t.id);
                    if (t.id === "results") setSelectedResultTest(null);
                  }}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                    adminTab === t.id ? "bg-blue-950 text-amber-300 shadow-sm" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: RESULTS (TEST-WISE FOLDER VIEW WITH TIME TAKEN) */}
            {adminTab === "results" && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                {!selectedResultTest ? (
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">Select a Test to View Student Results</h3>
                        <p className="text-xs text-slate-500">Click on any test card below to open its marksheet and download CSV.</p>
                      </div>
                      <button onClick={exportCSV} className="self-start inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl">
                        <Download className="w-4 h-4" /> Download All Results (.CSV)
                      </button>
                    </div>

                    {(() => {
                      const uniqueTestsMap = {};
                      appData.tests.forEach((t) => {
                        const key = `${t.Class || "Class 10"}__${t.Test_Name}`;
                        uniqueTestsMap[key] = {
                          testName: t.Test_Name,
                          studentClass: t.Class || "Class 10",
                          subject: t.Subject
                        };
                      });
                      appData.results.forEach((r) => {
                        const key = `${r.Class || "Class 10"}__${r.Test_Name}`;
                        if (!uniqueTestsMap[key]) {
                          uniqueTestsMap[key] = {
                            testName: r.Test_Name,
                            studentClass: r.Class || "Class 10",
                            subject: r.Subject
                          };
                        }
                      });

                      const testList = Object.values(uniqueTestsMap);
                      if (testList.length === 0) {
                        return <p className="text-center text-sm text-slate-400 py-10">No tests or student results found yet.</p>;
                      }

                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {testList.map((item, idx) => {
                            const count = appData.results.filter(
                              (r) =>
                                String(r.Test_Name || "").trim() === String(item.testName || "").trim() &&
                                (!r.Class || r.Class === item.studentClass)
                            ).length;

                            return (
                              <div
                                key={idx}
                                onClick={() => setSelectedResultTest(item)}
                                className="border border-slate-200 hover:border-indigo-500 bg-slate-50/50 hover:bg-indigo-50/30 rounded-2xl p-5 cursor-pointer transition group"
                              >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                  <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-md">
                                    {item.studentClass}
                                  </span>
                                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                                    {count} Students
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-slate-500">{item.subject}</p>
                                <h4 className="font-bold text-slate-900 text-base mt-1 group-hover:text-indigo-600 transition">
                                  {item.testName}
                                </h4>
                                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-indigo-600">
                                  <span>View Result Sheet</span>
                                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <div>
                    {(() => {
                      const filteredResults = appData.results.filter(
                        (r) =>
                          String(r.Test_Name || "").trim() === String(selectedResultTest.testName || "").trim() &&
                          (!r.Class || r.Class === selectedResultTest.studentClass)
                      );

                      const downloadSingleTestCSV = () => {
                        if (filteredResults.length === 0) return alert("No results to download for this test.");
                        const headers = ["Timestamp", "Student_Name", "Class", "Class_Roll", "Subject", "Test_Name", "Score", "Total_Marks", "Time_Taken"];
                        const rows = [headers.join(",")];
                        filteredResults.forEach((r) => {
                          rows.push(headers.map((h) => `"${String(r[h] || "").replace(/"/g, '""')}"`).join(","));
                        });
                        const blob = new Blob([rows.join("\n")], { type: "text/csv" });
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(blob);
                        a.download = `${selectedResultTest.studentClass}_${selectedResultTest.testName}_Results.csv`;
                        a.click();
                      };

                      return (
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-200">
                            <div>
                              <button
                                onClick={() => setSelectedResultTest(null)}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline mb-2"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" /> Back to All Tests
                              </button>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded">
                                  {selectedResultTest.studentClass}
                                </span>
                                <span className="text-xs font-bold text-indigo-600">{selectedResultTest.subject}</span>
                              </div>
                              <h3 className="font-bold text-xl text-slate-900 mt-1">{selectedResultTest.testName}</h3>
                            </div>

                            <button
                              onClick={downloadSingleTestCSV}
                              className="self-start inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl"
                            >
                              <Download className="w-4 h-4" /> Download This Test (.CSV)
                            </button>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                              <thead>
                                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                                  <th className="p-3">Date & Time</th>
                                  <th className="p-3">Student Name</th>
                                  <th className="p-3">Roll No</th>
                                  <th className="p-3">Time Taken</th>
                                  <th className="p-3">Score</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {filteredResults.length === 0 ? (
                                  <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-400">
                                      No student has submitted this test yet.
                                    </td>
                                  </tr>
                                ) : (
                                  filteredResults.slice().reverse().map((r, i) => (
                                    <tr key={i} className="hover:bg-slate-50/70">
                                      <td className="p-3 text-slate-500 text-xs">{r.Timestamp}</td>
                                      <td className="p-3 font-semibold text-slate-900">{r.Student_Name}</td>
                                      <td className="p-3">{r.Class_Roll}</td>
                                      <td className="p-3 text-xs font-semibold text-emerald-700">{r.Time_Taken || "—"}</td>
                                      <td className="p-3 font-bold text-indigo-600">{r.Score} / {r.Total_Marks}</td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CREATE TEST */}
            {adminTab === "create-test" && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-3xl shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">Create Class-Wise Online MCQ Test</h3>
                  <button
                    onClick={() => setShowBulkBox(!showBulkBox)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {showBulkBox ? "Hide AI Bulk Paste" : "Paste AI Questions"}
                  </button>
                </div>

                {showBulkBox && (
                  <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 mb-6">
                    <p className="text-xs font-bold text-indigo-900 mb-1">1-Click Import from AI (Chat / PDF Generator):</p>
                    <textarea
                      rows="3"
                      value={bulkJsonInput}
                      onChange={(e) => setBulkJsonInput(e.target.value)}
                      placeholder='Paste AI JSON code here... e.g. [{"question": "...", "optionA": "...", ...}]'
                      className="w-full border border-indigo-200 rounded-lg p-2.5 text-xs font-mono bg-white mb-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button onClick={handleBulkImport} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg">
                      Auto-Fill Questions Below
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Select Class *</label>
                    <select value={newTestClass} onChange={(e) => setNewTestClass(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-semibold text-indigo-700">
                      {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Select Subject *</label>
                    <select value={newTestSub} onChange={(e) => setNewTestSub(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm">
                      {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Test Title *</label>
                    <input type="text" value={newTestName} onChange={(e) => setNewTestName(e.target.value)} placeholder="e.g. Chapter 1 Quiz" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Timer (Mins, 0=None)</label>
                    <input type="number" value={newTestTimer} onChange={(e) => setNewTestTimer(e.target.value)} min="0" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Test Code (Optional)</label>
                    <input type="text" value={newTestCode} onChange={(e) => setNewTestCode(e.target.value)} placeholder="e.g. 4590" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                  </div>
                </div>

                <div className="space-y-4 mb-4">
                  {newQuestions.map((q, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-indigo-600">Question #{idx + 1}</span>
                        {newQuestions.length > 1 && (
                          <button onClick={() => setNewQuestions(newQuestions.filter((_, i) => i !== idx))} className="text-xs text-rose-500 hover:underline">Remove</button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Enter question here..."
                        value={q.question}
                        onChange={(e) => {
                          const copy = [...newQuestions];
                          copy[idx].question = e.target.value;
                          setNewQuestions(copy);
                        }}
                        className="w-full border border-slate-300 rounded-lg p-2 text-sm bg-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {["A", "B", "C", "D"].map((opt) => (
                          <input
                            key={opt}
                            type="text"
                            placeholder={`Option ${opt}`}
                            value={q[`option${opt}`]}
                            onChange={(e) => {
                              const copy = [...newQuestions];
                              copy[idx][`option${opt}`] = e.target.value;
                              setNewQuestions(copy);
                            }}
                            className="border border-slate-300 rounded-lg p-2 text-sm bg-white"
                          />
                        ))}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600">Correct Answer: </label>
                        <select
                          value={q.correctOption}
                          onChange={(e) => {
                            const copy = [...newQuestions];
                            copy[idx].correctOption = e.target.value;
                            setNewQuestions(copy);
                          }}
                          className="border border-slate-300 rounded-lg p-1.5 text-sm bg-white"
                        >
                          <option value="A">Option A</option>
                          <option value="B">Option B</option>
                          <option value="C">Option C</option>
                          <option value="D">Option D</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 justify-between border-t border-slate-200 pt-4">
                  <button
                    onClick={() => setNewQuestions([...newQuestions, { question: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" }])}
                    className="text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2.5 rounded-lg"
                  >
                    + Add Another Question
                  </button>
                  <button onClick={saveNewTest} className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-6 py-2.5 rounded-lg">
                    Publish for {newTestClass} ({newQuestions.length} Qs)
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: MANAGE TESTS */}
            {adminTab === "manage-tests" && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
                <h3 className="font-bold text-lg mb-2">Manage All Tests (Live / Hide)</h3>
                {appData.tests.length === 0 ? (
                  <p className="text-sm text-slate-500">No tests created yet.</p>
                ) : (
                  appData.tests.map((t) => {
                    const isLive = t.Status === "Live";
                    return (
                      <div key={t.Test_ID} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-slate-200 rounded-xl">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="bg-slate-900 text-white font-bold px-2 py-0.5 rounded">{t.Class || "Class 10"}</span>
                            <span className="font-bold text-indigo-600">{t.Subject}</span>
                            <span>• Timer: {t.Timer_Minutes} min</span>
                            {t.Access_Code && (
                              <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                                Code: {t.Access_Code}
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-slate-900 mt-1">{t.Test_Name}</h4>
                        </div>
                        <button
                          onClick={() => toggleStatus("Test_Settings", t.Test_ID, isLive ? "Hide" : "Live")}
                          className={`self-start sm:self-center px-4 py-1.5 rounded-lg text-xs font-bold ${isLive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"}`}
                        >
                          {isLive ? "Live (Click to Hide)" : "Hidden (Click to Live)"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 4: MATERIALS & PLAYCIRCLE VIDEOS */}
            {adminTab === "materials" && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl space-y-4 shadow-sm">
                <h3 className="font-bold text-lg">Upload Notes, Sample Paper, or PlayCircle Video</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Class</label>
                    <select value={matClass} onChange={(e) => setMatClass(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-semibold text-indigo-700">
                      {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                    <select value={matSub} onChange={(e) => setMatSub(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm">
                      {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Content Type</label>
                    <select value={matType} onChange={(e) => setMatType(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm">
                      <option value="Notes">Notes (PDF)</option>
                      <option value="Sample Paper">Sample Paper (PDF)</option>
                      <option value="Video">PlayCircle Video Lecture</option>
                    </select>
                  </div>
                </div>
                <input type="text" value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="Title (e.g. Chapter 1 Chemical Reactions)" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                <input
                  type="url"
                  value={matLink}
                  onChange={(e) => setMatLink(e.target.value)}
                  placeholder={matType === "Video" ? "PlayCircle Video Link (https://...)" : "Google Drive PDF Link (https://drive.google.com/...)"}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                />
                <button onClick={saveMaterial} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-2.5 rounded-lg">
                  Publish for {matClass}
                </button>

                {appData.materials.length > 0 && (
                  <div className="pt-6 border-t border-slate-200 space-y-2">
                    <h4 className="font-bold text-sm text-slate-700 mb-2">Uploaded Materials & PlayCircle Videos:</h4>
                    {appData.materials.map((m) => {
                      const isLive = m.Status === "Live";
                      return (
                        <div key={m.ID} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg text-sm">
                          <div>
                            <span className="text-xs font-bold bg-slate-100 px-2 py-0.5 rounded mr-1.5">{m.Class || "Class 10"}</span>
                            <strong>[{m.Subject} - {m.Type}]</strong> {m.Title}
                          </div>
                          <button
                            onClick={() => toggleStatus("Materials", m.ID, isLive ? "Hide" : "Live")}
                            className={`px-3 py-1 rounded text-xs font-bold ${isLive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"}`}
                          >
                            {isLive ? "Live" : "Hidden"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: BLOCK USER */}
            {adminTab === "blocklist" && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl space-y-5 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <UserX className="w-5 h-5 text-rose-600" />
                  <h3 className="font-bold text-lg">Block Student from Taking Tests</h3>
                </div>
                <p className="text-xs text-slate-500">Enter the Student Name and Roll Number. Any matching entry will be blocked from starting any online test.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Student Name</label>
                    <input type="text" value={blkName} onChange={(e) => setBlkName(e.target.value)} placeholder="e.g. Aman Kumar" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Roll Number</label>
                    <input type="text" value={blkRoll} onChange={(e) => setBlkRoll(e.target.value)} placeholder="e.g. Roll 22" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Reason (Optional)</label>
                  <input type="text" value={blkReason} onChange={(e) => setBlkReason(e.target.value)} placeholder="e.g. Spamming test submissions" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                </div>
                <button onClick={handleBlockStudent} className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-6 py-2.5 rounded-lg">
                  Block Student
                </button>

                <div className="pt-6 border-t border-slate-200 space-y-2">
                  <h4 className="font-bold text-sm text-slate-700 mb-2">Currently Blocked Students ({(appData.blocked || []).length}):</h4>
                  {(appData.blocked || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No students are currently blocked.</p>
                  ) : (
                    appData.blocked.map((b) => (
                      <div key={b.Block_ID} className="flex items-center justify-between p-3 bg-rose-50/50 border border-rose-200 rounded-lg text-sm">
                        <div>
                          <span className="font-bold text-slate-900">{b.Student_Name || "N/A"}</span>
                          {b.Class_Roll && <span className="text-slate-600"> ({b.Class_Roll})</span>}
                          {b.Reason && <p className="text-xs text-slate-500">{b.Reason}</p>}
                        </div>
                        <button onClick={() => handleUnblockStudent(b.Block_ID)} className="text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 px-3 py-1.5 rounded-lg">
                          Unblock
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: SETTINGS */}
            {adminTab === "settings" && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl space-y-5 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <Settings className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-lg">Portal, Notice Board & Exam Rules</h3>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Portal Title (Header & Welcome Screen)</label>
                  <input type="text" value={setPortalName} onChange={(e) => setSetPortalName(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Portal Subtitle</label>
                  <input type="text" value={setPortalSub} onChange={(e) => setSetPortalSub(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Live Notice Board Message (Leave blank to hide banner)</label>
                  <input
                    type="text"
                    value={setNoticeText}
                    onChange={(e) => setSetNoticeText(e.target.value)}
                    placeholder="e.g. Science Unit Test on Monday at 10 AM!"
                    className="w-full border border-amber-300 bg-amber-50/40 rounded-lg p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">One-Attempt Lock (1 Submission per Roll Number)</label>
                  <select value={setSingleAttempt} onChange={(e) => setSetSingleAttempt(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm">
                    <option value="Yes">Enabled (Strict — 1 Attempt Only)</option>
                    <option value="No">Disabled (Allow Multiple Attempts)</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-600" /> Change Admin PIN (Leave blank to keep current PIN)
                  </label>
                  <input type="password" value={newAdminPin} onChange={(e) => setNewAdminPin(e.target.value)} placeholder="Enter new Admin PIN" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" />
                </div>

                <button onClick={handleSaveSettings} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-2.5 rounded-lg">
                  Save All Settings
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-blue-950 text-blue-200 border-t-2 border-amber-400/80 py-5 mt-12 print:hidden">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>© {new Date().getFullYear()} <strong className="text-amber-300">{portalTitle}</strong> • Sunder Kiran Public School. All rights reserved.</p>
          <p>Class 6th – 10th • Notes, PlayCircle Lessons & Live Online Assessments</p>
        </div>
      </footer>

      {/* TOP 5 LEADERBOARD MODAL */}
      {leaderboardTest && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${cardBg} border rounded-3xl max-w-md w-full p-6 shadow-2xl`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold">Top 5 Leaderboard</h3>
              </div>
              <button onClick={() => setLeaderboardTest(null)} className="text-xs font-bold opacity-70 hover:opacity-100 px-2 py-1">Close</button>
            </div>
            <p className="text-xs opacity-70 mb-4">{leaderboardTest.Test_Name} ({leaderboardTest.Class || studentClass})</p>

            {(() => {
              const top5 = getTestLeaderboard(leaderboardTest);
              if (top5.length === 0) {
                return <p className="text-center text-sm opacity-50 py-6">No submissions yet. Be the first to top the leaderboard!</p>;
              }
              return (
                <div className="space-y-2.5">
                  {top5.map((entry, idx) => (
                    <div key={idx} className={`flex items-center justify-between p-3 rounded-xl border ${darkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${
                          idx === 0 ? "bg-amber-400 text-slate-950" : idx === 1 ? "bg-slate-300 text-slate-900" : idx === 2 ? "bg-amber-700 text-white" : "bg-indigo-100 text-indigo-700"
                        }`}>
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="text-sm font-bold">{entry.Student_Name}</p>
                          <p className="text-[11px] opacity-60">
                            {entry.Class_Roll} {entry.Time_Taken ? `• ⏱ ${entry.Time_Taken}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="font-extrabold text-amber-500 text-sm">{entry.Score} / {entry.Total_Marks}</span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ADMIN LOGIN MODAL */}
      {showPinModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${cardBg} border rounded-2xl max-w-sm w-full p-6 shadow-2xl`}>
            <h3 className="text-lg font-bold">Admin Login</h3>
            <p className="text-xs opacity-70 mt-1 mb-4">Enter your Admin PIN to access controls.</p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
              placeholder="Enter PIN (Default: 1234)"
              className={`w-full border rounded-xl px-4 py-2.5 mb-4 outline-none focus:ring-2 focus:ring-amber-400 ${inputBg}`}
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowPinModal(false)} className="px-4 py-2 text-sm opacity-75 hover:opacity-100 rounded-lg">Cancel</button>
              <button
                disabled={verifyingPin}
                onClick={handleAdminLogin}
                className="px-4 py-2 text-sm font-bold bg-amber-400 hover:bg-amber-300 text-blue-950 rounded-lg"
              >
                {verifyingPin ? "Checking..." : "Login"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}