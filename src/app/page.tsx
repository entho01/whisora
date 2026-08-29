"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Camera, MessageCircle, Home as HomeIcon, Bot, Sparkles, PlusCircle, UserCheck, Settings, Users } from "lucide-react";
import AIChatBot from "@/components/AIChatBot";
import ChatWindow from "@/components/ChatWindow";
import AuthModal from "@/components/AuthModal";
import ProfileSettingsModal from "@/components/ProfileSettingsModal";

interface Profile {
  id: string;
  username: string;
  full_name?: string;
}

export default function Home() {
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [isRealTimeChatOpen, setIsRealTimeChatOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [realMembers, setRealMembers] = useState<Profile[]>([]);
  const [activeTab, setActiveTab] = useState<"home" | "camera">("home");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchRealUsers = async () => {
      const { data } = await supabase.from("profiles").select("*").limit(20);
      if (data) setRealMembers(data);
    };

    fetchRealUsers();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  };

  const username = currentUser?.user_metadata?.username || currentUser?.email?.split("@")[0] || "User";

  return (
    <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-black text-white selection:bg-purple-500/30">
      {/* Top Header */}
      <header className="flex justify-between items-center p-4 border-b border-white/10 z-10 bg-black/60 backdrop-blur-xl absolute top-0 w-full">
        <button onClick={() => setActiveTab("camera")} className="p-2 rounded-full hover:bg-white/10 transition">
          <Camera className="w-6 h-6 text-white" />
        </button>

        <div className="flex flex-col items-center">
          <h1 className="text-2xl font-black italic gradient-text tracking-tighter">Whisora</h1>
          <span className="text-[10px] text-white/50 tracking-widest uppercase italic">share moments</span>
        </div>

        <div className="flex items-center gap-2">
          {currentUser ? (
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full border border-pink-500/30 text-xs transition"
              title="Profile & Settings"
            >
              <UserCheck className="w-3.5 h-3.5 text-pink-400" />
              <span className="text-white/90 font-bold max-w-[70px] truncate">@{username}</span>
              <Settings className="w-3 h-3 text-white/40 ml-0.5" />
            </button>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold shadow-sm"
            >
              Sign In
            </button>
          )}

          <button
            onClick={() => setIsRealTimeChatOpen(true)}
            className="p-2 rounded-full hover:bg-white/10 transition relative"
          >
            <MessageCircle className="w-6 h-6 text-white" />
            <span className="absolute top-1 right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
            </span>
          </button>
        </div>
      </header>

      {/* Main Area */}
      {activeTab === "home" ? (
        <div className="flex-1 overflow-y-auto pt-24 pb-24 px-4 flex flex-col items-center gap-6">
          {/* Quick AI Prompt banner */}
          <div
            onClick={() => setIsAIChatOpen(true)}
            className="w-full p-4 rounded-3xl bg-gradient-to-r from-purple-900/40 via-pink-900/30 to-purple-900/40 border border-purple-500/30 flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-transform shadow-[0_0_20px_rgba(168,85,247,0.15)]"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-1">
                  Ask Whisora AI <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                </h3>
                <p className="text-xs text-white/60">Your 24/7 intelligent assistant</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-pink-400 bg-pink-500/10 px-3 py-1.5 rounded-full border border-pink-500/20">Chat</span>
          </div>

          {/* Real Registered Members Bar */}
          <div className="w-full flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs text-white/50 px-1">
              <span className="uppercase font-bold tracking-wider">Active Members</span>
              <span>{realMembers.length} joined</span>
            </div>

            <div className="w-full flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              <div
                onClick={() => (currentUser ? setIsRealTimeChatOpen(true) : setIsAuthOpen(true))}
                className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
              >
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-pink-500 flex items-center justify-center bg-white/5">
                  <PlusCircle className="w-6 h-6 text-pink-400" />
                </div>
                <span className="text-[11px] text-white/60">Add Story</span>
              </div>

              {realMembers.length === 0 ? (
                <div className="flex items-center text-xs text-white/40 italic px-2">
                  No other members registered yet. Be the first!
                </div>
              ) : (
                realMembers.map((member) => (
                  <div
                    key={member.id}
                    onClick={() => setIsRealTimeChatOpen(true)}
                    className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
                  >
                    <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-purple-500 to-pink-500">
                      <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center font-bold text-sm text-white">
                        {member.username[0]?.toUpperCase()}
                      </div>
                    </div>
                    <span className="text-[11px] text-white/70 max-w-[64px] truncate">
                      @{member.username}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Community Feed Container */}
          <div className="w-full flex flex-col gap-4">
            <div
              onClick={() => setIsRealTimeChatOpen(true)}
              className="w-full p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center justify-center text-center gap-3 cursor-pointer hover:bg-white/10 transition"
            >
              <div className="p-3 rounded-full bg-white/5 text-pink-400">
                <Users className="w-8 h-8 stroke-1" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Community Chat & Media Feed</h4>
                <p className="text-xs text-white/50 mt-0.5">
                  Tap to share photos, videos, audio, or GIFs directly with registered members!
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Camera View Simulator */
        <div className="flex-1 flex flex-col items-center justify-center bg-neutral-950 p-4 text-center">
          <div className="w-full max-w-xs aspect-[9/16] rounded-3xl bg-neutral-900 border-2 border-pink-500/40 flex flex-col items-center justify-between p-6 relative overflow-hidden">
            <div className="text-xs text-white/60">Snapchat Camera Mode</div>
            <div className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.3)]">
              <div className="w-16 h-16 rounded-full bg-white/20" />
            </div>
            <p className="text-xs text-white/40">Tap for Photo • Hold for Video</p>
          </div>
        </div>
      )}

      {/* Global Bottom Navigation */}
      <nav className="flex justify-around items-center p-3 border-t border-white/10 absolute bottom-0 w-full bg-black/80 backdrop-blur-xl z-20">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center p-2 transition-colors ${
            activeTab === "home" ? "text-pink-400" : "text-white/40"
          }`}
        >
          <HomeIcon className="w-6 h-6" />
        </button>

        <button
          onClick={() => setActiveTab("camera")}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-[0_0_25px_rgba(236,72,153,0.5)] transform hover:scale-105 active:scale-95 transition-all"
        >
          <Camera className="w-7 h-7" />
        </button>

        <button
          onClick={() => setIsAIChatOpen(true)}
          className="flex flex-col items-center p-2 text-white/40 hover:text-purple-400 transition-colors relative"
        >
          <Bot className="w-6 h-6 text-purple-400" />
          <span className="text-[9px] text-purple-400 font-bold mt-0.5">AI</span>
        </button>
      </nav>

      {/* Auth Modal (Sign Up / Sign In) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {/* Profile Settings & Change Password Modal */}
      <ProfileSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentUser={currentUser}
        onSignOut={handleSignOut}
      />

      {/* Real-time Chat Drawer */}
      <ChatWindow
        isOpen={isRealTimeChatOpen}
        onClose={() => setIsRealTimeChatOpen(false)}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Global AI ChatBot Drawer */}
      <AIChatBot isOpen={isAIChatOpen} onClose={() => setIsAIChatOpen(false)} />
    </div>
  );
}
