import React from "react";
import { Award, BookOpen, CheckCircle2, TrendingUp, Sparkles, FileText } from "lucide-react";
import { Course, Progress } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

interface StudentDashboardProps {
  progresses: Progress[];
  courses: Course[];
  xpPoints: number;
  onSelectCourse: (course: Course) => void;
}

export default function StudentDashboard({
  progresses,
  courses,
  xpPoints,
  onSelectCourse,
}: StudentDashboardProps) {

  // Map progress items to Course and Title information
  const statsData = progresses.map((p) => {
    const courseObj = courses.find((c) => c.id === p.courseId);
    return {
      name: p.courseTitle || courseObj?.title || p.courseId,
      Progress: p.progressPercent,
      completed: p.completed ? 1 : 0,
    };
  });

  // Calculate quiz scoring statistics
  const quizScoresData: any[] = [];
  progresses.forEach((p) => {
    const courseObj = courses.find((c) => c.id === p.courseId);
    Object.keys(p.quizScores).forEach((lessonId) => {
      const lessonObj = courseObj?.lessons.find((l) => l.id === lessonId);
      quizScoresData.push({
        lesson: lessonObj?.title ? (lessonObj.title.length > 20 ? lessonObj.title.substring(0, 20) + "..." : lessonObj.title) : lessonId,
        Score: p.quizScores[lessonId],
        course: p.courseTitle || courseObj?.title || "LMS Core",
      });
    });
  });

  const totalEnrolled = progresses.length;
  const totalCompleted = progresses.filter((p) => p.completed).length;
  const completionRate = totalEnrolled > 0 ? Math.round((totalCompleted / totalEnrolled) * 100) : 0;

  // Decide user title rank based on cumulative XP
  const getRank = (xp: number) => {
    if (xp >= 150) return { title: "Grand Scholar", level: "Elite", color: "text-amber-700 bg-amber-50 border-amber-200" };
    if (xp >= 100) return { title: "Aspirant Sage", level: "Gold", color: "text-purple-700 bg-purple-50 border-purple-200" };
    if (xp >= 50) return { title: "Journeyman Adept", level: "Silver", color: "text-indigo-700 bg-indigo-50 border-indigo-200" };
    return { title: "Novice Initiate", level: "Bronze", color: "text-slate-700 bg-slate-50 border-slate-200" };
  };

  const rank = getRank(xpPoints);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="overflow-hidden rounded-2xl bg-slate-900 px-6 py-8 text-white shadow-md relative">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <Sparkles className="h-40 w-40 text-indigo-400" />
        </div>
        
        <div className="max-w-xl space-y-2">
          <div className="flex items-center space-x-2">
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold tracking-wider text-indigo-300 uppercase font-mono">
              Academy Portal
            </span>
          </div>
          <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, Lifelong Learner!
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Monitor your continuous metrics below. Complete lessons, ace AI-generated quizzes, and consult the doubt assistant to generate real-time XP.
          </p>
        </div>
      </div>

      {/* Bento Grid Analytics Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        
        {/* Enrolled Card */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 font-sans">Active Courses</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold text-gray-900 font-mono">
            {totalEnrolled}
          </p>
          <p className="mt-1 text-[11px] text-gray-400">Total enrolled programs</p>
        </div>

        {/* Completed Card */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 font-sans">Graduated Modules</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold text-gray-900 font-mono">
            {totalCompleted}
          </p>
          <p className="mt-1 text-[11px] text-gray-400">100% full completions</p>
        </div>

        {/* Completion Rate Card */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 font-sans">Success Rate</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold text-gray-900 font-mono">
            {completionRate}%
          </p>
          <p className="mt-1 text-[11px] text-gray-400">Target to graduate ratio</p>
        </div>

        {/* Medal / Rank Card */}
        <div className={`rounded-2xl border p-5 shadow-2xs hover:shadow-xs transition duration-150 ${rank.color}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold font-sans">Scholar Status</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/70 shadow-3xs">
              <Award className="h-4.5 w-4.5 text-amber-500" />
            </div>
          </div>
          <p className="mt-4 font-heading text-xl font-extrabold truncate">
            {rank.title}
          </p>
          <p className="mt-1 text-[11px] font-mono tracking-wider uppercase font-semibold text-opacity-80">
            {rank.level} Tier
          </p>
        </div>

      </div>

      {/* Recharts Analytics Charts Section */}
      {totalEnrolled > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          
          {/* Chart 1: Course Completion bars */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs">
            <h3 className="font-heading text-sm font-bold text-gray-900 mb-4">
              Enrolled Progress Analytics (%)
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "1px solid #f3f4f6", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
                  />
                  <Bar dataKey="Progress" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={25} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Quiz performance levels */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs">
            <h3 className="font-heading text-sm font-bold text-gray-900 mb-4">
              Quiz Average Performance Metrics (%)
            </h3>
            <div className="h-64 w-full">
              {quizScoresData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={quizScoresData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="lesson" stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: "12px", border: "1px solid #f3f4f6" }}
                    />
                    <Line type="monotone" dataKey="Score" stroke="#d97706" strokeWidth={2.5} activeDot={{ r: 6 }} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center p-6 text-gray-400">
                  <FileText className="h-10 w-10 text-gray-300 mb-2" />
                  <p className="text-xs font-medium">No quizzes taken yet.</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Solve a lesson multiple choice quiz to see trends here.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 p-12 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-4 text-sm font-bold text-gray-900">No enrolled courses</h3>
          <p className="mt-1 text-xs text-gray-500">Pick any course below from the catalog and enroll to activate your dashboard.</p>
        </div>
      )}

      {/* Graduation Certificates (If user has completed any course) */}
      {totalCompleted > 0 && (
        <div className="rounded-2xl border border-indigo-50 bg-indigo-50/30 p-5">
          <div className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-indigo-600" />
            <h3 className="font-heading text-sm font-bold text-indigo-950">
              Digital Academic Certificates Ready
            </h3>
          </div>
          <p className="mt-1 text-xs text-indigo-700">
            You've graduated from specialized university-level courses! Download your formal certification.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {progresses
              .filter((p) => p.completed)
              .map((p) => (
                <div key={p.courseId} className="flex items-center justify-between rounded-xl bg-white p-4 border border-indigo-100 shadow-3xs">
                  <div>
                    <h4 className="font-heading text-xs font-bold text-gray-900 truncate max-w-[200px]">
                      {p.courseTitle}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-mono">
                      Completed successfully
                    </p>
                  </div>
                  
                  {/* Download Mock Certificate with elegant design alert */}
                  <button
                    id={`cert-download-btn-${p.courseId}`}
                    onClick={() => {
                      alert(`📜 CERTIFICATE ACCOMPLISHMENT\n-------------------------------\nThis certifies that you have completed 100% of "${p.courseTitle}" with success!\n\nEarned: Vertex Gold Scholar Badge\nVerified ID: vtx-${p.courseId}-${Math.round(Math.random() * 90000 + 10000)}`);
                    }}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-500 transition cursor-pointer"
                  >
                    View Certificate
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

    </div>
  );
}
