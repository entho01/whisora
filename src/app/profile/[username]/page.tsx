import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Props {
  params: {
    username: string;
  };
}

export default async function UserProfilePage({ params }: Props) {
  const { data: user, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", params.username)
    .single();

  if (error || !user) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-black p-4">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <Link
          href="/discover"
          className="inline-block mb-6 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-full text-sm font-bold transition"
        >
          ← Back
        </Link>

        {/* Profile Header */}
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-white/10 rounded-3xl p-8 text-center mb-8">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.username}
              className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-2 border-purple-500"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4">
              {user.username[0].toUpperCase()}
            </div>
          )}

          <h1 className="text-3xl font-bold text-white mb-1">
            {user.full_name || user.username}
          </h1>
          <p className="text-white/50 mb-4 text-lg">@{user.username}</p>

          {user.bio && (
            <p className="text-white/70 mb-6 max-w-md mx-auto">{user.bio}</p>
          )}

          <div className="flex gap-4 justify-center flex-wrap">
            <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-bold hover:opacity-90 transition">
              Add Friend
            </button>
            <button className="px-6 py-2 bg-white/10 text-white rounded-full font-bold hover:bg-white/20 transition">
              Message
            </button>
          </div>
        </div>

        {/* User Info Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">About</h2>
          <div className="space-y-3 text-white/70">
            <div className="flex items-center justify-between">
              <span>📧 Email:</span>
              <span className="text-white">{user.email}</span>
            </div>
            {user.phone_number && (
              <div className="flex items-center justify-between">
                <span>📱 Phone:</span>
                <span className="text-white">{user.phone_number}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>📅 Joined:</span>
              <span className="text-white">
                {new Date(user.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Generate static params for better performance
export async function generateStaticParams() {
  const { data: profiles } = await supabase
    .from("profiles")
    .select("username")
    .limit(100);

  return (profiles || []).map((profile) => ({
    username: profile.username,
  }));
}
