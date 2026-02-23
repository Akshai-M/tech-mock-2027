"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState, useEffect, Suspense } from "react";
import { Candidate } from "@/types/candidate";
import { Loader2, AlertCircle, ArrowLeft, ExternalLink, CheckCircle, MessageSquare, ListTodo } from "lucide-react";

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchCandidate(mobile: string): Promise<Candidate> {
  const res = await axios.get(`/api/students/${mobile}`);
  return res.data;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatTime(timeStr: string) {
  if (!timeStr) return "—";
  try {
    return new Date(timeStr).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return timeStr;
  }
}

function qualVal(v: unknown): string | null {
  const s = String(v ?? "").trim();
  return s && s !== "#N/A" ? s : null;
}

function getFsLevel(rating: number) {
  console.log(rating);
  if (rating === 10)
    return {
      label: "Excellent",
      text: "text-blue-700",
      bg: "bg-blue-50",
      border: "border-blue-200",
      bar: "bg-blue-500",
      width: "w-full",
    };
  if (rating >= 7 && rating <= 10)
    return {
      label: "Good",
      text: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      bar: "bg-emerald-500",
      width: "w-5/6",
    };
  if (rating >= 5 && rating <= 7)
    return {
      label: "Average",
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      bar: "bg-amber-400",
      width: "w-1/2",
    };
  if (rating >= 1 && rating <= 5)
    return {
      label: "Needs Work",
      text: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
      bar: "bg-red-500",
      width: "w-1/3",
    };
  return {
    label: "Not Assessed",
    text: "text-gray-500",
    bg: "bg-gray-100",
    border: "border-gray-200",
    bar: "bg-gray-300",
    width: "w-0",
  };
}
function getLevel(rating: number, cutoff: number) {
  console.log(rating);
  if (rating === 5)
    return {
      label: "Excellent",
      text: "text-blue-700",
      bg: "bg-blue-50",
      border: "border-blue-200",
      bar: "bg-blue-500",
      width: "w-full",
    };
  if (rating >= 4 && rating <= 5)
    return {
      label: "Good",
      text: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      bar: "bg-emerald-500",
      width: "w-5/6",
    };
  if (rating >= 3 && rating <= 4)
    return {
      label: "Average",
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      bar: "bg-amber-400",
      width: "w-1/2",
    };
  if (rating >= 1 && rating <= 3)
    return {
      label: "Needs Work",
      text: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
      bar: "bg-red-500",
      width: "w-1/3",
    };
  return {
    label: "Not Assessed",
    text: "text-gray-500",
    bg: "bg-gray-100",
    border: "border-gray-200",
    bar: "bg-gray-300",
    width: "w-0",
  };
}

const parseFeedback = (rawText) => {
  if (!rawText) return { feedbackText: "", actionItems: [] };

  const sections = rawText.split("SECTION:ACTION_ITEMS");
  const feedbackText = sections[0].replace("SECTION:FEEDBACK", "").trim();
  const actionItems = sections[1] 
    ? sections[1].split("|").map(item => item.trim()) 
    : [];

  return { feedbackText, actionItems };
};

// ─── Skill config ─────────────────────────────────────────────────────────────

const SKILLS = [
  {
    name: "HTML & CSS",
    theoryKey: "HTML & CSS Theory",
    codingKey: "",
    ratingKey: "HTML Coding Overall Rating",
    cutoff: 2.5,
  },
  {
    name: "JavaScript",
    theoryKey: "Java Script Theory",
    codingKey: "JavaScript Coding-Medium",
    ratingKey: "JavaScript Overall Coding\nRating",
    cutoff: 2.5,
  },
  {
    name: "React",
    theoryKey: "React Theory",
    codingKey: "React Coding-Medium",
    ratingKey: "React Overall Coding\nRating",
    cutoff: 2.5,
  },
  {
    name: "Node.js",
    theoryKey: "Node Theory",
    codingKey: "Node Coding-Medium",
    ratingKey: "Node Overall Coding Rating",
    cutoff: 2.5,
  },
  {
    name: "SQL",
    theoryKey: "SQL Theory",
    codingKey: "SQL Coding-Medium",
    ratingKey: "SQL Overall Coding\nRating",
    cutoff: 2.5,
  },
  {
    name: "Python",
    theoryKey: "Python Theory",
    codingKey: "Python-Medium",
    ratingKey: "Python Overall Coding Rating",
    cutoff: 2.5,
  },
] as const;

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
        {children}
      </span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}

function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 sm:p-4">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className="text-sm font-semibold text-gray-800 truncate">{value}</p>
    </div>
  );
}

