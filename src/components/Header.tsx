import React from "react";
import { BookOpen, User, LogOut, RefreshCw, Award } from "lucide-react";
import { UserProfile } from "../types";

interface HeaderProps {
  user: any; // Firebase user
  profile: UserProfile | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onToggleRole: () => void;
  xpPoints: number;
}

export default function Header({
  user,
  profile,
  onSignIn,
  onSignOut,
  onToggleRole,
  xpPoints,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo / Brand */}
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <BookOpen className="h-5.5 w-5.5" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
              Vertex <span className="text-indigo-600 font-medium">LMS</span>
            </h1>
            <p className="hidden text-[10px] font-mono tracking-widest uppercase text-gray-400 sm:block">
              Continuous Learning Forge
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-3">
              
              {/* Score / XP Badge */}
              <div className="hidden items-center space-x-1.5 rounded-full bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-700 sm:flex border border-amber-100 shadow-2xs">
                <Award className="h-4 w-4 text-amber-500 fill-amber-500" />
                <span>{xpPoints} XP</span>
              </div>

              {/* Role Indicator Widget */}
              <div className="flex flex-col items-end text-right">
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-semibold text-gray-900">
                    {profile?.displayName || user.displayName || "LMS Student"}
                  </span>
                  <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                    profile?.role === "Instructor"
                      ? "bg-purple-50 text-purple-700 ring-purple-600/10"
                      : "bg-indigo-50 text-indigo-700 ring-indigo-600/10"
                  }`}>
                    {profile?.role || "Student"}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">
                  {user.email}
                </p>
              </div>

              {/* Toggle Role (Super convenient simulation control for peer review) */}
              <button
                id="header-role-toggle-btn"
                onClick={onToggleRole}
                title="Swap Student / Instructor Roles"
                className="flex h-8 items-center space-x-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-600 shadow-2xs hover:bg-gray-50 transition duration-150 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3 text-indigo-500 animate-pulse" />
                <span className="hidden md:inline">Swap Role</span>
              </button>

              {/* User Avatar */}
              <img
                src={profile?.avatarUrl || user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`}
                alt="user avatar"
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover border border-gray-100 shadow-2xs ring-2 ring-indigo-50"
              />

              {/* Log out icon */}
              <button
                id="header-sign-out-btn"
                onClick={onSignOut}
                title="Sign Out"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition shadow-2xs cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>

            </div>
          ) : (
            <button
              id="header-sign-in-btn"
              onClick={onSignIn}
              className="inline-flex items-center justify-center rounded-xl bg-gray-950 px-4.5 py-2 text-sm font-semibold text-white shadow-md hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] transition duration-200 cursor-pointer"
            >
              <User className="mr-2 h-4 w-4" />
              Get Started with Google
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
