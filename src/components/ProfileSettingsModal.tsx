"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, Lock, KeyRound, CheckCircle2, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProfileSettingsModal({
  isOpen,
  onClose,
  currentUser,
  onSignOut,
}: {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onSignOut: () => void;
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(false);

  const username = currentUser?.user_metadata?.username || currentUser?.email?.split("@")[0] || "User";
  const userIdentifier = currentUser?.email || currentUser?.phone || "Authenticated Member";

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (newPassword.length < 6) {
      setMsg({ text: "Password must be at least 6 characters.", type: "error" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMsg({ text: "Passwords do not match.", type: "error" });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setMsg({ text: "Password updated successfully!", type: "success" });
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setMsg({ text: err.message || "Failed to update password.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-neutral-900 border border-white/10 rounded-3xl p-6 relative flex flex-col gap-5 shadow-2xl">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {/* User Profile Card */}
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center font-bold text-lg text-white">
                {username[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-base text-white">@{username}</h3>
                <p className="text-xs text-white/50">{userIdentifier}</p>
              </div>
            </div>

            <div className="text-sm font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-pink-400" /> Profile Settings & Password
            </div>

            {msg && (
              <div
                className={`p-3 text-xs rounded-xl flex items-center gap-2 ${
                  msg.type === "success"
                    ? "bg-green-500/20 border border-green-500/30 text-green-400"
                    : "bg-red-500/20 border border-red-500/30 text-red-400"
                }`}
              >
                {msg.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{msg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-sm shadow-[0_0_15px_rgba(168,85,247,0.4)] active:scale-95 transition-all mt-1"
              >
                {loading ? "Updating..." : "Save New Password"}
              </button>
            </form>

            <button
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" /> Sign Out of Whisora
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
