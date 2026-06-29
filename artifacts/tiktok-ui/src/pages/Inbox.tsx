import React, { useState, useEffect } from "react";
import { Bell, UserPlus, Heart, MessageCircle, Radio } from "lucide-react";

type Tab = "activity" | "followers";

export default function Inbox() {
  const [activeTab, setActiveTab] = useState<Tab>("activity");
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    fetch("/api/session-status")
      .then(r => r.json())
      .then((d: { loggedIn: boolean; username: string | null }) => {
        setUsername(d.username ?? "");
      })
      .catch(() => {});
  }, []);

  return (
    <div className="h-full w-full bg-black flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-12 pb-3">
        <h1 className="text-white text-xl font-bold">Inbox</h1>
        <Bell size={22} color="white" />
      </div>

      <div className="flex border-b border-white/10 px-4">
        {(["activity", "followers"] as Tab[]).map((tab) => (
          <button
            key={tab}
            data-testid={`tab-inbox-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-sm font-semibold capitalize transition-colors border-b-2 -mb-[1px] ${
              activeTab === tab ? "text-white border-white" : "text-white/40 border-transparent"
            }`}
          >
            {tab === "activity" ? "Aktivitas" : "Pengikut Baru"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col items-center justify-center gap-4 px-8">
        {activeTab === "activity" ? (
          <EmptyState
            icon={<Heart size={32} color="rgba(238,29,82,0.4)" />}
            title="Belum ada aktivitas"
            desc={username
              ? `Notifikasi untuk @${username} akan muncul di sini saat ada interaksi dari pengguna lain.`
              : "Notifikasi akan muncul di sini saat ada interaksi baru."
            }
          />
        ) : (
          <EmptyState
            icon={<UserPlus size={32} color="rgba(105,201,208,0.4)" />}
            title="Belum ada pengikut baru"
            desc="Pengikut baru akan muncul di sini."
          />
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center">
        {icon}
      </div>
      <p className="text-white/60 text-sm font-semibold">{title}</p>
      <p className="text-white/30 text-xs leading-relaxed max-w-[240px]">{desc}</p>
    </div>
  );
}
