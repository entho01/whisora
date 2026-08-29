"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
  Send,
  FileUp,
  Smile,
  X,
  ArrowLeft,
  Paperclip,
  Users,
  User,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id?: string;
  sender_name: string;
  sender_id?: string;
  receiver_id?: string;
  content: string;
  media_url?: string;
  media_type?: "image" | "video" | "audio" | "file" | "gif";
  created_at?: string;
}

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

const PRESET_GIFS = [
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3h1NWN5aDZxbTlsNXU2YndpeXJ3aG8ydmF5eTJ4NDV2Nm45dTB6dCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHFRbmaZtBRhXG/giphy.gif",
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNmN2bXg2eWJyd28ybTZlMG1idXljZHA1OHlka2U5ODhndGtxcWFwcyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/26u4cqiYI30juCOGY/giphy.gif",
  "https://media.giphy.com/media/3o7TKsjN42gScssf6w/giphy.gif",
  "https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif",
];

const getYouTubeEmbedUrl = (text: string) => {
  if (!text) return null;
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = text.match(regExp);
  return match && match[1] ? `https://www.youtube.com/embed/${match[1]}` : null;
};

export default function ChatWindow({
  isOpen,
  onClose,
  currentUser,
  onOpenAuth,
  onViewProfile,
}: {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onOpenAuth: () => void;
  onViewProfile?: (user: Profile) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [usersList, setUsersList] = useState<Profile[]>([]);
  const [chatMode, setChatMode] = useState<"group" | "direct">("group");
  const [selectedRecipient, setSelectedRecipient] = useState<Profile | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const senderName = currentUser?.user_metadata?.username || currentUser?.email?.split("@")[0] || "WhisoraGuest";

  useEffect(() => {
    if (!isOpen) return;

    const fetchUsers = async () => {
      const { data } = await supabase.from("profiles").select("*").limit(30);
      if (data) setUsersList(data);
    };

    fetchUsers();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(50);

      if (data) setMessages(data);
    };

    fetchMessages();

    const channel = supabase
      .channel("public:messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, selectedRecipient, chatMode]);

  const handleSendText = async (textToSend?: string, mediaUrl?: string, mediaType?: any) => {
    const text = textToSend ?? inputText;
    if (!text.trim() && !mediaUrl) return;

    if (!textToSend) setInputText("");

    const newMsg: Message = {
      sender_name: senderName,
      sender_id: currentUser?.id,
      receiver_id: chatMode === "direct" ? selectedRecipient?.id : undefined,
      content: text,
      media_url: mediaUrl,
      media_type: mediaType,
    };

    setMessages((prev) => [...prev, newMsg]);

    const { error } = await supabase.from("messages").insert([newMsg]);
    if (error) {
      console.warn("Supabase insert error:", error.message);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    let mediaType: "image" | "video" | "audio" | "file" = "file";
    if (file.type.startsWith("image/")) mediaType = "image";
    else if (file.type.startsWith("video/")) mediaType = "video";
    else if (file.type.startsWith("audio/")) mediaType = "audio";

    try {
      const fileName = `${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage
        .from("whisora-media")
        .upload(fileName, file);

      if (!error && data) {
        const { data: publicUrlData } = supabase.storage
          .from("whisora-media")
          .getPublicUrl(fileName);

        await handleSendText(`Shared ${file.name}`, publicUrlData.publicUrl, mediaType);
      } else {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64Url = event.target?.result as string;
          await handleSendText(`Shared ${file.name}`, base64Url, mediaType);
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const filteredMessages = messages.filter((m) => {
    if (chatMode === "group") {
      return !m.receiver_id;
    } else {
      if (!selectedRecipient) return false;
      return (
        (m.sender_id === currentUser?.id && m.receiver_id === selectedRecipient.id) ||
        (m.sender_id === selectedRecipient.id && m.receiver_id === currentUser?.id)
      );
    }
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="absolute inset-0 z-40 bg-black/95 backdrop-blur-2xl flex flex-col"
        >
          {/* Top Header */}
          <div className="flex justify-between items-center p-4 border-b border-white/10 bg-black/80">
            <div className="flex items-center gap-3">
              <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="font-bold text-white text-base flex items-center gap-2">
                  {chatMode === "group"
                    ? "Whisora Group Chat"
                    : selectedRecipient
                    ? `@${selectedRecipient.username}`
                    : "1-on-1 Direct Messaging"}
                </h2>
                <p className="text-xs text-white/50">
                  {chatMode === "group" ? "All Active Members" : "Private Conversation"}
                </p>
              </div>
            </div>

            {selectedRecipient?.instagram_handle && (
              <a
                href={`https://instagram.com/${selectedRecipient.instagram_handle}`}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-full bg-pink-500/20 text-pink-400 hover:bg-pink-500/30 transition flex items-center gap-1 text-xs font-bold px-3 border border-pink-500/30"
              >
                <InstagramIcon className="w-4 h-4" /> Instagram
              </a>
            )}
          </div>

          {/* Mode Selector Tabs */}
          <div className="flex bg-white/5 p-1 mx-4 mt-3 rounded-xl border border-white/10">
            <button
              onClick={() => {
                setChatMode("group");
                setSelectedRecipient(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                chatMode === "group"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  : "text-white/40 hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" /> Group Chat
            </button>

            <button
              onClick={() => setChatMode("direct")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                chatMode === "direct"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  : "text-white/40 hover:text-white"
              }`}
            >
              <User className="w-4 h-4" /> 1-on-1 Chat
            </button>
          </div>

          {!currentUser && (
            <div className="p-3 bg-purple-900/30 border-b border-purple-500/20 text-xs text-center flex items-center justify-between px-4 mt-2">
              <span className="text-white/80">Sign in to participate in chats</span>
              <button
                onClick={onOpenAuth}
                className="px-3 py-1 rounded-full bg-pink-500 text-white font-bold hover:bg-pink-600 transition"
              >
                Sign In
              </button>
            </div>
          )}

          {/* Direct Messaging User Search */}
          {chatMode === "direct" && !selectedRecipient && (
            <div className="p-4 flex flex-col gap-3 flex-1 overflow-y-auto">
              <div className="relative">
                <Search className="w-4 h-4 text-white/40 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search member..."
                  className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-2.5 rounded-full focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="text-xs text-white/40 uppercase font-bold tracking-wider mt-2">
                Members ({usersList.length})
              </div>

              <div className="flex flex-col gap-2">
                {usersList
                  .filter((u) => u.username.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((user) => (
                    <div
                      key={user.id}
                      className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between hover:bg-white/10 transition"
                    >
                      <div
                        onClick={() => onViewProfile && onViewProfile(user)}
                        className="flex items-center gap-3 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center font-bold text-sm text-white">
                          {user.username[0]?.toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                            @{user.username}
                            {user.instagram_handle && (
                              <InstagramIcon className="w-3.5 h-3.5 text-pink-400" />
                            )}
                          </h4>
                          <span className="text-xs text-white/40">{user.full_name || "Whisora Member"}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedRecipient(user)}
                        className="text-xs text-pink-400 font-semibold bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20"
                      >
                        Message
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Messages Feed */}
          {(chatMode === "group" || selectedRecipient) && (
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {filteredMessages.map((m, idx) => {
                const ytEmbedUrl = getYouTubeEmbedUrl(m.content);
                return (
                  <div
                    key={m.id || idx}
                    className={`flex flex-col ${
                      m.sender_name === senderName ? "items-end" : "items-start"
                    }`}
                  >
                    <span className="text-[10px] text-white/40 px-1 mb-0.5">{m.sender_name}</span>
                    <div
                      className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                        m.sender_name === senderName
                          ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-none"
                          : "bg-white/10 text-white/90 rounded-bl-none border border-white/10"
                      }`}
                    >
                      {/* Media (Images/Videos/Audio/Files) */}
                      {m.media_url && (
                        <div className="mb-2 rounded-xl overflow-hidden max-w-full">
                          {m.media_type === "image" || m.media_type === "gif" ? (
                            <img src={m.media_url} alt="Shared media" className="w-full object-cover rounded-xl max-h-60" />
                          ) : m.media_type === "video" ? (
                            <video src={m.media_url} controls className="w-full rounded-xl max-h-60" />
                          ) : m.media_type === "audio" ? (
                            <audio src={m.media_url} controls className="w-full" />
                          ) : (
                            <a href={m.media_url} target="_blank" rel="noreferrer" className="underline text-xs flex items-center gap-1">
                              <FileUp className="w-4 h-4" /> Download File
                            </a>
                          )}
                        </div>
                      )}

                      {/* Text Content */}
                      {m.content && <p>{m.content}</p>}

                      {/* Embedded YouTube Player */}
                      {ytEmbedUrl && (
                        <div className="mt-2 rounded-xl overflow-hidden aspect-video w-full bg-black border border-white/10">
                          <iframe
                            src={ytEmbedUrl}
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* GIF Picker Modal */}
          {showGifPicker && (
            <div className="p-3 border-t border-white/10 bg-black/90 flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs text-white/60">
                <span>Select a GIF</span>
                <button onClick={() => setShowGifPicker(false)}><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {PRESET_GIFS.map((gifUrl, i) => (
                  <img
                    key={i}
                    src={gifUrl}
                    alt="GIF"
                    onClick={() => {
                      handleSendText("Sent a GIF", gifUrl, "gif");
                      setShowGifPicker(false);
                    }}
                    className="w-full h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Input & Media Bar */}
          {(chatMode === "group" || selectedRecipient) && (
            <div className="p-3 border-t border-white/10 bg-black/80 flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,video/*,audio/*,*/*"
              />
              
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                title="Upload Media (Photo/Video/Audio/File)"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <button
                onClick={() => setShowGifPicker(!showGifPicker)}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition text-xs font-bold"
                title="GIFs"
              >
                GIF
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendText()}
                placeholder={
                  chatMode === "group"
                    ? "Message or paste YouTube link..."
                    : `Message @${selectedRecipient?.username}...`
                }
                className="flex-1 bg-white/10 text-white text-sm px-4 py-2.5 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 border border-white/10 placeholder-white/40"
              />

              <button
                onClick={() => handleSendText()}
                disabled={uploading || (!inputText.trim())}
                className="p-2.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white disabled:opacity-40 hover:scale-105 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
