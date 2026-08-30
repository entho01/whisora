"use client";

import UserSearch from "@/components/UserSearch";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

interface User {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function DiscoverPage() {
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuggestedUsers = async () => {
      try {
        // Fetch random users from Supabase
        const { data, error } = await supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url, bio")
          .limit(10);

        if (!error && data) {
          setSuggestedUsers(data);
        }
      } catch (error) {
        console.error("Failed to fetch suggested users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestedUsers();
  }, []);

  return (
    <div className="min-h-screen bg-black p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black italic gradient-text mb-2">
            Whisora
          </h1>
          <p className="text-white/50">Discover & Connect with Users</p>
        </div>

        {/* Search Box */}
        <UserSearch />

        {/* Suggested Users Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">
            Suggested For You
          </h2>

          {loading && (
            <div className="text-center text-white/50 py-8">
              Loading users...
            </div>
          )}

          {!loading && suggestedUsers.length === 0 && (
            <div className="text-center text-white/50 py-8">
              No users available yet. Be the first to sign up!
            </div>
          )}

          <div className="grid gap-4">
            {suggestedUsers.map((user) => (
              <div
                key={user.id}
                className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition"
              >
                <Link href={`/profile/${user.username}`}>
                  <div className="flex items-center justify-between cursor-pointer">
                    {/* User Info */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={user.username}
                          className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                          {user.username[0].toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white truncate">
                          {user.full_name || user.username}
                        </p>
                        <p className="text-xs text-white/50">
                          @{user.username}
                        </p>
                        {user.bio && (
                          <p className="text-xs text-white/40 truncate line-clamp-1">
                            {user.bio}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                      }}
                      className="ml-4 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full text-sm font-bold hover:opacity-90 transition flex-shrink-0"
                    >
                      Follow
                    </button>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center text-white/50 text-sm">
          <p>Found {suggestedUsers.length} users • Search for more</p>
        </div>
      </div>
    </div>
  );
}
