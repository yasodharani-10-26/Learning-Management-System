import React, { useState } from "react";
import { Plus, Trash, BookOpen, Clock, Tag, Image, BookUp2, FileText, CheckCircle } from "lucide-react";
import { Course, Lesson, CourseDifficulty, QuizQuestion } from "../types";

interface InstructorDashboardProps {
  courses: Course[];
  activeInstructorId: string;
  onAddCourse: (newCourse: Course) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
}

export default function InstructorDashboard({
  courses,
  activeInstructorId,
  onAddCourse,
  onDeleteCourse,
}: InstructorDashboardProps) {
  
  const instructorCourses = courses.filter((c) => c.instructorId === activeInstructorId || c.instructorId.startsWith("seed-inst"));

  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Course Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Software Engineering");
  const [difficulty, setDifficulty] = useState<CourseDifficulty>("Beginner");
  const [duration, setDuration] = useState("8 Hours");
  const [coverImage, setCoverImage] = useState("");

  // Core Lesson drafting state inside creator
  const [lessons, setLessons] = useState<Lesson[]>([
    {
      id: "lesson-temp-1",
      title: "Module 1: Foundations",
      duration: "15 mins",
      content: "Explain modern architecture in detail. Describe client and server duties.",
      quiz: [
        {
          question: "Which side is responsible for UI rendering in modern apps?",
          options: ["Client Side", "Server Side", "Database Cluster", "Network Gateways"],
          correctIndex: 0,
        },
      ],
    },
  ]);

  // Handle adding an empty lesson draft
  const handleAddLessonDraft = () => {
    const newId = `lesson-temp-${Date.now()}`;
    setLessons([
      ...lessons,
      {
        id: newId,
        title: `Module ${lessons.length + 1}: Course Chapter`,
        duration: "20 mins",
        content: "Write lesson body documentation here...",
        quiz: [
          {
            question: "Draft your multiple choice question here?",
            options: ["Option A (Correct)", "Option B", "Option C", "Option D"],
            correctIndex: 0,
          },
        ],
      },
    ]);
  };

  const handleRemoveLessonDraft = (index: number) => {
    if (lessons.length === 1) return;
    setLessons(lessons.filter((_, idx) => idx !== index));
  };

  const handleLessonChange = (index: number, field: keyof Lesson, value: any) => {
    const updated = [...lessons];
    updated[index] = { ...updated[index], [field]: value };
    setLessons(updated);
  };

  const handleQuizChange = (lessonIndex: number, quizIndex: number, field: keyof QuizQuestion, value: any) => {
    const updated = [...lessons];
    const lesson = { ...updated[lessonIndex] };
    if (!lesson.quiz) lesson.quiz = [];
    const quizList = [...lesson.quiz];
    quizList[quizIndex] = { ...quizList[quizIndex], [field]: value };
    lesson.quiz = quizList;
    updated[lessonIndex] = lesson;
    setLessons(updated);
  };

  const handleQuizOptionChange = (lessonIndex: number, quizIndex: number, optionIndex: number, val: string) => {
    const updated = [...lessons];
    const lesson = { ...updated[lessonIndex] };
    if (!lesson.quiz) return;
    const quizList = [...lesson.quiz];
    const q = { ...quizList[quizIndex] };
    const opts = [...q.options];
    opts[optionIndex] = val;
    q.options = opts;
    quizList[quizIndex] = q;
    lesson.quiz = quizList;
    updated[lessonIndex] = lesson;
    setLessons(updated);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !description.trim() || !duration.trim()) {
      setError("Please fill out all required course fields.");
      return;
    }

    const seededId = `course-${Date.now()}`;
    const defaultCover = coverImage.trim() || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600";

    // Clean generated IDs
    const finalLessons = lessons.map((les, index) => ({
      ...les,
      id: `lesson-${seededId}-${index + 1}`,
    }));

    const newCourseTemp: Course = {
      id: seededId,
      title,
      description,
      category,
      difficulty,
      duration,
      instructorId: activeInstructorId,
      instructorName: "Professor Me", // fallback, will be replaced inside App.tsx profile
      instructorEmail: "me@lms.academy",
      coverImage: defaultCover,
      lessonsCount: finalLessons.length,
      lessons: finalLessons,
      createdAt: new Date().toISOString(),
    };

    try {
      await onAddCourse(newCourseTemp);
      setSuccess("Successfully published your new professional course!");
      
      // Reset State
      setTitle("");
      setDescription("");
      setCoverImage("");
      setLessons([
        {
          id: "lesson-temp-1",
          title: "Module 1: Foundations",
          duration: "15 mins",
          content: "Explain modern architecture in detail. Describe client and server duties.",
          quiz: [
            {
              question: "Which side is responsible for UI rendering in modern apps?",
              options: ["Client Side", "Server Side", "Database Cluster", "Network Gateways"],
              correctIndex: 0,
            },
          ],
        },
      ]);
      setIsCreating(false);
    } catch (err: any) {
      setError(err?.message || "Failed to publish course. Please verify fields.");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Upper controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-gray-900 sm:text-xl">
            Educator Course Workspace
          </h2>
          <p className="text-xs text-gray-500">
            Publish courses, write lessons, configure custom quizzes, or clean up active drafts.
          </p>
        </div>

        <button
          id="instructor-draft-toggle-btn"
          onClick={() => {
            setIsCreating(!isCreating);
            setError("");
            setSuccess("");
          }}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition cursor-pointer"
        >
          {isCreating ? "View Dashboard" : <><Plus className="mr-1.5 h-4 w-4" /> Create Course</>}
        </button>
      </div>

      {isCreating ? (
        /* Create Course Form */
        <form onSubmit={handlePublish} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs space-y-6">
          
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-heading text-sm font-semibold text-gray-900 flex items-center">
              <BookUp2 className="mr-2 h-4 w-4 text-indigo-500" /> Primary Course Configurations
            </h3>
          </div>

          {error && <div className="rounded-xl bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">{error}</div>}
          {success && <div className="rounded-xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">{success}</div>}

          {/* Grid inputs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700">Course Syllabus Title *</label>
              <input
                id="instructor-course-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Advanced Quantum Mechanics & Cryptography"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700">Academic Category *</label>
              <select
                id="instructor-course-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
              >
                <option value="Software Engineering">Software Engineering</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="Data Analytics">Data Analytics</option>
                <option value="Cybersecurity">Cybersecurity</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700">Difficulty Grade *</label>
              <select
                id="instructor-course-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as CourseDifficulty)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
              >
                <option value="Beginner">Beginner (Undergrad First-Year)</option>
                <option value="Intermediate">Intermediate (Core Elective)</option>
                <option value="Advanced">Advanced (Graduate Seminar)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700">Estimated Duration *</label>
              <input
                id="instructor-course-duration"
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 15 Hours"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-bold text-gray-700">Cover Image URL</label>
              <input
                id="instructor-course-image"
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-bold text-gray-700">Course Long Description *</label>
              <textarea
                id="instructor-course-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Draft a detailed abstract for prospective students..."
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

          </div>

          {/* Lessons Draft Editor */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h4 className="font-heading text-xs font-bold text-gray-900 flex items-center">
                <FileText className="mr-1.5 h-4 w-4 text-purple-600" /> Syllabus Modules List ({lessons.length})
              </h4>
              <button
                type="button"
                id="instructor-add-lesson-btn"
                onClick={handleAddLessonDraft}
                className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-650 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> <span>Add Lesson</span>
              </button>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {lessons.map((les, lIdx) => (
                <div key={les.id} className="rounded-xl border border-gray-150 p-4 space-y-3 relative bg-gray-50/50">
                  <div className="absolute top-4 right-4">
                    <button
                      type="button"
                      id={`instructor-remove-lesson-btn-${lIdx}`}
                      onClick={() => handleRemoveLessonDraft(lIdx)}
                      disabled={lessons.length === 1}
                      title="Delete this chapter"
                      className="text-gray-400 hover:text-red-500 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Module Title</label>
                      <input
                        type="text"
                        required
                        value={les.title}
                        onChange={(e) => handleLessonChange(lIdx, "title", e.target.value)}
                        placeholder="e.g. Chapter 1: Introduction"
                        className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Study Time</label>
                      <input
                        type="text"
                        required
                        value={les.duration}
                        onChange={(e) => handleLessonChange(lIdx, "duration", e.target.value)}
                        placeholder="e.g. 15 mins"
                        className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">Lesson Content</label>
                    <textarea
                      rows={4}
                      required
                      value={les.content}
                      onChange={(e) => handleLessonChange(lIdx, "content", e.target.value)}
                      placeholder="Write complete educational explanation documents..."
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  {/* Single multiple choice quiz question per chapter */}
                  {les.quiz && les.quiz.map((qz, qIdx) => (
                    <div key={qIdx} className="border-t border-gray-200/60 pt-3 mt-2 space-y-2">
                      <p className="text-[10px] font-bold text-amber-700 bg-amber-50 rounded px-2 py-0.5 inline-block uppercase tracking-wider">
                        Initial Chapter Quiz Setup
                      </p>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-gray-500">Question Text</label>
                        <input
                          type="text"
                          required
                          value={qz.question}
                          onChange={(e) => handleQuizChange(lIdx, qIdx, "question", e.target.value)}
                          placeholder="e.g. What is the sum of angles inside a triangle?"
                          className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {qz.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center space-x-1.5">
                            <span className="text-xs font-mono font-bold text-gray-400">{String.fromCharCode(65 + optIdx)}.</span>
                            <input
                              type="text"
                              required
                              value={opt}
                              onChange={(e) => handleQuizOptionChange(lIdx, qIdx, optIdx, e.target.value)}
                              placeholder={`Option ${optIdx + 1}`}
                              className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
                        <div className="space-y-0.5">
                          <label className="text-[10px] font-semibold text-gray-500">Correct Option Match *</label>
                          <select
                            value={qz.correctIndex}
                            onChange={(e) => handleQuizChange(lIdx, qIdx, "correctIndex", parseInt(e.target.value))}
                            className="w-full rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-950 focus:border-indigo-500 focus:outline-hidden"
                          >
                            <option value={0}>A (Option 1)</option>
                            <option value={1}>B (Option 2)</option>
                            <option value={2}>C (Option 3)</option>
                            <option value={3}>D (Option 4)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              id="instructor-form-cancel"
              onClick={() => setIsCreating(false)}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="instructor-form-submit"
              className="rounded-xl bg-indigo-600 px-5.5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer"
            >
              Publish Course to Marketplace
            </button>
          </div>

        </form>
      ) : (
        /* Instructor dashboard statistics and courses list */
        <div className="space-y-6">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-4.5 shadow-2xs">
              <p className="text-xs font-medium text-gray-400">Total Authored Programs</p>
              <p className="mt-2 text-2xl font-bold font-mono text-gray-900">{instructorCourses.length}</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-4.5 shadow-2xs">
              <p className="text-xs font-medium text-gray-400">Target Level Distribution</p>
              <div className="mt-2.5 flex space-x-1.5 text-[10px] font-semibold">
                <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">Beg: {instructorCourses.filter(c => c.difficulty === "Beginner").length}</span>
                <span className="bg-sky-50 text-sky-700 px-2 py-0.5 rounded">Int: {instructorCourses.filter(c => c.difficulty === "Intermediate").length}</span>
                <span className="bg-rose-50 text-rose-700 px-2 py-0.5 rounded">Adv: {instructorCourses.filter(c => c.difficulty === "Advanced").length}</span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-4.5 shadow-2xs">
              <p className="text-xs font-medium text-gray-400">Classroom Credentials</p>
              <p className="mt-2 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-150 rounded px-2.5 py-1 inline-block uppercase tracking-wider font-mono">
                Verified Instructor
              </p>
            </div>
          </div>

          {/* Courses Manager Table */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xs">
            <div className="border-b border-gray-100 p-4 bg-gray-50/50">
              <p className="text-xs font-extrabold text-gray-900 font-heading">
                My Authored Courses Catalog
              </p>
            </div>

            {instructorCourses.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {instructorCourses.map((crs) => (
                  <div key={crs.id} className="flex flex-col items-start justify-between p-4 sm:flex-row sm:items-center hover:bg-gray-50/30 transition">
                    <div className="flex space-x-3 items-center">
                      <img src={crs.coverImage} alt={crs.title} className="h-10 w-10 rounded-lg object-cover border border-gray-100 shadow-3xs" />
                      <div>
                        <h4 className="font-heading text-xs font-bold text-gray-900">{crs.title}</h4>
                        <div className="mt-1 flex items-center space-x-2 text-[10px] text-gray-400 font-mono">
                          <span>{crs.category}</span>
                          <span>•</span>
                          <span>{crs.duration}</span>
                          <span>•</span>
                          <span>{crs.lessons.length} Lessons</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center space-x-3 sm:mt-0">
                      {/* Seed marker */}
                      {crs.instructorId.startsWith("seed-inst") ? (
                        <span className="text-[9px] font-extrabold font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded uppercase">
                          System Core Seed
                        </span>
                      ) : (
                        <button
                          id={`instructor-delete-course-btn-${crs.id}`}
                          onClick={() => {
                            if (window.confirm("Are you sure you want to permanently delete this course? This is irreversible.")) {
                              onDeleteCourse(crs.id);
                            }
                          }}
                          className="flex h-8 items-center space-x-1.5 rounded-lg border border-red-150 bg-red-50 text-xs font-semibold text-red-600 px-3.5 hover:bg-red-100 transition duration-150 cursor-pointer"
                        >
                          <Trash className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-gray-400">
                <BookOpen className="mx-auto h-10 w-10 text-gray-250" />
                <p className="mt-2 text-xs font-medium">No courses published yet.</p>
                <p className="text-[10px] text-gray-400 mt-1">Click "Create Course" in the upper right to author your first program.</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
