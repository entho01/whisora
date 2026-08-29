"use client";

import { X, MessageCircle, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Profile {
  id: string;
  username: string;
  full_name?: string;
  instagram_handle?: string;
}

const InstagramIcon = (props: any) => (
  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

export default function UserProfileModal({
  user,
  isOpen,
  onClose,
  onStartChat,
}: {
  user: Profile | null;
  isOpen: boolean;
  onClose: () => void;
  onStartChat: (user: Profile) => void;
}) {
  if (!user) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-neutral-900 border border-white/10 rounded-3xl p-6 relative flex flex-col items-center gap-4 text-center shadow-2xl">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center font-bold text-3xl text-white shadow-lg">
              {user.username[0]?.toUpperCase()}
            </div>

            <div>
              <h3 className="font-bold text-lg text-white">@{user.username}</h3>
              <p className="text-xs text-white/50">{user.full_name || "Whisora Member"}</p>
            </div>

            {user.instagram_handle ? (
              <a
                href={`https://instagram.com/${user.instagram_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-bold text-xs flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-md"
              >
                <InstagramIcon className="w-4 h-4 text-white" /> Visit @{user.instagram_handle} on Instagram <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <div className="text-xs text-white/40 italic bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                No Instagram linked yet
              </div>
            )}

            <button
              onClick={() => {
                onStartChat(user);
                onClose();
              }}
              className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10 transition"
            >
              <MessageCircle className="w-4 h-4 text-pink-400" /> Send 1-on-1 Message
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
