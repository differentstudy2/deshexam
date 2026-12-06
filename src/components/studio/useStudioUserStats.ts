"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getSubmissionsByUserId } from "@/lib/firebase/firestore";

/**
 * Real per-user studio stats. Everything here comes from the signed-in
 * user's own test submissions and profile (streak) — never sample data.
 * Logged-out visitors get zeros/nulls and the UI shows a login state.
 */
export interface StudioUserStats {
  user: any | null;
  authLoading: boolean;
  statsLoading: boolean;
  submissions: any[];
  completedCount: number;
  /** Overall correct-answer rate across scored submissions, or null. */
  accuracy: number | null;
  /** Best single-test percentage, or null. */
  bestScore: number | null;
  streak: number;
  recent: any[];
}

export function submissionPercent(s: any): number | null {
  const tq = Number(s?.totalQuestions) || 0;
  if (tq <= 0) return null;
  return Math.round(((Number(s?.score) || 0) / tq) * 100);
}

export function useStudioUserStats(): StudioUserStats {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [statsLoading, setStatsLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setSubmissions([]);
      setStatsLoading(false);
      return;
    }
    setStatsLoading(true);
    const unsubscribe = getSubmissionsByUserId(
      user.uid,
      (subs: any[]) => {
        setSubmissions(subs || []);
        setStatsLoading(false);
      },
      () => setStatsLoading(false),
    );
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [user]);

  return useMemo(() => {
    let totalScore = 0;
    let totalQuestions = 0;
    let best: number | null = null;
    for (const s of submissions) {
      const tq = Number(s?.totalQuestions) || 0;
      const sc = Number(s?.score) || 0;
      if (tq > 0) {
        totalScore += sc;
        totalQuestions += tq;
        const pct = Math.round((sc / tq) * 100);
        if (best === null || pct > best) best = pct;
      }
    }
    return {
      user,
      authLoading,
      statsLoading,
      submissions,
      completedCount: submissions.length,
      accuracy:
        totalQuestions > 0
          ? Math.round((totalScore / totalQuestions) * 100)
          : null,
      bestScore: best,
      streak: Number(userProfile?.currentStreak) || 0,
      recent: submissions.slice(0, 3),
    };
  }, [user, userProfile, authLoading, statsLoading, submissions]);
}
