import React, { useState, useEffect } from "react";
import {
  GraduationCap, RefreshCw, ShieldCheck, ArrowLeft, FlaskConical,
  Calculator, Globe, BookOpen, Languages, ChevronRight, Clock,
  CheckCircle2, Download, Sparkles, Lock, UserX, Settings, KeyRound,
  FileText, ClipboardList, UserCheck, ArrowRight, Layers, Trophy,
  PlayCircle, Bell, XCircle, Search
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

function getPlayCircleId(url) {
  if (!url) return null;
  const regExp = /(?:PlayCircle\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = String(url).match(regExp);
  return match ? match[1] : null;
}

export default function App() {
  const [appData, setAppData] = useState({
    materials: [],
    tests: [],
    questions: [],
    results: [],
    blocked: [],
    settings: {
      Portal_Name: "Dipanshu's Study Hub",
      Portal_Subtitle: "Class-Wise Notes • Video Lessons • Online Tests",
      Notice_Text: "",
      Single_Attempt: "Yes"
    }
  });
  const [loading, setLoading] = useState(false);

  // Student Profile State
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("Class 10");
  const [isStudentReady, setIsStudentReady] = useState(false);

  // Navigation States
  const [view, setView] = useState("onboarding"); // onboarding | home | subject | test-intro | exam | result | my-scores | admin
  const [selectedSubject, setSelectedSubject] = useState("Science");
  const [subTab, setSubTab] = useState("Notes"); // Notes | Sample Paper | Video | Tests

  // Score Lookup & Leaderboard States
  const [lookupRoll, setLookupRoll] = useState("");
  const [leaderboardTest, setLeaderboardTest] = useState(null);

  // Exam States
  const [activeTest, setActiveTest] = useState(null);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [classRoll, setClassRoll] = useState("");
  const [enteredTestCode, setEnteredTestCode] = useState("");
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [lastScore, setLastScore] = useState({ score: 0, total: 0 });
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
  const [setPortalName, setSetPortalName] = useState("Dipanshu's Study Hub");
  const [setPortalSub, setSetPortalSub] = useState("Class-Wise Notes • Video Lessons • Online Tests");
  const [setNoticeText, setSetNoticeText] = useState("");
  const [setSingleAttempt, setSetSingleAttempt] = useState("Yes");
  const [newAdminPin, setNewAdminPin] = useState("");

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (view !== "exam" || !activeTest || Number(activeTest.Timer_Minutes) <= 0) return;
    if (timeLeft <= 0) {
      alert("Time is up! Your test is being submitted automatically.");
      submitExam();
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [view, timeLeft]);

  const fetchAllData = async () => {
    if (!SCRIPT_URL || SCRIPT_URL.includes("PASTE_YOUR")) return;
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL);
      const json = await res.json();
      if (json.status === "success") {
        const pName =
          !json.settings?.Portal_Name || json.settings.Portal_Name === "Study & Exam Portal"
            ? "Dipanshu's Study Hub"
            : json.settings.Portal_Name;
        const pSub = json.settings?.Portal_Subtitle || "Class-Wise Notes • Video Lessons • Online Tests";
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
    setIsStudentReady(true);
    setView("home");
  };

  const openSubject = (subId) => {
    setSelectedSubject(subId);
    setSubTab("Notes");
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

    // 1. Check Blocklist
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

    // 2. Check One-Attempt Lock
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

    // 3. Check Test Access Code
    const requiredCode = String(activeTest.Access_Code || "").trim();
    if (requiredCode !== "") {
      if (enteredTestCode.trim() !== requiredCode) {
        alert("Invalid Test Access Code! Please enter the correct code shared by your teacher.");
        return;
      }
    }

    const mins = Number(activeTest.Timer_Minutes);
    if (mins > 0) setTimeLeft(mins * 60);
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
          totalMarks: activeQuestions.length
        })
      });
      const json = await res.json();
      if (json.status === "error") {
        alert(json.message);
        setView("home");
        return;
      }
      setLastScore({ score, total: activeQuestions.length });
      setLookupRoll(classRoll.trim());
      setView("result");
      fetchAllData();
    } catch (e) {
      alert("Error saving result. Please check your internet connection.");
    } finally {
      setSubmitting(false);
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
          portalName: setPortalName.trim() || "Dipanshu's Study Hub",
          portalSubtitle: setPortalSub.trim() || "Class-Wise Notes • Video Lessons • Online Tests",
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
    const headers = ["Timestamp", "Student_Name", "Class", "Class_Roll", "Subject", "Test_Name", "Score", "Total_Marks"];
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

  const portalTitle = appData.settings?.Portal_Name || "Dipanshu's Study Hub";
  const portalSubtitle = appData.settings?.Portal_Subtitle || "Class-Wise Notes • Video Lessons • Online Tests";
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/40 to-blue-50/50 text-slate-800 flex flex-col font-sans">
      {/* DARK-ACCENT GLASS NAVBAR */}
      <header className="bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div
            onClick={() => setView(isStudentReady ? "home" : "onboarding")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="bg-gradient-to-tr from-indigo-500 to-cyan-400 text-slate-950 p-2 rounded-xl shadow-sm group-hover:scale-105 transition">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight tracking-tight text-white">
                {portalTitle}
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {portalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {isStudentReady && view !== "admin" && (
              <>
                <button
                  onClick={() => setView("my-scores")}
                  className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-xs font-semibold px-3 py-1.5 rounded-full text-amber-300 transition"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">My Results</span>
                </button>
                <button
                  onClick={() => setView("onboarding")}
                  title="Change Name or Class"
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full text-cyan-300 transition"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="max-w-[75px] sm:max-w-none truncate">{studentName}</span>
                  <span className="bg-indigo-600 text-white px-2 py-0.5 rounded-full text-[10px]">{studentClass}</span>
                </button>
              </>
            )}

            <button
              onClick={fetchAllData}
              title="Refresh Data"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              <RefreshCw className={`w-4 h-4 sm:w-5 sm:h-5 ${loading ? "animate-spin text-cyan-400" : ""}`} />
            </button>

            <button
              onClick={() => (adminPin ? setView("admin") : setShowPinModal(true))}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl transition shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* LIVE NOTICE BOARD STRIP */}
      {noticeText && (
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-slate-950 text-xs sm:text-sm py-2 px-4 font-semibold shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 text-center">
            <Bell className="w-4 h-4 shrink-0 animate-bounce" />
            <span>{noticeText}</span>
          </div>
        </div>
      )}

      {loading && (
        <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white text-xs py-1.5 text-center font-medium">
          Syncing latest notes, videos & online tests...
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-10">
        {/* VIEW 0: STUDENT ONBOARDING */}
        {view === "onboarding" && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-800 relative overflow-hidden">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-indigo-500/20 text-cyan-300 border border-indigo-400/30 px-3 py-1 rounded-full mb-4">
                  <Sparkles className="w-3.5 h-3.5" /> Welcome Student
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-300">{portalTitle}</span>
                </h2>
                <p className="text-slate-300 text-sm sm:text-base mt-2">
                  Enter your name and select your class below to unlock your personalized study notes, video lectures, and online tests.
                </p>

                <div className="mt-7 space-y-5 bg-white/5 backdrop-blur-md border border-white/10 p-5 sm:p-6 rounded-2xl">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      1. Enter Your Full Name *
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && enterStudentPortal()}
                      placeholder="e.g. Aarav Verma"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 outline-none text-sm sm:text-base"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
                      2. Select Your Class *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      {CLASSES.map((cls) => {
                        const selected = studentClass === cls.id;
                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => setStudentClass(cls.id)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              selected
                                ? `bg-gradient-to-br ${cls.color} border-transparent text-white shadow-lg scale-[1.03]`
                                : "bg-slate-900/70 border-slate-700/80 text-slate-300 hover:border-slate-500"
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
                    className="w-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-extrabold py-3.5 rounded-xl transition shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <span>Continue to {studentClass} Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
            </div>
          </div>
        )}

        {/* VIEW 1: SUBJECT SELECTION (CLASS-FILTERED DASHBOARD) */}
        {view === "home" && (
          <div>
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 mb-8 text-white shadow-lg border border-slate-800 relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 text-cyan-300 px-3 py-1 rounded-full mb-3">
                    <Layers className="w-3.5 h-3.5" /> {studentClass} Student Dashboard
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Hello, {studentName}! 👋
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base mt-1.5 max-w-xl">
                    Welcome to <strong className="text-white">{portalTitle}</strong>. Choose a subject below to view <strong className="text-cyan-300">{studentClass}</strong> notes, video lectures, sample papers, and online tests.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 self-start md:self-center">
                  <button
                    onClick={() => setView("my-scores")}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                  >
                    <Trophy className="w-4 h-4" /> Check My Results
                  </button>
                  <button
                    onClick={() => setView("onboarding")}
                    className="bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                  >
                    Switch Class ({studentClass})
                  </button>
                </div>
              </div>
              <div className="hidden md:block absolute -right-10 -bottom-12 w-56 h-56 bg-cyan-400/15 rounded-full blur-2xl pointer-events-none" />
            </div>

            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">{studentClass} Subjects</h3>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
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
                    className="bg-white border border-slate-200/90 hover:border-indigo-400 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 shadow-sm hover:shadow-xl hover:-translate-y-1 group"
                  >
                    <div className={`h-2 w-full bg-gradient-to-r ${sub.gradient}`} />
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-12 h-12 ${sub.lightBg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                          <span>{matCount} Items</span>
                          <span>•</span>
                          <span>{testCount} Tests</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{sub.name}</h3>
                      <p className="text-sm text-slate-500 mt-0.5">{sub.subtitle}</p>
                      <div className={`mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold ${sub.accentText}`}>
                        <span>Open {studentClass} Resources</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 2: SUBJECT RESOURCES (NOTES, SAMPLE PAPERS, PlayCircle VIDEOS, TESTS + LEADERBOARD) */}
        {view === "subject" && (
          <div>
            <button onClick={() => setView("home")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 mb-6">
              <ArrowLeft className="w-4 h-4" /> Back to {studentClass} Subjects
            </button>

            <div className="bg-slate-900 text-white rounded-3xl p-6 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 bg-white/10 px-2.5 py-1 rounded-lg">
                    {studentClass}
                  </span>
                  <span className="text-xs text-slate-400">• {studentName}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
                  {SUBJECTS.find((s) => s.id === selectedSubject)?.name}
                </h2>
              </div>
              <div className="flex flex-wrap bg-slate-800 p-1 rounded-xl self-start lg:self-center gap-1">
                {[
                  { id: "Notes", label: "Notes" },
                  { id: "Sample Paper", label: "Sample Papers" },
                  { id: "Video", label: "Video Lessons" },
                  { id: "Tests", label: "Online Tests" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSubTab(tab.id)}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                      subTab === tab.id ? "bg-indigo-600 text-white shadow-sm" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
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
                      (!m.Class || m.Class === studentClass)
                  );
                  if (items.length === 0) {
                    return (
                      <div className="col-span-2 bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 shadow-sm">
                        <FileText className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                        No {subTab.toLowerCase()}s uploaded for <strong>{studentClass} {selectedSubject}</strong> yet.
                      </div>
                    );
                  }
                  return items.map((item) => (
                    <div key={item.ID} className="bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl p-5 flex items-center justify-between gap-4 transition shadow-sm">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">{item.Type}</span>
                          <span className="text-[11px] font-semibold text-slate-500">{item.Class || studentClass}</span>
                        </div>
                        <h4 className="font-bold text-slate-900 mt-1.5">{item.Title}</h4>
                      </div>
                      <a href={item.Link} target="_blank" rel="noreferrer" className="shrink-0 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition">
                        Open PDF
                      </a>
                    </div>
                  ));
                })()}
              </div>
            )}

            {/* TAB CONTENT: PlayCircle VIDEO LESSONS */}
            {subTab === "Video" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(() => {
                  const videos = appData.materials.filter(
                    (m) =>
                      m.Subject === selectedSubject &&
                      m.Type === "Video" &&
                      m.Status === "Live" &&
                      (!m.Class || m.Class === studentClass)
                  );
                  if (videos.length === 0) {
                    return (
                      <div className="col-span-2 bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 shadow-sm">
                        <PlayCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
                        No video lectures uploaded for <strong>{studentClass} {selectedSubject}</strong> yet.
                      </div>
                    );
                  }
                  return videos.map((vid) => {
                    const ytId = getPlayCircleId(vid.Link);
                    return (
                      <div key={vid.ID} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                        {ytId ? (
                          <div className="aspect-video w-full bg-slate-950">
                            <iframe
                              className="w-full h-full"
                              src={`https://www.PlayCircle.com/embed/${ytId}`}
                              title={vid.Title}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="p-6 bg-rose-50 text-center">
                            <a href={vid.Link} target="_blank" rel="noreferrer" className="text-rose-600 font-bold underline">
                              Watch Video on PlayCircle
                            </a>
                          </div>
                        )}
                        <div className="p-4 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">PlayCircle Lesson</span>
                            <h4 className="font-bold text-slate-900 mt-1">{vid.Title}</h4>
                          </div>
                          <button
                            onClick={() => setSubTab("Tests")}
                            className="shrink-0 text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-lg transition"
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
                      (!t.Class || t.Class === studentClass)
                  );
                  if (tests.length === 0) {
                    return (
                      <div className="col-span-2 bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 shadow-sm">
                        <ClipboardList className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                        No live online tests available for <strong>{studentClass} {selectedSubject}</strong> right now.
                      </div>
                    );
                  }
                  return tests.map((test) => {
                    const qCount = appData.questions.filter((q) => q.Test_ID === test.Test_ID).length;
                    const hasCode = String(test.Access_Code || "").trim() !== "";
                    return (
                      <div key={test.Test_ID} className="bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl p-5 flex flex-col justify-between gap-4 transition shadow-sm">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">
                              {test.Class || studentClass} Test
                            </span>
                            {hasCode && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                                <Lock className="w-3 h-3" /> Code Required
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-slate-900 text-lg mt-2">{test.Test_Name}</h4>
                          <p className="text-xs text-slate-500 mt-1">
                            {qCount} Questions • {Number(test.Timer_Minutes) > 0 ? `${test.Timer_Minutes} Mins` : "No Time Limit"}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                          <button
                            onClick={() => setLeaderboardTest(test)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-2 rounded-xl transition"
                          >
                            <Trophy className="w-3.5 h-3.5" /> Top 5 Rank
                          </button>
                          <button
                            onClick={() => prepareExam(test)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-sm"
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
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md">
            <button onClick={() => setView("subject")} className="text-sm text-slate-500 hover:text-slate-800 mb-4 inline-flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Go Back
            </button>
            <span className="inline-block text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg mb-2">
              {studentClass} • {activeTest.Subject}
            </span>
            <h3 className="text-xl font-bold text-slate-900">{activeTest.Test_Name}</h3>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Total Questions: {activeQuestions.length} • Duration: {Number(activeTest.Timer_Minutes) > 0 ? `${activeTest.Timer_Minutes} Minutes` : "No Time Limit"}
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Student Name *</label>
                <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 font-medium" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Roll Number *</label>
                <input type="text" value={classRoll} onChange={(e) => setClassRoll(e.target.value)} placeholder="e.g. Roll 14" className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>

              {String(activeTest.Access_Code || "").trim() !== "" && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-amber-800 mb-1">Test Access Code *</label>
                  <input
                    type="text"
                    value={enteredTestCode}
                    onChange={(e) => setEnteredTestCode(e.target.value)}
                    placeholder="Enter code provided by teacher"
                    className="w-full px-3.5 py-2.5 border border-amber-300 bg-amber-50/40 rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}

              {appData.settings?.Single_Attempt === "Yes" && (
                <p className="text-[11px] text-slate-500 bg-slate-100 p-2.5 rounded-lg">
                  Note: Only <strong>1 attempt</strong> is allowed per Roll Number for this test.
                </p>
              )}

              <button onClick={beginExam} className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold py-3.5 rounded-xl transition shadow-md">
                Start Test Now
              </button>
            </div>
          </div>
        )}

        {/* VIEW 4: LIVE EXAM */}
        {view === "exam" && activeTest && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-slate-900 text-white rounded-2xl p-4 mb-6 flex items-center justify-between sticky top-20 z-20 shadow-lg">
              <div>
                <h3 className="font-bold text-sm sm:text-base">{activeTest.Test_Name}</h3>
                <p className="text-xs text-slate-300">{studentName} • {studentClass} ({classRoll})</p>
              </div>
              {Number(activeTest.Timer_Minutes) > 0 && (
                <div className="flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-400/30 px-3.5 py-1.5 rounded-xl font-bold text-sm">
                  <Clock className="w-4 h-4" />
                  <span>{String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}</span>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {activeQuestions.map((q, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <p className="font-bold text-slate-900 mb-3 text-sm sm:text-base">Q{idx + 1}. {q.Question}</p>
                  <div className="space-y-2">
                    {["A", "B", "C", "D"].map((opt) => (
                      <label key={opt} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition ${answers[idx] === opt ? "border-indigo-500 bg-indigo-50/60" : "border-slate-200 hover:bg-slate-50"}`}>
                        <input
                          type="radio"
                          name={`q_${idx}`}
                          checked={answers[idx] === opt}
                          onChange={() => setAnswers({ ...answers, [idx]: opt })}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <span className="text-sm text-slate-700"><strong>{opt}.</strong> {q[`Option_${opt}`]}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button disabled={submitting} onClick={submitExam} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-md transition">
                {submitting ? "Submitting..." : "Submit Exam"}
              </button>
            </div>
          </div>
        )}

        {/* VIEW 5: RESULT + FULL ANSWER REVIEW */}
        {view === "result" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-center shadow-md">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Test Submitted!</h2>
              <p className="text-sm text-slate-500 mt-1">
                {studentName} ({studentClass} • {classRoll}) — Score recorded in teacher's sheet.
              </p>
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-6 my-6 max-w-sm mx-auto">
                <p className="text-xs uppercase tracking-wider text-indigo-600 font-bold">Your Final Score</p>
                <p className="text-4xl font-extrabold text-indigo-700 mt-1">{lastScore.score} / {lastScore.total}</p>
              </div>
              <button onClick={() => setView("home")} className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-8 py-3 rounded-xl transition">
                Back to {studentClass} Dashboard
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-indigo-600" /> Answer Sheet Review
              </h3>
              <div className="space-y-4">
                {activeQuestions.map((q, idx) => {
                  const chosen = (answers[idx] || "").toUpperCase();
                  const correct = String(q.Correct_Option).trim().toUpperCase();
                  const isRight = chosen === correct;

                  return (
                    <div key={idx} className={`p-4 rounded-2xl border ${isRight ? "border-emerald-200 bg-emerald-50/30" : "border-rose-200 bg-rose-50/30"}`}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-bold text-slate-900 text-sm">Q{idx + 1}. {q.Question}</p>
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
                          let style = "bg-white border-slate-200 text-slate-600";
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
            <button onClick={() => setView("home")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 mb-6">
              <ArrowLeft className="w-4 h-4" /> Back to {studentClass} Dashboard
            </button>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-amber-100 text-amber-600 p-2.5 rounded-xl">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Check My Test Results</h2>
                  <p className="text-xs sm:text-sm text-slate-500">Enter your Roll Number to view your past scores for {studentClass}.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 my-6">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={lookupRoll}
                    onChange={(e) => setLookupRoll(e.target.value)}
                    placeholder="Enter your Roll Number (e.g. Roll 14)"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              {(() => {
                const cleanQuery = lookupRoll.trim().toLowerCase();
                if (!cleanQuery) {
                  return <p className="text-center text-sm text-slate-400 py-8">Type your Roll Number above to see your scorecard.</p>;
                }
                const matches = (appData.results || []).filter(
                  (r) =>
                    String(r.Class_Roll || "").trim().toLowerCase() === cleanQuery &&
                    (!r.Class || r.Class === studentClass)
                );
                if (matches.length === 0) {
                  return <p className="text-center text-sm text-slate-500 py-8">No test records found for Roll Number "{lookupRoll}" in {studentClass}.</p>;
                }
                return (
                  <div className="space-y-3">
                    {matches.slice().reverse().map((r, i) => (
                      <div key={i} className="p-4 border border-slate-200 rounded-2xl flex items-center justify-between gap-4 bg-slate-50/50">
                        <div>
                          <span className="text-xs font-bold text-indigo-600">{r.Subject}</span>
                          <h4 className="font-bold text-slate-900">{r.Test_Name}</h4>
                          <p className="text-xs text-slate-500 mt-0.5">{r.Student_Name} • {r.Timestamp}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-extrabold text-emerald-600">{r.Score} / {r.Total_Marks}</span>
                          <p className="text-[11px] text-slate-400">Score</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* VIEW 6: ADMIN PANEL */}
        {view === "admin" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Admin Control Panel</h2>
                <p className="text-sm text-slate-500">Manage test-wise results, online tests, notes, videos, and settings.</p>
              </div>
              <button
                onClick={() => {
                  setAdminPin("");
                  setPinInput("");
                  setSelectedResultTest(null);
                  setView(isStudentReady ? "home" : "onboarding");
                }}
                className="self-start text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl"
              >
                Logout Admin
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-6">
              {[
                { id: "results", label: "Student Results" },
                { id: "create-test", label: "+ Create Test" },
                { id: "manage-tests", label: "Manage Tests" },
                { id: "materials", label: "Notes / Videos" },
                { id: "blocklist", label: "Block User" },
                { id: "settings", label: "Settings" }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setAdminTab(t.id);
                    if (t.id === "results") setSelectedResultTest(null);
                  }}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                    adminTab === t.id ? "bg-slate-900 text-white shadow-sm" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: RESULTS (TEST-WISE FOLDER VIEW) */}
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
                        const headers = ["Timestamp", "Student_Name", "Class", "Class_Roll", "Subject", "Test_Name", "Score", "Total_Marks"];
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
                        <>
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
                                  <th className="p-3">Score</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {filteredResults.length === 0 ? (
                                  <tr>
                                    <td colSpan="4" className="p-8 text-center text-slate-400">
                                      No student has submitted this test yet.
                                    </td>
                                  </tr>
                                ) : (
                                  filteredResults.slice().reverse().map((r, i) => (
                                    <tr key={i} className="hover:bg-slate-50/70">
                                      <td className="p-3 text-slate-500 text-xs">{r.Timestamp}</td>
                                      <td className="p-3 font-semibold text-slate-900">{r.Student_Name}</td>
                                      <td className="p-3">{r.Class_Roll}</td>
                                      <td className="p-3 font-bold text-indigo-600">{r.Score} / {r.Total_Marks}</td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </>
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

            {/* TAB 4: MATERIALS & VIDEOS */}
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
                  placeholder={matType === "Video" ? "PlayCircle Video Link (https://youtu.be/...)" : "Google Drive PDF Link (https://drive.google.com/...)"}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                />
                <button onClick={saveMaterial} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-2.5 rounded-lg">
                  Publish for {matClass}
                </button>

                {appData.materials.length > 0 && (
                  <div className="pt-6 border-t border-slate-200 space-y-2">
                    <h4 className="font-bold text-sm text-slate-700 mb-2">Uploaded Materials & Videos:</h4>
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
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-5 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>© {new Date().getFullYear()} <strong className="text-white">{portalTitle}</strong>. All rights reserved.</p>
          <p>Class 6th – 10th • Notes, Video Lessons & Live Online Assessments</p>
        </div>
      </footer>

      {/* TOP 5 LEADERBOARD MODAL */}
      {leaderboardTest && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-slate-900">Top 5 Leaderboard</h3>
              </div>
              <button onClick={() => setLeaderboardTest(null)} className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1">Close</button>
            </div>
            <p className="text-xs text-slate-500 mb-4">{leaderboardTest.Test_Name} ({leaderboardTest.Class || studentClass})</p>

            {(() => {
              const top5 = getTestLeaderboard(leaderboardTest);
              if (top5.length === 0) {
                return <p className="text-center text-sm text-slate-400 py-6">No submissions yet. Be the first to top the leaderboard!</p>;
              }
              return (
                <div className="space-y-2.5">
                  {top5.map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${
                          idx === 0 ? "bg-amber-400 text-slate-950" : idx === 1 ? "bg-slate-300 text-slate-900" : idx === 2 ? "bg-amber-700 text-white" : "bg-indigo-100 text-indigo-700"
                        }`}>
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{entry.Student_Name}</p>
                          <p className="text-[11px] text-slate-500">{entry.Class_Roll}</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-indigo-600 text-sm">{entry.Score} / {entry.Total_Marks}</span>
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
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Admin Login</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">Enter your Admin PIN to access controls.</p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
              placeholder="Enter PIN (Default: 1234)"
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 mb-4 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowPinModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button
                disabled={verifyingPin}
                onClick={handleAdminLogin}
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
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