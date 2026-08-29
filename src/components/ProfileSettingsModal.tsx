"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { X, Lock, KeyRound, CheckCircle2, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const InstagramIcon = (props: any) => (
  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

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
  const [instaHandle, setInstaHandle] = useState("");
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingInsta, setSavingInsta] = useState(false);

  const username = currentUser?.user_metadata?.username || currentUser?.email?.split("@")[0] || "User";
  const userIdentifier = currentUser?.email || currentUser?.phone || "Authenticated Member";

  useEffect(() => {
    if (!currentUser || !isOpen) return;

    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("instagram_handle")
        .eq("id", currentUser.id)
        .single();

      if (data?.instagram_handle) {
        setInstaHandle(data.instagram_handle);
      }
    };

    fetchProfile();
  }, [currentUser, isOpen]);

  const handleSaveInstagram = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSavingInsta(true);

    try {
      const cleanHandle = instaHandle.replace("@", "").trim();
      const { error } = await supabase
        .from("profiles")
        .update({ instagram_handle: cleanHandle })
        .eq("id", currentUser.id);

      if (error) throw error;
      setMsg({ text: "Instagram profile handle linked!", type: "success" });
    } catch (err: any) {
      setMsg({ text: err.message || "Failed to update Instagram handle.", type: "error" });
    } finally {
      setSavingInsta(false);
    }
  };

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
          <div className="w-full max-w-sm bg-neutral-900 border border-white/10 rounded-3xl p-6 relative flex flex-col gap-5 shadow-2xl max-h-[90vh] overflow-y-auto">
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

            {/* Instagram Profile Linking Form */}
            <form onSubmit={handleSaveInstagram} className="flex flex-col gap-2 border-b border-white/10 pb-4">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <InstagramIcon className="w-4 h-4 text-pink-500" /> Link Instagram Profile
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={instaHandle}
                  onChange={(e) => setInstaHandle(e.target.value)}
                  placeholder="Instagram Username (e.g. john_doe)"
                  className="flex-1 bg-white/5 border border-white/10 text-white text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-pink-500"
                />
                <button
                  type="submit"
                  disabled={savingInsta}
                  className="px-3 py-2.5 rounded-xl bg-pink-500 text-white text-xs font-bold hover:bg-pink-600 transition"
                >
                  Save
                </button>
              </div>
            </form>

            {/* Change Password Form */}
            <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-purple-400" /> Change Password
              </div>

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
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold flex items-center justify-center gap-2 transition mt-2"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
