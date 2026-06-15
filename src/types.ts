export type UserRole = "Student" | "Instructor";
export type CourseDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  duration: string;
  quiz?: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: CourseDifficulty;
  duration: string;
  instructorId: string;
  instructorName: string;
  instructorEmail: string;
  coverImage: string;
  lessonsCount: number;
  lessons: Lesson[];
  createdAt: any; // Firestore Timestamp or ISO string
}

export interface Progress {
  courseId: string;
  courseTitle: string;
  completedLessons: string[];
  progressPercent: number;
  quizScores: { [lessonId: string]: number }; // percentage scores (0 - 100)
  completed: boolean;
  lastAccessedAt: any;
  completedAt?: any;
}

export interface UserProfile {
  displayName: string;
  role: UserRole;
  avatarUrl: string;
  createdAt: any;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}
