"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, MessageCircle, Trophy, Camera, Youtube, Bell, Eye } from "lucide-react";
import { generateRandomName, AVATAR_COLORS } from "../data/streamData";

export const LiveSubscriberFeed = () => {
  const [subs, setSubs] = useState<{ id: number; name: string }[]>([]);
  const [totalSubs, setTotalSubs] = useState(1240592); // Starting number

  useEffect(() => {
    // Initial populate
    const initial = Array.from({ length: 3 }).map((_, i) => ({
      id: Date.now() - i * 1000,
      name: generateRandomName(),
    }));
    setSubs(initial);

    const interval = setInterval(() => {
      const randomName = generateRandomName();
      setSubs((prev) => {
        const newSub = { id: Date.now(), name: randomName };
        return [newSub, ...prev].slice(0, 5); // Keep last 5 for space since there's no big counter
      });
    }, 15000); // 15 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-[340px] shrink-0 flex flex-col bg-slate-900/90 backdrop-blur-md rounded-xl overflow-hidden shadow-xl border border-white/10 relative p-3 transition-colors">
      {/* YouTube Header */}
      <div className="flex flex-col items-center justify-center border-b border-white/10 pb-2.5 mb-2.5 shrink-0 transition-colors">
        <div className="flex items-center gap-1.5">
          <div className="relative flex items-center justify-center w-5 h-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-20"></span>
            <Youtube className="w-5 h-5 text-[#FF0000] relative z-10" />
          </div>
          <h3 className="text-slate-300 font-semibold text-[11px] uppercase tracking-widest transition-colors">
            Live Subscribers
          </h3>
        </div>
      </div>

      {/* Feed */}
      <div
        className="flex flex-col gap-1.5 overflow-hidden flex-1 relative"
        style={{
          maskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 70%, transparent 100%)",
        }}
      >
        <AnimatePresence>
          {subs.map((sub) => {
            const avatarColor =
              AVATAR_COLORS[sub.name.charCodeAt(0) % AVATAR_COLORS.length];
            return (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex items-center gap-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/5 transition-colors rounded-xl p-2 group cursor-default"
              >
                <div
                  className={`w-7 h-7 rounded-full ${avatarColor} flex items-center justify-center shrink-0`}
                >
                  <span className="text-white text-[12px] font-bold">
                    {sub.name.charAt(0)}
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0 justify-center">
                  <span className="text-white text-[12px] font-medium truncate leading-tight group-hover:text-cyan-300 transition-colors">
                    {sub.name}
                  </span>
                  <span className="text-slate-400 text-[10px] font-normal mt-0.5 truncate transition-colors">
                    Just subscribed!
                  </span>
                </div>
                <div className="shrink-0 bg-[#FF0000] rounded-full p-1 shadow-[0_0_8px_rgba(255,0,0,0.5)]">
                  <Bell className="w-2.5 h-2.5 text-white" />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};


export const StreamEngagementWidget = () => {
  const [viewers, setViewers] = useState(2450);
  const [superChat, setSuperChat] = useState({
    name: "Rahul Ghosh",
    amount: "৳ 500",
    message: "Great stream! Keep it up.",
  });

  // Viewers logic
  useEffect(() => {
    const interval = setInterval(() => {
      setViewers((prev) =>
        Math.max(0, prev + Math.floor(Math.random() * 21) - 10),
      ); // fluctuate +/- 10
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Super chat logic
  useEffect(() => {
    const messages = [
      { amount: "৳ 500", message: "Great stream! Keep it up." },
      { amount: "৳ 200", message: "Love this content!" },
      { amount: "৳ 1000", message: "Best channel ever." },
      { amount: "৳ 100", message: "Hello from Dhaka!" },
      { amount: "৳ 300", message: "Very helpful, thanks!" },
    ];
    const interval = setInterval(() => {
      const randomMsg = messages[Math.floor(Math.random() * messages.length)];
      setSuperChat({
        name: generateRandomName(),
        ...randomMsg,
      });
    }, 45000); // 45 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-1.5 w-full mt-1 shrink-0">
      {/* 1. Viewers */}
      <div className="flex items-center justify-between bg-slate-900/90 backdrop-blur-md rounded-xl p-1.5 px-2.5 border border-white/10 shadow-md transition-colors">
        <div className="flex items-center gap-1.5 text-rose-400">
          <Eye className="w-4 h-4" />
          <span className="text-[12px] font-bold tabular-nums text-white">
            {viewers.toLocaleString()}
          </span>
        </div>
        <div className="text-[10px] text-slate-400 font-medium">
          Watching Now
        </div>
      </div>

      {/* 2. Super Chat / Donor Card (Rich Dark Emerald + Gold Glass) */}
      <div className="bg-emerald-950/90 backdrop-blur-md rounded-xl p-2 px-2.5 border border-emerald-400/40 text-emerald-100 flex flex-col gap-1 shadow-lg shadow-emerald-950/50">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-bold text-white truncate">
            {superChat.name}
          </span>
          <span className="text-[10px] font-black text-amber-300 bg-amber-400/20 border border-amber-400/40 px-1.5 py-0.5 rounded-md shrink-0 shadow-sm">
            {superChat.amount}
          </span>
        </div>
        <span className="text-[10px] text-emerald-100/90 italic truncate">
          "{superChat.message}"
        </span>
      </div>
    </div>
  );
};


export const LeftStreamWidgets = ({
  currentQuestion,
  isSpeaking,
}: {
  currentQuestion?: any;
  isSpeaking?: boolean;
}) => {
  // Fake Chat Logic
  const [chats, setChats] = useState<
    { id: number; name: string; msg: string }[]
  >(() => {
    const initialMessages = [
      "Sir eta bujhlam na",
      "Ans hobe C!",
      "Thank you sir!",
      "Option A is correct",
      "Next question please",
      "B!",
      "D hobe na?",
    ];
    return Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() - i * 3000,
      name: generateRandomName().split(" ")[0],
      msg: initialMessages[Math.floor(Math.random() * initialMessages.length)],
    }));
  });

  useEffect(() => {
    const messages = [
      "Sir eta bujhlam na",
      "Thank you sir!",
      "Next question please",
      "Eta onek shohoj!",
      "Ektu shomoy den sir",
      "Bujhte parlam na",
      "Excellent class",
    ];
    const interval = setInterval(() => {
      let newMsg = "";

      // Contextual chat: 40% chance to guess an option from the current question
      if (currentQuestion?.options?.length > 0 && Math.random() < 0.4) {
        const optIndex = Math.floor(
          Math.random() * currentQuestion.options.length,
        );
        const optText = currentQuestion.options[optIndex]
          .replace(/<[^>]*>?/gm, "")
          .trim(); // strip html
        const optLabels = ["A", "B", "C", "D"];
        const label = optLabels[optIndex] || String(optIndex + 1);

        const guessFormats = [
          optText,
          `Option ${label}`,
          `Ans hobe ${label}`,
          `I think ${optText}`,
          `${label} hobe ki?`,
          `Definitely ${label}`,
        ];
        newMsg = guessFormats[Math.floor(Math.random() * guessFormats.length)];
      } else {
        newMsg = messages[Math.floor(Math.random() * messages.length)];
      }

      setChats((prev) =>
        [
          {
            id: Date.now(),
            name: generateRandomName().split(" ")[0],
            msg: newMsg,
          },
          ...prev,
        ].slice(0, 15),
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [currentQuestion]);

  return (
    <div className="flex-1 flex flex-col gap-1.5 w-full h-full overflow-hidden shrink-0">
      {/* Reserved Empty Space for OBS Camera/Overlay (Matches Right Sidebar Timer Height) */}
      <div className="w-full h-[4.5rem] bg-slate-900/90 backdrop-blur-md border border-dashed border-white/15 rounded-xl flex flex-col items-center justify-center shrink-0">
        <span className="text-xl mb-0.5">🎥</span>
        <span className="text-[10px] font-semibold text-slate-400 tracking-wide">
          Camera Zone
        </span>
      </div>

      {/* 1. Leaderboard */}
      <div className="flex flex-col bg-slate-900/90 backdrop-blur-md rounded-xl p-2 px-2.5 border border-white/10 shadow-md shrink-0">
        <span className="text-[10px] font-bold text-slate-300 mb-1 border-b border-white/10 pb-1 uppercase tracking-wider flex items-center justify-between">
          Top Scorers <Trophy className="w-3 h-3 text-amber-400" />
        </span>
        <div className="flex flex-col gap-0.5">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-amber-400 truncate pr-1">
              🥇 Rahul
            </span>
            <span className="text-[10px] font-semibold text-slate-200 tabular-nums">
              98%
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-slate-300 truncate pr-1">
              🥈 Akash
            </span>
            <span className="text-[10px] font-semibold text-slate-200 tabular-nums">
              95%
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-orange-400 truncate pr-1">
              🥉 Puja
            </span>
            <span className="text-[10px] font-semibold text-slate-200 tabular-nums">
              92%
            </span>
          </div>
        </div>
      </div>

      {/* 2. Upcoming Schedule */}
      <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md rounded-xl p-2 border border-white/10 shrink-0 shadow-md">
        <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
        <div className="flex flex-col min-w-0">
          <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-wider">
            Up Next
          </span>
          <span className="text-[10px] font-semibold text-slate-100 leading-tight truncate">
            English - 4:00 PM
          </span>
        </div>
      </div>

      {/* 3. Live Chat (Fake) */}
      <div className="flex flex-col h-[240px] shrink-0 bg-slate-900/90 backdrop-blur-md rounded-xl p-2 border border-white/10 shadow-md overflow-hidden relative">
        <span className="text-[10px] font-bold text-rose-400 mb-1 border-b border-white/10 pb-1 flex items-center gap-1 uppercase tracking-wider shrink-0">
          <MessageCircle className="w-3 h-3" /> Live Chat
        </span>
        <div
          className="flex flex-col gap-0.5 flex-1 overflow-hidden relative justify-end pb-1"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 15%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 15%, black 100%)",
          }}
        >
          <AnimatePresence initial={false}>
            {[...chats].reverse().map((chat) => (
              <motion.div
                key={chat.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-[9.5px] leading-tight shrink-0"
              >
                <span className="font-bold text-cyan-400 mr-1">
                  {chat.name}:
                </span>
                <span className="text-slate-200 font-medium break-words">
                  {chat.msg}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export const ColorfulTaxonomy = ({
  text,
  isDark = false,
}: {
  text: string;
  isDark?: boolean;
}) => {
  if (!text) return null;
  const parts = text.split(/([•|])/);
  let colorIndex = 0;
  const lightColors = [
    "text-amber-300",
    "text-cyan-300",
    "text-lime-300",
    "text-fuchsia-300",
    "text-orange-300",
    "text-emerald-300",
  ];
  const darkColors = [
    "text-indigo-700",
    "text-pink-600",
    "text-teal-700",
    "text-rose-600",
    "text-blue-700",
    "text-purple-700",
  ];
  const colors = isDark ? darkColors : lightColors;

  return (
    <>
      {parts.map((part, i) => {
        if (part === "•" || part === "|" || part.includes("?")) {
          return (
            <span
              key={i}
              className={isDark ? "text-gray-400 mx-1" : "text-white/40 mx-1"}
            >
              {part.includes("?") ? "•" : part}
            </span>
          );
        }
        const trimmed = part.trim();
        if (!trimmed) return <span key={i}> </span>;

        const color = colors[colorIndex % colors.length];
        colorIndex++;

        return (
          <span key={i} className={`${color} drop-shadow-sm`}>
            {trimmed}
          </span>
        );
      })}
    </>
  );
};

