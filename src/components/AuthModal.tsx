"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, Lock, Mail, User as UserIcon, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}) {
  const [authMethod, setAuthMethod] = useState<"phone" | "email">("phone");
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      if (isSignUp) {
        if (!username.trim()) {
          setErrorMsg("Username is required.");
          setLoading(false);
          return;
        }

        let userIdentifier = email;
        if (authMethod === "phone") {
          const cleanPhone = phone.replace(/\D/g, "");
          if (!cleanPhone || cleanPhone.length < 6) {
            setErrorMsg("Please enter a valid mobile number.");
            setLoading(false);
            return;
          }
          userIdentifier = `${cleanPhone}@whisora.app`;
        }

        const { data, error } = await supabase.auth.signUp({
          email: userIdentifier,
          password,
          options: {
            data: { username: username.trim(), phone_number: phone },
          },
        });

        if (error) {
          if (error.message.includes("already registered") || error.message.includes("rate limit")) {
            const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
              email: userIdentifier,
              password,
            });

            if (!signInErr && signInData.user) {
              onSuccess(signInData.user);
              onClose();
              return;
            }
          }
          throw error;
        }

        if (data.user) {
          if (data.session) {
            onSuccess(data.user);
            onClose();
          } else {
            const { data: signInData } = await supabase.auth.signInWithPassword({
              email: userIdentifier,
              password,
            });
            if (signInData?.user) {
              onSuccess(signInData.user);
              onClose();
            } else {
              setErrorMsg("Account created! Please click Sign In below to enter.");
              setIsSignUp(false);
            }
          }
        }
      } else {
        let userIdentifier = email;
        if (authMethod === "phone") {
          const cleanPhone = phone.replace(/\D/g, "");
          userIdentifier = `${cleanPhone}@whisora.app`;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email: userIdentifier,
          password,
        });

        if (error) throw error;
        if (data.user) {
          onSuccess(data.user);
          onClose();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication failed.");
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

            <div className="text-center">
              <h2 className="text-2xl font-black italic gradient-text">Whisora</h2>
              <p className="text-xs text-white/50 mt-1">
                {isSignUp ? "Create account via Mobile No. or Email" : "Sign in to your account"}
              </p>
            </div>

            {/* Auth Method Selector */}
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setAuthMethod("phone")}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  authMethod === "phone"
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    : "text-white/40 hover:text-white"
                }`}
              >
                <Phone className="w-3.5 h-3.5" /> Mobile No.
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod("email")}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  authMethod === "email"
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    : "text-white/40 hover:text-white"
                }`}
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-500/20 border border-red-500/30 text-red-400 text-xs rounded-xl text-center">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAuth} className="flex flex-col gap-3">
              {isSignUp && (
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Choose Username"
                    className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
              )}

              {authMethod === "phone" ? (
                <div className="relative">
                  <Phone className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile Number (e.g. 8887512294)"
                    className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
              ) : (
                <div className="relative">
                  <Mail className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
              )}

              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-sm shadow-[0_0_20px_rgba(168,85,247,0.4)] active:scale-95 transition-all mt-2"
              >
                {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
              </button>
            </form>

            <div className="text-center text-xs text-white/50">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-pink-400 font-bold underline ml-1"
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
