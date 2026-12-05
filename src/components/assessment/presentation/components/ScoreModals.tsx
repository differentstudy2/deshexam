"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, Trophy } from "lucide-react";
import { toBanglaNumber } from "../data/localeMaps";

export function ScoreModals({
  L,
  classLine,
  contentZoom,
  isFinalScoreOpen,
  isLeaderboardOpen,
  leaderboardData,
  leaderboardLoading,
  questions,
  sessionScore,
  setContentZoom,
  setIsFinalScoreOpen,
  setIsLeaderboardOpen,
  setPanOffset,
  uiLang,
  user,
  userDisplayName,
}: any) {
  return (
    <>
        {/* ── Leaderboard Modal ── */}
        <AnimatePresence>
          {isLeaderboardOpen && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            >
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setIsLeaderboardOpen(false)}
              />
              <div className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-black text-lg text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    {L.topScorers}
                  </h2>
                  <button
                    onClick={() => setIsLeaderboardOpen(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {leaderboardLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : leaderboardData.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm">
                    No scores yet. Be the first!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {leaderboardData.map((entry: any, idx: number) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${idx === 0 ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800" : "bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-700/50"}`}
                      >
                        <span
                          className={`font-black text-lg w-7 text-center ${idx === 0 ? "text-amber-500" : idx === 1 ? "text-gray-400" : idx === 2 ? "text-orange-400" : "text-gray-400"}`}
                        >
                          {idx === 0
                            ? "🥇"
                            : idx === 1
                              ? "🥈"
                              : idx === 2
                                ? "🥉"
                                : idx + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-bold text-sm text-gray-800 dark:text-gray-200">
                            {entry.userId === user?.uid
                              ? userDisplayName + " (You)"
                              : entry.displayName || "Student"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {entry.scoreData?.correct || 0}/
                            {entry.scoreData?.total || questions.length} correct
                          </p>
                        </div>
                        <span className="font-black text-indigo-600 dark:text-indigo-400">
                          {entry.scoreData?.score || 0}pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Final Score Modal ── */}
        <AnimatePresence>
          {isFinalScoreOpen && (
            <motion.div
              key="final-score"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            >
              <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={() => setIsFinalScoreOpen(false)}
              />
              <div className="relative bg-gradient-to-br from-white to-indigo-50 dark:from-gray-900 dark:to-indigo-950 rounded-3xl shadow-2xl p-8 w-full max-w-sm border border-indigo-100 dark:border-indigo-800/50 text-center">
                <div className="text-5xl mb-4">
                  {sessionScore.correct / questions.length >= 0.8
                    ? "🎉"
                    : sessionScore.correct / questions.length >= 0.5
                      ? "👍"
                      : "💪"}
                </div>
                <h2 className="font-black text-2xl text-gray-900 dark:text-gray-100 mb-1">
                  {L.finalScore}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                  {classLine}
                </p>
                <div className="flex justify-center gap-6 mb-6">
                  <div className="text-center">
                    <p className="text-3xl font-black text-green-500">
                      {uiLang === "bn"
                        ? toBanglaNumber(sessionScore.correct)
                        : sessionScore.correct}
                    </p>
                    <p className="text-xs font-semibold text-gray-500 mt-1">
                      {L.correct}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-black text-red-500">
                      {uiLang === "bn"
                        ? toBanglaNumber(sessionScore.wrong)
                        : sessionScore.wrong}
                    </p>
                    <p className="text-xs font-semibold text-gray-500 mt-1">
                      {L.wrong}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-black text-gray-400">
                      {uiLang === "bn"
                        ? toBanglaNumber(
                          questions.length -
                          sessionScore.correct -
                          sessionScore.wrong,
                        )
                        : questions.length -
                        sessionScore.correct -
                        sessionScore.wrong}
                    </p>
                    <p className="text-xs font-semibold text-gray-500 mt-1">
                      {L.unanswered}
                    </p>
                  </div>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex mb-4">
                  <div
                    className="bg-green-500 h-full transition-all"
                    style={{
                      width: `${(sessionScore.correct / questions.length) * 100}%`,
                    }}
                  />
                  <div
                    className="bg-red-500 h-full transition-all"
                    style={{
                      width: `${(sessionScore.wrong / questions.length) * 100}%`,
                    }}
                  />
                </div>
                <p className="font-black text-4xl text-indigo-600 dark:text-indigo-400 mb-6">
                  {Math.round((sessionScore.correct / questions.length) * 100)}%
                </p>
                <button
                  onClick={() => setIsFinalScoreOpen(false)}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
                >
                  Close
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Zoom/Pan Indicator ── */}
        {contentZoom !== 1 && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[55] flex items-center gap-2 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full">
            <ZoomIn className="w-3.5 h-3.5" />
            <span>{Math.round(contentZoom * 100)}%</span>
            <button
              onClick={() => {
                setContentZoom(1);
                setPanOffset({ x: 0, y: 0 });
              }}
              className="ml-1 underline opacity-70 hover:opacity-100"
            >
              {L.zoomReset}
            </button>
          </div>
        )}

    </>
  );
}
