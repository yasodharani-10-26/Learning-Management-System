import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, ChevronRight, HelpCircle, MessagesSquare, Sparkles, Send, Loader2, Award, Zap } from "lucide-react";
import { Course, Lesson, Progress, ChatMessage, QuizQuestion } from "../types";

interface CourseViewerProps {
  course: Course;
  progress: Progress | null;
  onClose: () => void;
  onUpdateProgress: (lessonId: string, completed: boolean, quizScore?: { lessonId: string; score: number }) => Promise<void>;
  onIncrementXp: (amount: number) => void;
}

export default function CourseViewer({
  course,
  progress,
  onClose,
  onUpdateProgress,
  onIncrementXp,
}: CourseViewerProps) {
  
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const activeLesson = course.lessons[activeLessonIndex] || course.lessons[0];

  const [activeTab, setActiveTab] = useState<"quiz" | "assistant">("quiz");

  // Quiz states
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qIdx: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Dynamic AI Quiz states
  const [aiQuizLoading, setAiQuizLoading] = useState(false);
  const [customAiQuiz, setCustomAiQuiz] = useState<QuizQuestion[] | null>(null);
  const [isAiQuizActive, setIsAiQuizActive] = useState(false);

  // Assistant states
  const [assistantInput, setAssistantInput] = useState("");
  const [chatLogs, setChatLogs] = useState<{ [lessonId: string]: ChatMessage[] }>({});
  const [assistantLoading, setAssistantLoading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLogs, activeLesson.id, assistantLoading]);

  // Reset quiz state when switching lessons
  useEffect(() => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
    setCustomAiQuiz(null);
    setIsAiQuizActive(false);
  }, [activeLessonIndex]);

  const currentChatLogs = chatLogs[activeLesson.id] || [
    {
      role: "model",
      text: `Hello! I am your dedicated study partner for this lesson. If you have any doubts regarding "${activeLesson.title}", ask me below!`,
    },
  ];

  // Handle Marking Lesson Completed/Incomplete
  const handleMarkLessonStatus = async () => {
    if (!progress) return;
    const isCompleted = progress.completedLessons.includes(activeLesson.id);
    await onUpdateProgress(activeLesson.id, !isCompleted);
    
    if (!isCompleted) {
      // Award nice XP bonus for reading
      onIncrementXp(10);
      alert(`🎉 Lesson Completed!\nEarned 10 XP as reading reward.`);
    }
  };

  // Trigger custom REST call to generate an AI quiz on the current lesson
  const handleGenerateAiQuiz = async () => {
    setAiQuizLoading(true);
    setCustomAiQuiz(null);
    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: activeLesson.title,
          lessonContent: activeLesson.content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to consult Gemini backend for course quizzes.");
      }

      const data = await response.json();
      if (data.quiz && Array.isArray(data.quiz)) {
        setCustomAiQuiz(data.quiz);
        setIsAiQuizActive(true);
        setSelectedAnswers({});
        setQuizSubmitted(false);
        setQuizScore(null);
      } else {
        alert("The AI generated a mismatched response format. Please retry!");
      }
    } catch (err: any) {
      alert(`AI Engine error: ${err?.message || "Internal server error"}`);
    } finally {
      setAiQuizLoading(false);
    }
  };

  // Submit standard/custom quiz answers
  const handleSubmitQuiz = async () => {
    const activeQuestions = isAiQuizActive && customAiQuiz ? customAiQuiz : (activeLesson.quiz || []);
    
    if (activeQuestions.length === 0) return;

    let correctCount = 0;
    activeQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const percentScore = Math.round((correctCount / activeQuestions.length) * 100);
    setQuizScore(percentScore);
    setQuizSubmitted(true);

    if (progress) {
      // Push score mapping straight to Firestore
      await onUpdateProgress(activeLesson.id, true, {
        lessonId: activeLesson.id,
        score: percentScore,
      });

      // Award XP based on accuracy
      const xpWon = percentScore >= 100 ? 25 : (percentScore >= 50 ? 15 : 5);
      onIncrementXp(xpWon);
    }
  };

  // Submit tutor doubt
  const handleSendDoubt = async () => {
    const query = assistantInput.trim();
    if (!query) return;

    // Flush Input & Append message locally
    setAssistantInput("");
    const userMsg: ChatMessage = { role: "user", text: query };
    const historySnapshot = [...currentChatLogs, userMsg];
    
    setChatLogs({
      ...chatLogs,
      [activeLesson.id]: historySnapshot,
    });
    
    setAssistantLoading(true);

    try {
      const response = await fetch("/api/ask-doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: activeLesson.title,
          lessonContent: activeLesson.content,
          question: query,
          chatHistory: currentChatLogs.slice(-4), // slice only text entries
        }),
      });

      if (!response.ok) {
        throw new Error("Tutor backend refused query.");
      }

      const data = await response.json();
      
      const tutorMsg: ChatMessage = {
        role: "model",
        text: data.answer || "I parsed the context but am having trouble framing an answer.",
      };

      setChatLogs({
        ...chatLogs,
        [activeLesson.id]: [...historySnapshot, tutorMsg],
      });
      
      // Award tutor interactive XP point
      onIncrementXp(5);

    } catch (err: any) {
      const errorMsg: ChatMessage = {
        role: "model",
        text: `⚠️ Tutor connection trouble: ${err?.message || "Request timed out"}. please try again!`,
      };
      setChatLogs({
        ...chatLogs,
        [activeLesson.id]: [...historySnapshot, errorMsg],
      });
    } finally {
      setAssistantLoading(false);
    }
  };

  const isCurrentLessonDone = progress?.completedLessons.includes(activeLesson.id) || false;
  const currentQuestions = isAiQuizActive && customAiQuiz ? customAiQuiz : (activeLesson.quiz || []);

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-gray-50/50">
      
      {/* Classroom Ribbon / Subheader */}
      <div className="border-b border-gray-150 bg-white p-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button
            id="classroom-back-btn"
            onClick={onClose}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Leave Classroom</span>
          </button>

          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-mono font-bold text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded">
              Active Course Syllabus
            </span>
            <span className="font-heading text-xs font-bold text-gray-900 truncate max-w-[200px] md:max-w-md">
              {course.title}
            </span>
          </div>
        </div>
      </div>

      {/* Main Core Viewport: Lesson Side List & Main Content Frame */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row shadow-sm bg-white overflow-hidden">
        
        {/* Lesson Chapters Sidebar */}
        <div className="w-full border-r border-gray-100 bg-gray-50/50 lg:w-72 divide-y divide-gray-100 font-sans">
          <div className="p-4 bg-gray-50 border-b border-gray-150">
            <p className="text-[11px] font-extrabold tracking-widest text-gray-500 uppercase font-mono">
              Chapters Timeline
            </p>
          </div>

          <div className="divide-y divide-gray-100 max-h-[300px] lg:max-h-[700px] overflow-y-auto">
            {course.lessons.map((les, idx) => {
              const isDone = progress?.completedLessons.includes(les.id) || false;
              const isActive = idx === activeLessonIndex;

              return (
                <button
                  key={les.id}
                  id={`timeline-lesson-select-${idx}`}
                  onClick={() => setActiveLessonIndex(idx)}
                  className={`flex w-full items-start p-4 text-left transition ${
                    isActive ? "bg-white border-l-4 border-indigo-600" : "hover:bg-gray-100/60"
                  }`}
                >
                  <div className="mr-3 mt-0.5">
                    {isDone ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 fill-emerald-50" />
                    ) : (
                      <div className="h-4.5 w-4.5 rounded-full border-2 border-gray-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`line-clamp-2 text-xs font-bold leading-tight ${isActive ? "text-indigo-950 font-semibold" : "text-gray-700"}`}>
                      {les.title}
                    </p>
                    <span className="mt-1 block text-[10px] text-gray-400 font-mono">
                      {les.duration} Duration
                    </span>
                  </div>

                  <ChevronRight className="ml-1 h-3.5 w-3.5 text-gray-300 self-center" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Lesson content + doubt/quiz tab panels */}
        <div className="flex-1 flex flex-col min-w-0 divide-y divide-gray-100">
          
          {/* 1. Module Reading Area */}
          <div className="p-6 md:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-1.5 text-[10px] text-gray-400 font-mono">
                <span>Module {activeLessonIndex + 1} of {course.lessons.length}</span>
                <span>•</span>
                <span>Est. {activeLesson.duration}</span>
              </div>
              
              <h2 className="font-heading text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                {activeLesson.title}
              </h2>
            </div>

            {/* Structured educational lesson body */}
            <div className="markdown-body text-xs text-gray-700 whitespace-pre-line bg-gray-50 border border-gray-100 rounded-2xl p-5 md:p-6 leading-relaxed">
              {activeLesson.content}
            </div>

            {/* Checkbox state toggler */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50/50">
              <div>
                <p className="text-xs font-bold text-gray-900">Done reading this core chapter?</p>
                <p className="text-[10px] text-gray-400">Marking completed awards academic points and XP logs.</p>
              </div>

              <button
                id="classroom-lesson-complete-checkbox"
                onClick={handleMarkLessonStatus}
                className={`inline-flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-semibold shadow-2xs transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                  isCurrentLessonDone
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-indigo-600 text-white hover:bg-indigo-500"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isCurrentLessonDone ? "Lesson Completed!" : "Mark Completed"}</span>
              </button>
            </div>
          </div>

          {/* 2. Advanced Learning Tabs (Practice Quizzes & Doubt AI Chat logs) */}
          <div className="bg-gray-50/40 p-6 md:p-8">
            
            {/* Tabs Controller */}
            <div className="flex border-b border-gray-200">
              <button
                id="classroom-tab-quiz"
                onClick={() => setActiveTab("quiz")}
                className={`flex items-center space-x-1.5 border-b-2 px-4 py-3.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "quiz"
                    ? "border-indigo-650 text-indigo-700"
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                <HelpCircle className="h-4 w-4" />
                <span>Chapter Quiz Practice</span>
                {isAiQuizActive && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700">AI</span>
                )}
              </button>

              <button
                id="classroom-tab-assistant"
                onClick={() => setActiveTab("assistant")}
                className={`flex items-center space-x-1.5 border-b-2 px-4 py-3.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "assistant"
                    ? "border-indigo-650 text-indigo-700"
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                <MessagesSquare className="h-4 w-4" />
                <span>Lesson Doubt Assistant</span>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
              </button>
            </div>

            {/* Tab Contents */}
            <div className="mt-6">
              
              {activeTab === "quiz" && (
                /* QUIZ CONTAINER */
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-3xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-sm font-bold text-gray-905 flex items-center">
                        {isAiQuizActive ? (
                          <><Sparkles className="mr-1.5 h-4.5 w-4.5 text-amber-500" /> Active Dynamic AI Practice Quiz</>
                        ) : (
                          <><HelpCircle className="mr-1.5 h-4.5 w-4.5 text-indigo-500" /> Pre-configured Practice Quiz</>
                        )}
                      </h3>
                      <p className="text-[10px] text-gray-400">Score 100% to win maximum XP awards.</p>
                    </div>

                    {/* AI Quiz generator trigger */}
                    {!isAiQuizActive && (
                      <button
                        id="classroom-ai-quiz-generate"
                        onClick={handleGenerateAiQuiz}
                        disabled={aiQuizLoading}
                        className="inline-flex items-center space-x-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3.5 py-1.5 rounded-lg transition duration-200 shadow-3xs cursor-pointer active:scale-95 disabled:opacity-40"
                      >
                        {aiQuizLoading ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
                            <span>AI Coding Quiz...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                            <span>Generate Custom AI Quiz</span>
                          </>
                        )}
                      </button>
                    )}

                    {isAiQuizActive && (
                      <button
                        id="classroom-ai-quiz-reset"
                        onClick={() => {
                          setIsAiQuizActive(false);
                          setCustomAiQuiz(null);
                          setQuizSubmitted(false);
                          setQuizScore(null);
                          setSelectedAnswers({});
                        }}
                        className="text-[10px] font-semibold text-indigo-650 bg-indigo-50 px-2.5 py-1 rounded hover:bg-indigo-100 transition duration-150"
                      >
                        Back to Pre-saved Quiz
                      </button>
                    )}
                  </div>

                  {currentQuestions.length > 0 ? (
                    <div className="space-y-6">
                      {currentQuestions.map((q, qIdx) => (
                        <div key={qIdx} className="space-y-2.5">
                          <p className="text-xs font-bold text-gray-900">
                            {qIdx + 1}. {q.question}
                          </p>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = selectedAnswers[qIdx] === optIdx;
                              const isCorrect = q.correctIndex === optIdx;
                              
                              let optionStyle = "border-gray-200 hover:bg-gray-50/50";
                              if (isSelected) optionStyle = "border-indigo-600 bg-indigo-50/30 text-indigo-900";
                              
                              if (quizSubmitted) {
                                if (isCorrect) {
                                  optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold";
                                } else if (isSelected) {
                                  optionStyle = "border-rose-400 bg-rose-50 text-rose-850";
                                } else {
                                  optionStyle = "border-gray-100 opacity-60";
                                }
                              }

                              return (
                                <button
                                  key={optIdx}
                                  id={`quiz-option-${qIdx}-${optIdx}`}
                                  disabled={quizSubmitted}
                                  onClick={() => setSelectedAnswers({ ...selectedAnswers, [qIdx]: optIdx })}
                                  className={`w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer flex items-center space-x-2 ${optionStyle}`}
                                >
                                  <span className="font-mono bg-gray-100 rounded px-1.5 py-0.5 text-[10px] font-bold text-gray-500 uppercase">
                                    {String.fromCharCode(65 + optIdx)}
                                  </span>
                                  <span className="flex-1 leading-tight">{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {/* Display Score logs */}
                      {quizSubmitted && quizScore !== null && (
                        <div className={`rounded-xl border p-4 flex items-center justify-between ${
                          quizScore >= 100
                            ? "bg-emerald-50 border-emerald-150 text-emerald-850"
                            : "bg-amber-50 border-amber-150 text-amber-850"
                        }`}>
                          <div className="flex items-center space-x-3">
                            <div className="rounded-full bg-white p-2 shadow-4xs">
                              {quizScore >= 100 ? <Award className="h-6 w-6 text-emerald-600" /> : <Zap className="h-6 w-6 text-amber-500" />}
                            </div>
                            <div>
                              <h4 className="text-xs font-extrabold font-heading">
                                Quiz Evaluation Completed!
                              </h4>
                              <p className="text-[10px] opacity-80 mt-0.5">
                                You scored <strong>{quizScore}%</strong> successfully.
                              </p>
                            </div>
                          </div>
                          
                          <p className="font-heading text-2xl font-bold font-mono">
                            {quizScore}%
                          </p>
                        </div>
                      )}

                      {/* Action buttons */}
                      {!quizSubmitted && (
                        <div className="flex justify-end pt-2">
                          <button
                            id="quiz-submit-btn"
                            disabled={Object.keys(selectedAnswers).length < currentQuestions.length}
                            onClick={handleSubmitQuiz}
                            className="inline-flex items-center justify-center rounded-xl bg-gray-950 px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] active:translate-y-0.5 transition duration-200 cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                          >
                            Submit Quiz Answers
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-12 border-2 border-dashed border-gray-150 rounded-xl text-center text-gray-400">
                      <HelpCircle className="mx-auto h-10 w-10 text-gray-250 mb-2" />
                      <p className="text-xs font-semibold text-gray-600">No Pre-seeded quiz on this lesson.</p>
                      <p className="text-[10px] text-gray-400 mt-1">Don't worry! Instructors can add them, or you can click "Generate Custom AI Quiz" above right now to build a bespoke quiz dynamic!</p>
                    </div>
                  )}

                </div>
              )}

              {activeTab === "assistant" && (
                /* DOUBT TUTOR AI CONTAINER */
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-3xs flex flex-col h-[500px]">
                  
                  {/* Chat logs timeline scroll */}
                  <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
                    {currentChatLogs.map((msg, mIdx) => {
                      const isAI = msg.role === "model";
                      return (
                        <div key={mIdx} className={`flex ${isAI ? "justify-start" : "justify-end"}`}>
                          <div className={`max-w-[85%] rounded-2xl p-4.5 text-xs leading-relaxed ${
                            isAI
                              ? "bg-indigo-50/70 text-gray-800 border border-indigo-100 rounded-tl-none font-sans"
                              : "bg-slate-900 text-white rounded-tr-none font-sans"
                          }`}>
                            <div className="font-sans whitespace-pre-line">
                              {msg.text}
                            </div>
                            <span className="block text-[8px] text-right mt-1 opacity-50 uppercase tracking-widest font-mono">
                              {isAI ? "LMS Assistant" : "Student"}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {assistantLoading && (
                      <div className="flex justify-start">
                        <div className="max-w-[85%] rounded-2xl p-4 bg-gray-50 border border-gray-150 rounded-tl-none text-xs flex items-center space-x-2 text-gray-500">
                          <Loader2 className="h-4 w-4 animate-spin text-indigo-650" />
                          <span className="font-semibold select-none animate-pulse">LMS Doubt Tutor and Gemini consulting...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* doubt chat composer form */}
                  <div className="flex space-x-2 pt-2 border-t border-gray-150">
                    <input
                      id="classroom-assistant-input"
                      type="text"
                      value={assistantInput}
                      onChange={(e) => setAssistantInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendDoubt()}
                      placeholder="e.g. Can you explain client-server architecture using an analogy?"
                      className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-slate-900 focus:border-indigo-550 focus:outline-hidden"
                    />
                    <button
                      id="classroom-assistant-send-btn"
                      onClick={handleSendDoubt}
                      disabled={!assistantInput.trim() || assistantLoading}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs hover:bg-indigo-550 transition disabled:opacity-30 cursor-pointer active:scale-95"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
