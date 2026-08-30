"use client";

import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import Link from "next/link";

interface User {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
}

export default function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setLoading(true);
        setHasSearched(true);
        try {
          const res = await fetch(
            `/api/users/search?q=${encodeURIComponent(searchQuery)}`
          );
          const data = await res.json();
          setResults(data.results || []);
        } catch (error) {
          console.error("Search failed:", error);
          setResults([]);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setHasSearched(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="w-full">
      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 w-4 h-4 text-white/40" />
        <input
          type="text"
          placeholder="Search users by username..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white/5 border border-white/10 text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-3 text-white/40 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results */}
      {hasSearched && (
        <div className="space-y-2">
          {loading && (
            <div className="text-center text-white/50 py-4">
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="text-center text-white/50 py-4">
              No users found matching "{searchQuery}"
            </div>
          )}

          {results.map((user) => (
            <Link
              key={user.id}
              href={`/profile/${user.username}`}
              className="block p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                    {user.username[0].toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white truncate">
                    {user.full_name || user.username}
                  </p>
                  <p className="text-xs text-white/50">@{user.username}</p>
                  {user.bio && (
                    <p className="text-xs text-white/40 truncate line-clamp-1">
                      {user.bio}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
