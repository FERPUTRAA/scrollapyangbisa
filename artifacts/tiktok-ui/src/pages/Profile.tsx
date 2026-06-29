import React, { useState, useEffect } from "react";
import { Settings, Link as LinkIcon, Heart, Grid3x3, Radio, Loader } from "lucide-react";
import { motion } from "framer-motion";
import NetworkSettingsModal from "../components/NetworkSettingsModal";

type ProfileTab = "videos" | "liked";

interface Room {
  id: string;
  anchorId?: string;
  username?: string;
  coverUrl?: string;
  viewerCount?: number;
  isLive?: boolean;
}

export default function Profile() {
  const [activeTab, setActiveTab] = useState<ProfileTab>("videos");
  const [showNetworkSettings, setShowNetworkSettings] = useState(false);
  const [username, setUsername] = useState<string>("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/session-status")
      .then(r => r.json())
      .then((d: { loggedIn: boolean; username: string | null }) => {
        setLoggedIn(d.loggedIn);
        setUsername(d.username ?? "");
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/live-rooms")
      .then(r => r.json())
      .then((d: { success: boolean; rooms?: Room[] }) => {
        setLoading(false);
        if (d.success && d.rooms?.length) setRooms(d.rooms);
      })
      .catch(() => setLoading(false));
  }, []);

  const avatarUrl = username
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=EE1D52&color=fff&size=80&bold=true`
    : `https://ui-avatars.com/api/?name=User&background=EE1D52&color=fff&size=80`;

  const displayRooms = rooms.slice(0, 12);

  return (
    <>
    <div className="h-full w-full bg-black overflow-y-auto no-scrollbar">
      <div className="flex items-center justify-between px-4 pt-12 pb-3">
        <div className="w-8" />
        <p className="text-white font-bold text-base">
          @{username || "—"}
        </p>
        <button data-testid="button-settings" onClick={() => setShowNetworkSettings(true)}>
          <Settings size={22} color="white" />
        </button>
      </div>

      <div className="flex flex-col items-center px-4 pb-4">
        <div className="relative mb-3">
          <div className="w-20 h-20 rounded-full overflow-hidden" style={{ background: "linear-gradient(135deg, #EE1D52, #69C9D0)" }}>
            <img
              src={avatarUrl}
              alt={username}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = avatarUrl; }}
            />
          </div>
          {loggedIn && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-black" />
          )}
        </div>

        <p className="text-white font-semibold text-base mb-1">
          {username ? `@${username}` : "—"}
        </p>

        <div className="flex gap-6 mb-4 mt-2">
          <div className="flex flex-col items-center">
            <span className="text-white font-bold text-lg leading-tight">
              {rooms.length > 0 ? rooms.length : "—"}
            </span>
            <span className="text-white/50 text-xs">Live Room</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-white font-bold text-lg leading-tight">
              {loggedIn ? "Online" : "Offline"}
            </span>
            <span className="text-white/50 text-xs">Status</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-white font-bold text-lg leading-tight">Hot51</span>
            <span className="text-white/50 text-xs">Platform</span>
          </div>
        </div>

        <div className="flex gap-2 w-full">
          <button
            data-testid="button-edit-profile"
            className="flex-1 py-2 rounded-md bg-[#1a1a1a] text-white text-sm font-semibold border border-white/10"
          >
            {loggedIn ? `Masuk sebagai @${username}` : "Belum login"}
          </button>
          <button
            data-testid="button-share-profile"
            className="w-10 h-9 rounded-md bg-[#1a1a1a] flex items-center justify-center border border-white/10"
          >
            <LinkIcon size={16} color="white" />
          </button>
        </div>

        <p className="text-white/50 text-xs text-center mt-3 leading-relaxed">
          {loggedIn ? "Terhubung ke Hot51 Indonesia" : "Tidak terhubung — periksa konfigurasi"}
        </p>
      </div>

      <div className="flex border-b border-white/10 sticky top-0 bg-black z-10">
        <button
          data-testid="tab-profile-videos"
          onClick={() => setActiveTab("videos")}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 -mb-[1px] transition-colors ${activeTab === "videos" ? "border-white text-white" : "border-transparent text-white/40"}`}
        >
          <Grid3x3 size={18} />
        </button>
        <button
          data-testid="tab-profile-liked"
          onClick={() => setActiveTab("liked")}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 -mb-[1px] transition-colors ${activeTab === "liked" ? "border-white text-white" : "border-transparent text-white/40"}`}
        >
          <Heart size={18} fill={activeTab === "liked" ? "white" : "none"} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader size={24} className="animate-spin text-white/30" />
        </div>
      ) : displayRooms.length > 0 ? (
        <div className="grid grid-cols-3 gap-[1px] pb-20">
          {displayRooms.map((room) => (
            <motion.div
              key={room.id}
              data-testid={`profile-video-${room.id}`}
              className="relative cursor-pointer overflow-hidden bg-[#111]"
              style={{ aspectRatio: "9/16" }}
              whileTap={{ opacity: 0.8 }}
            >
              {room.coverUrl ? (
                <img
                  src={room.coverUrl}
                  alt={room.username ?? ""}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Radio size={20} color="rgba(238,29,82,0.3)" />
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 p-1"
                style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }}>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                  <span className="text-white text-[9px] truncate">{room.username ?? room.anchorId ?? "Live"}</span>
                </div>
                {room.viewerCount != null && room.viewerCount > 0 && (
                  <span className="text-white/60 text-[8px]">
                    {room.viewerCount >= 1000 ? `${(room.viewerCount / 1000).toFixed(1)}K` : room.viewerCount}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 gap-3 px-8">
          <Radio size={32} color="rgba(255,255,255,0.2)" />
          <p className="text-white/40 text-sm text-center">
            {loggedIn ? "Tidak ada live room saat ini" : "Login ke Hot51 untuk melihat data"}
          </p>
        </div>
      )}
    </div>

    <NetworkSettingsModal
      open={showNetworkSettings}
      onClose={() => setShowNetworkSettings(false)}
    />
    </>
  );
}
