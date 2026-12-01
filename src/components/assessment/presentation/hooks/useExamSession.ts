"use client";

import { useState, useCallback, useRef } from "react";
import {
  saveExamAttempt,
  getTopScorersForAssessment,
} from "@/lib/firebase/student-analytics";

export function useExamSession({
  user,
  classLine,
  questionsCount,
}: {
  user: any;
  classLine: string;
  questionsCount: number;
}) {
  const [sessionScore, setSessionScore] = useState({
    correct: 0,
    wrong: 0,
    skipped: 0,
  });
  const answeredSlidesRef = useRef<Set<number>>(new Set());
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [isFinalScoreOpen, setIsFinalScoreOpen] = useState(false);

  const updateSessionScore = useCallback(
    (slideIdx: number, isCorrect: boolean) => {
      if (answeredSlidesRef.current.has(slideIdx)) return;
      answeredSlidesRef.current.add(slideIdx);
      setSessionScore((prev) => ({
        ...prev,
        correct: prev.correct + (isCorrect ? 1 : 0),
        wrong: prev.wrong + (isCorrect ? 0 : 1),
      }));
    },
    [],
  );

  const fetchLeaderboard = useCallback(async (assessmentId: string) => {
    setLeaderboardLoading(true);
    try {
      const data = await getTopScorersForAssessment(assessmentId, 10);
      setLeaderboardData(data);
    } catch (e) {
      console.error("Leaderboard fetch failed", e);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  const saveFinalScore = useCallback(async () => {
    if (!user || sessionScore.correct + sessionScore.wrong === 0) return;
    const assessmentId = `presentation_${classLine.substring(0, 40)}`;
    const scoreData = {
      correct: sessionScore.correct,
      wrong: sessionScore.wrong,
      skipped: questionsCount - sessionScore.correct - sessionScore.wrong,
      score: sessionScore.correct,
      total: questionsCount,
    };
    await saveExamAttempt(user.uid, assessmentId, scoreData).catch(
      console.error,
    );
  }, [user, sessionScore, classLine, questionsCount]);

  return {
    sessionScore,
    setSessionScore,
    answeredSlidesRef,
    isLeaderboardOpen,
    setIsLeaderboardOpen,
    leaderboardData,
    setLeaderboardData,
    leaderboardLoading,
    isFinalScoreOpen,
    setIsFinalScoreOpen,
    updateSessionScore,
    fetchLeaderboard,
    saveFinalScore,
  };
}
