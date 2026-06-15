import React from "react";
import { BookOpen, Clock, BarChart, User } from "lucide-react";
import { Course, Progress } from "../types";

interface CourseCardProps {
  key?: string;
  course: Course;
  progress: Progress | null;
  onSelect: (course: Course) => void;
  onEnroll: (course: Course) => any;
}

export default function CourseCard({
  course,
  progress,
  onSelect,
  onEnroll,
}: CourseCardProps) {
  
  // Difficulty levels style helper
  const difficultyStyles = {
    Beginner: "bg-green-50 text-green-700 ring-green-600/10",
    Intermediate: "bg-sky-50 text-sky-700 ring-sky-600/10",
    Advanced: "bg-rose-50 text-rose-700 ring-rose-600/10",
  }[course.difficulty] || "bg-gray-50 text-gray-700 ring-gray-600/10";

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xs hover:shadow-lg hover:border-indigo-100 transition-all duration-300">
      
      {/* Cover Image Header */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-50">
        <img
          src={course.coverImage || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=650"}
          alt={course.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        
        {/* Category Tag overlay */}
        <span className="absolute top-3 left-3 rounded-full bg-white/94 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-gray-800 shadow-sm">
          {course.category}
        </span>
      </div>

      {/* Course Specifications */}
      <div className="flex flex-1 flex-col p-5">
        
        {/* Author / Difficulty */}
        <div className="mb-2 flex items-center justify-between">
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${difficultyStyles}`}>
            {course.difficulty}
          </span>
          <span className="flex items-center text-xs text-gray-400 font-mono">
            <Clock className="mr-1 h-3 w-3" />
            {course.duration}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="line-clamp-1 font-heading text-base font-bold text-gray-900 group-hover:text-indigo-600 transition duration-150">
          {course.title}
        </h3>
        
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 flex-1">
          {course.description}
        </p>

        {/* Lessons Count and Instructor Name */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3.5 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <User className="h-3.5 w-3.5 text-gray-400" />
            <span className="truncate max-w-[120px] font-medium text-gray-600">{course.instructorName}</span>
          </div>
          <div className="flex items-center space-x-0.5 text-gray-400 font-mono">
            <BookOpen className="h-3.5 w-3.5 mr-0.5 text-gray-400" />
            <span>{course.lessonsCount} Modules</span>
          </div>
        </div>

        {/* Interactive Progress Tracking / Action Trigger */}
        <div className="mt-5 pt-1.5">
          {progress ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-600 font-mono bg-emerald-50 px-2 py-0.5 rounded">
                  {progress.completed ? "Completed" : "Enrolled"}
                </span>
                <span className="font-bold text-gray-700 font-mono">{progress.progressPercent}%</span>
              </div>
              
              {/* Progress Bar slider */}
              <div className="h-1.5 w-full rounded-full bg-gray-150 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    progress.completed ? "bg-emerald-500" : "bg-indigo-650"
                  }`}
                  style={{ width: `${progress.progressPercent}%` }}
                />
              </div>

              <button
                id={`course-continue-btn-${course.id}`}
                onClick={() => onSelect(course)}
                className="mt-3 flex w-full items-center justify-center rounded-xl bg-gray-50 hover:bg-indigo-50 hover:text-indigo-700 py-2 text-xs font-semibold text-gray-700 border border-gray-150 hover:border-indigo-100 transition cursor-pointer"
              >
                Continue Learning
              </button>
            </div>
          ) : (
            <div className="flex space-x-2">
              <button
                id={`course-view-syllabus-btn-${course.id}`}
                onClick={() => onSelect(course)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition cursor-pointer"
              >
                Syllabus
              </button>
              
              <button
                id={`course-enroll-btn-${course.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onEnroll(course);
                }}
                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
              >
                Enroll Now
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
