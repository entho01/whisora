"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
  Send,
  Image as ImageIcon,
  FileUp,
  Smile,
  X,
  ArrowLeft,
  Paperclip,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id?: string;
  sender_name: string;
  content: string;
  media_url?: string;
  media_type?: "image" | "video" | "audio" | "file" | "gif";
  created_at?: string;
}

const PRESET_GIFS = [
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3h1NWN5aDZxbTlsNXU2YndpeXJ3aG8ydmF5eTJ4NDV2Nm45dTB6dCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHFRbmaZtBRhXG/giphy.gif",
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNmN2bXg2eWJyd28ybTZlMG1idXljZHA1OHlka2U5ODhndGtxcWFwcyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/26u4cqiYI30juCOGY/giphy.gif",
  "https://media.giphy.com/media/3o7TKsjN42gScssf6w/giphy.gif",
  "https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif",
];

export default function ChatWindow({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [senderName, setSenderName] = useState("WhisoraUser");
  const [uploading, setUploading] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(50);

      if (!error && data) {
        setMessages(data);
      }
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
  }, [isOpen]);

  const handleSendText = async (textToSend?: string, mediaUrl?: string, mediaType?: any) => {
    const text = textToSend ?? inputText;
    if (!text.trim() && !mediaUrl) return;

    if (!textToSend) setInputText("");

    const newMsg: Message = {
      sender_name: senderName,
      content: text,
      media_url: mediaUrl,
      media_type: mediaType,
    };

    setMessages((prev) => [...prev, newMsg]);

    const { error } = await supabase.from("messages").insert([newMsg]);
    if (error) {
      console.warn("Supabase insert notification:", error.message);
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="absolute inset-0 z-40 bg-black/95 backdrop-blur-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-white/10 bg-black/80">
            <div className="flex items-center gap-3">
              <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="font-bold text-white text-base flex items-center gap-2">
                  Whisora Chat <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30 font-mono">Live</span>
                </h2>
                <p className="text-xs text-white/50">Instant Real-time Sharing</p>
              </div>
            </div>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="text-xs bg-white/10 text-pink-400 px-3 py-1 rounded-full border border-pink-500/30 text-right focus:outline-none"
              placeholder="Username"
            />
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-white/40 gap-2">
                <Smile className="w-10 h-10 stroke-1" />
                <p>No messages yet. Share a moment!</p>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={m.id || idx}
                  className={`flex flex-col ${
                    m.sender_name === senderName ? "items-end" : "items-start"
                  }`}
                >
                  <span className="text-[10px] text-white/40 px-1 mb-0.5">{m.sender_name}</span>
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      m.sender_name === senderName
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-none"
                        : "bg-white/10 text-white/90 rounded-bl-none border border-white/10"
                    }`}
                  >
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
                    {m.content && <p>{m.content}</p>}
                  </div>
                </div>
              ))
            )}
          </div>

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
              placeholder="Send message or file..."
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