function RadialScore({
  value,
  max,
  color,
  label,
  sublabel,
}: {
  value: number;
  max: number;
  color: string;
  label: string;
  sublabel: string;
}) {
  const [anim, setAnim] = useState(0);
  const size = 100;
  const sw = 8;
  const r = (size - sw * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(anim / max, 1));

  useEffect(() => {
    const t = setTimeout(() => {
      let v = 0;
      const step = value / 40;
      const iv = setInterval(() => {
        v += step;
        if (v >= value) {
          setAnim(value);
          clearInterval(iv);
        } else setAnim(v);
      }, 20);
    }, 300);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={sw}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.04s linear" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-gray-900 leading-none">
            {anim.toFixed(1)}
          </span>
          <span className="text-[10px] text-gray-400 font-medium">/{max}</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-700">{label}</p>
        <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>
      </div>
    </div>
  );
}

function SkillCard({
  candidate,
  skill,
}: {
  candidate: Candidate;
  skill: (typeof SKILLS)[number];
}) {
  const [barWidth, setBarWidth] = useState(0);
  const rating = Number(candidate[skill.ratingKey as keyof Candidate] ?? 0);
  const level = getLevel(rating, skill.cutoff);
  const pct = (rating / 5) * 100;
  const theory = qualVal(candidate[skill.theoryKey as keyof Candidate]);
  const coding = qualVal(candidate[skill.codingKey as keyof Candidate]);

  useEffect(() => {
    const t = setTimeout(() => setBarWidth(pct), 300 + Math.random() * 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <span className="font-semibold text-sm text-gray-900">
          {skill.name}
        </span>
        <div className="flex items-center gap-2">
          <span className={`font-bold text-sm ${level.text}`}>
            {rating}
            <span className="text-xs text-gray-400 font-normal">/5</span>
          </span>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${level.text} ${level.bg} ${level.border}`}
          >
            {level.label}
          </span>
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden mb-3">
        <div
          className={`h-full rounded-full ${level.width} ${level.bar} transition-all duration-700 ease-out`}
        />
      </div>

      {(theory || coding) && (
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-50">
          {[
            ["Theory", theory],
            ["Coding", coding],
          ].map(
            ([k, v]) =>
              v && (
                <div
                  key={k as string}
                  className="bg-gray-50 rounded-lg p-2.5 border border-gray-100"
                >
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-1">
                    {k}
                  </p>
                  <p className="text-xs text-black leading-relaxed">{v}</p>
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
}

function SoftSkillCard({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  if (!value) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">
        {label}
      </p>
      <p className="text-sm text-black leading-relaxed">{value}</p>
    </div>
  );
}

// ─── States ───────────────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-sm font-medium">Fetching your report…</p>
      </div>
    </div>
  );
}

function ErrorState({
  mobile,
  onBack,
}: {
  mobile: string;
  onBack: () => void;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-xs">
        <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-gray-800">No record found</h2>
        <p className="text-sm text-gray-500 mt-1">
          No interview record found for{" "}
          <span className="font-semibold text-gray-800">{mobile}</span>.
        </p>
        <button
          onClick={onBack}
          className="mt-6 text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Go back
        </button>
      </div>
    </div>
  );
}

const FeedbackDisplay = ({feedback}: {feedback: string}) => {
  const { feedbackText, actionItems } = parseFeedback(feedback);

  return (
    <div className="space-y-8">
      {/* 1. Qualitative Feedback Section */}
      <div>
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {feedbackText}
          </p>
        </div>
      </div>

      {/* 2. Action Items Section */}
      {actionItems.length > 0 && (
        <div>
            <SectionLabel>Action Items</SectionLabel>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {actionItems.map((item, index) => (
              <div 
                key={index} 
                className="flex items-start gap-3 border bg-white border-gray-200 p-4 rounded-lg shadow-sm"
              >
                <CheckCircle className="w-5 h-5 text-black mt-0.5 shrink-0" />
                <span className="text-sm font-medium text-black">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Report ──────────────────────────────────────────────────────────────

function Report({
  candidate,
  onBack,
}: {
  candidate: Candidate;
  onBack: () => void;
}) {
  const fsRating = Number(
    candidate["Overall FS Rating \n(1-10)\nCutoff - 5"] ?? 0,
  );
  const ntScore = Number(
    candidate["Final Non tech score\n(cut off - avg 3)"] ?? 0,
  );
  const feRating = Number(
    candidate["Overall FE Rating (1-5)\nCutoff - 2.5"] ?? 0,
  );
  const beRating = Number(
    candidate["Overall BE Rating (1-5)\nCutoff - 2.5"] ?? 0,
  );
  const fsLevel = getFsLevel(fsRating);
  const ntLevel = getLevel(ntScore, 3);
  const feLevel = getLevel(feRating, 2.5);
  const beLevel = getLevel(beRating, 2.5);
  const status = String(candidate["Interview Status"] ?? "");
  const feedback = qualVal(candidate["Final feedback from interviewer"]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="w-[80%] max-w-none mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Report
          </span>
          <div className="w-16" />
        </div>
      </div>

      <div
        className="w-full md:w-4/5 mx-auto px-4 sm:px-0 pt-8 space-y-8"
        style={{ maxWidth: "100%" }}
      >
        {/* Profile Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight tracking-tight">
                {qualVal(candidate["Candidate Name"]) ?? "—"}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {qualVal(candidate["Candidate mail id"]) ?? "—"}&nbsp;·&nbsp;
                {String(candidate["Mobile Number"] ?? "—")}
              </p>
              {qualVal(candidate["College"]) && (
                <p className="text-sm text-gray-500">{candidate["College"]}</p>
              )}
            </div>
            <span
              className={`self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border
             ${
               status.toLowerCase() === "completed"
                 ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                 : "text-gray-500 bg-gray-100 border-gray-200"
             }`}
            >
              {status || "—"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetaChip
              label="Year of Graduation"
              value={String(candidate["YOG"] ?? "—")}
            />
            <MetaChip
              label="Interview Date"
              value={formatDate(String(candidate["Interview Date"] ?? ""))}
            />
            <MetaChip
              label="Interview Time"
              value={formatTime(String(candidate["Interview Time"] ?? ""))}
            />
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 sm:p-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">
                Resume
              </p>
              {candidate["Candidate Resume Link"] ? (
                <div className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex gap-1">
                  <ExternalLink className="size-4" />

                  <a
                    href={candidate["Candidate Resume Link"] ?? "#"}
                    target="_blank"
                  >
                    View Resume
                  </a>
                </div>
              ) : (
                "-"
              )}
            </div>
          </div>
        </div>

        {/* Overall Performance */}
        <div>
          <SectionLabel>Overall Performance</SectionLabel>
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
              {/* Non-Tech Score */}
              <div className="flex flex-col items-center gap-3 p-6 sm:p-8">
                <RadialScore
                  value={ntScore}
                  max={5}
                  color="#f59e0b"
                  label="Non-Tech Score"
                  sublabel="Cutoff: 3 / 5"
                />
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full border ${ntLevel.text} ${ntLevel.bg} ${ntLevel.border}`}
                >
                  {ntLevel.label}
                </span>
              </div>
              {/* Frontend Rating */}
              <div className="flex flex-col items-center gap-3 p-6 sm:p-8">
                <RadialScore
                  value={feRating}
                  max={5}
                  color="#10b981"
                  label="Frontend Rating"
                  sublabel="Cutoff: 3 / 5"
                />
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full border ${feLevel.text} ${feLevel.bg} ${feLevel.border}`}
                >
                  {feLevel.label}
                </span>
              </div>
              <div className="flex flex-col items-center gap-3 p-6 sm:p-8">
                <RadialScore
                  value={beRating}
                  max={5}
                  color="#8b5cf6"
                  label="Backend Rating"
                  sublabel="Cutoff: 3 / 5"
                />
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full border ${beLevel.text} ${beLevel.bg} ${beLevel.border}`}
                >
                  {beLevel.label}
                </span>
              </div>
              {/* FS Score */}
              <div className="flex flex-col items-center gap-3 p-6 sm:p-8">
                <RadialScore
                  value={fsRating}
                  max={10}
                  color="#6366f1"
                  label="Full Stack Score"
                  sublabel="Cutoff: 5 / 10"
                />
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full border ${fsLevel.text} ${fsLevel.bg} ${fsLevel.border}`}
                >
                  {fsLevel.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <SectionLabel>Soft Skills</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SoftSkillCard
              label="Self Introduction"
              value={qualVal(candidate["Self Introduction"])}
            />
            <SoftSkillCard
              label="Project Explanation"
              value={qualVal(candidate["Project Explanation"])}
            />
            <SoftSkillCard
              label="Communication"
              value={qualVal(candidate["Communication"])}
            />
          </div>
        </div>

        {/* Technical Skills */}
        <div>
          <SectionLabel>Technical Skills</SectionLabel>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SKILLS.map((skill) => (
              <SkillCard key={skill.name} candidate={candidate} skill={skill} />
            ))}
          </div>
        </div>

        {/* Soft Skills */}

        {feedback && (
          <div>
            <SectionLabel>Interviewer Feedback</SectionLabel>
            <FeedbackDisplay feedback={feedback} />
          </div>
        )}
        {/* Footer */}
        <p className="text-center text-xs text-gray-400 pt-4">
          Confidential · {formatDate(String(candidate["Interview Date"] ?? ""))}
        </p>
      </div>
    </div>
  );
}

// ─── Page shell ───────────────────────────────────────────────────────────────

function ReportPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const mobile = params.get("mobile") ?? "";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["candidate", mobile],
    queryFn: () => fetchCandidate(mobile),
    enabled: !!mobile,
    retry: false,
  });

  const handleBack = () => router.push("/login");

  if (!mobile) {
    router.replace("/login");
    return null;
  }

  if (isLoading) return <LoadingState />;
  if (isError || !data)
    return <ErrorState mobile={mobile} onBack={handleBack} />;

  return <Report candidate={data} onBack={handleBack} />;
}

export default function ReportPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ReportPageInner />
    </Suspense>
  );
}
