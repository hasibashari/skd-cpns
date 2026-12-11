import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { OptionKey } from '../../../shared/types/domain';
import { examApi } from '../services/examApi';
import type { ActiveSession } from '../types/exam.types';
import { useServerTimer } from './useServerTimer';

function readFlagStorage(sessionId: string): Record<number, boolean> {
  try {
    const raw = window.localStorage.getItem(`skd_flagged_${sessionId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as Record<number, boolean>;
    return {};
  } catch {
    return {};
  }
}

function writeFlagStorage(sessionId: string, flags: Record<number, boolean>) {
  try {
    window.localStorage.setItem(`skd_flagged_${sessionId}`, JSON.stringify(flags));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function clearFlagStorage(sessionId: string) {
  try {
    window.localStorage.removeItem(`skd_flagged_${sessionId}`);
  } catch {
    // Ignore storage errors
  }
}

export function useExamSession(
  sessionId: string | undefined,
  onRedirectToResult: (id: string) => void
) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  // Track local selections per question so switching questions NEVER silently discards a pending choice
  const [pendingByQuestion, setPendingByQuestion] = useState<Record<number, number>>({});
  const [savingQuestionId, setSavingQuestionId] = useState<number | null>(null);
  const [saveErrorByQuestion, setSaveErrorByQuestion] = useState<Record<number, string>>({});
  const [lastSavedNotice, setLastSavedNotice] = useState<string | null>(null);

  // Standard CAT BKN "Ragu-ragu" flag per question
  const [flaggedIds, setFlaggedIds] = useState<Record<number, boolean>>({});

  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);

  // Per-question monotonically increasing request sequence to guard against out-of-order responses
  const seqByQuestionRef = useRef<Record<number, number>>({});
  const inFlightPromiseRef = useRef<Record<number, Promise<boolean>>>({});

  const loadSession = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const { session: loaded } = await examApi.getSession(sessionId);
      if (loaded.status === 'FINISHED') {
        clearFlagStorage(loaded.id);
        onRedirectToResult(loaded.id);
        return;
      }
      setSession(loaded);
      setFlaggedIds(readFlagStorage(loaded.id));
    } catch (err) {
      setLoadError(err instanceof ApiClientError ? err.message : 'Gagal memuat sesi ujian.');
    } finally {
      setLoading(false);
    }
  }, [sessionId, onRedirectToResult]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const currentQuestion = session?.questions[currentIndex] ?? null;

  const persistAnswer = useCallback(
    async (questionId: number, optionId: number): Promise<boolean> => {
      if (!sessionId) return false;
      const nextSeq = (seqByQuestionRef.current[questionId] ?? 0) + 1;
      seqByQuestionRef.current[questionId] = nextSeq;

      setSavingQuestionId(questionId);
      setSaveErrorByQuestion((prev) => {
        if (!(questionId in prev)) return prev;
        const copy = { ...prev };
        delete copy[questionId];
        return copy;
      });

      const task = (async () => {
        try {
          const { answer } = await examApi.saveAnswer(sessionId, questionId, optionId);
          // Ignore stale response if a newer selection was made for this question
          if (seqByQuestionRef.current[questionId] !== nextSeq) {
            return true;
          }

          setSession((prev) =>
            prev
              ? {
                  ...prev,
                  answers: {
                    ...prev.answers,
                    [questionId]: {
                      selectedOptionId: answer.selectedOptionId,
                      optionKey: answer.optionKey as OptionKey,
                    },
                  },
                }
              : prev
          );

          setPendingByQuestion((prev) => {
            if (prev[questionId] !== optionId) return prev;
            const copy = { ...prev };
            delete copy[questionId];
            return copy;
          });

          return true;
        } catch (err) {
          if (seqByQuestionRef.current[questionId] !== nextSeq) {
            return false;
          }
          if (
            err instanceof ApiClientError &&
            (err.code === 'SESSION_EXPIRED' || err.code === 'SESSION_FINISHED')
          ) {
            clearFlagStorage(sessionId);
            onRedirectToResult(sessionId);
            return false;
          }
          setSaveErrorByQuestion((prev) => ({
            ...prev,
            [questionId]:
              err instanceof ApiClientError
                ? err.message
                : 'Jawaban belum tersimpan karena gangguan koneksi. Klik coba lagi.',
          }));
          return false;
        } finally {
          if (seqByQuestionRef.current[questionId] === nextSeq) {
            setSavingQuestionId((curr) => (curr === questionId ? null : curr));
          }
        }
      })();

      inFlightPromiseRef.current[questionId] = task;
      return task;
    },
    [sessionId, onRedirectToResult]
  );

  const finishExam = useCallback(async () => {
    if (!sessionId || finishing) return;
    setFinishing(true);
    setFinishError(null);
    try {
      // Flush any pending unsaved selections before finalizing on the server
      const pendingEntries = Object.entries(pendingByQuestion);
      for (const [qIdStr, optId] of pendingEntries) {
        const qId = Number(qIdStr);
        const existing = inFlightPromiseRef.current[qId];
        if (existing) {
          await existing;
        } else {
          await persistAnswer(qId, optId);
        }
      }

      await examApi.finishSession(sessionId);
      clearFlagStorage(sessionId);
      onRedirectToResult(sessionId);
    } catch (err) {
      setFinishError(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menyelesaikan sesi. Periksa koneksi Anda dan coba lagi.'
      );
      setFinishing(false);
    }
  }, [sessionId, finishing, pendingByQuestion, persistAnswer, onRedirectToResult]);

  const remainingSeconds = useServerTimer(
    session?.remainingSeconds ?? null,
    Boolean(session && session.status === 'IN_PROGRESS'),
    () => {
      void finishExam();
    }
  );

  const answeredCount = useMemo(() => {
    if (!session) return 0;
    return Object.values(session.answers).filter((a) => a.selectedOptionId !== null).length;
  }, [session]);

  const flaggedCount = useMemo(
    () => Object.values(flaggedIds).filter(Boolean).length,
    [flaggedIds]
  );

  const totalQuestions = session?.questions.length ?? 0;
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  const draftOptionId = useMemo(() => {
    if (!currentQuestion || !session) return null;
    if (currentQuestion.id in pendingByQuestion) {
      return pendingByQuestion[currentQuestion.id];
    }
    return session.answers[currentQuestion.id]?.selectedOptionId ?? null;
  }, [currentQuestion, session, pendingByQuestion]);

  const savedOptionId = useMemo(() => {
    if (!currentQuestion || !session) return null;
    return session.answers[currentQuestion.id]?.selectedOptionId ?? null;
  }, [currentQuestion, session]);

  const saveError = currentQuestion ? saveErrorByQuestion[currentQuestion.id] ?? null : null;
  const saving = currentQuestion ? savingQuestionId === currentQuestion.id : false;

  const jumpToQuestion = useCallback(
    (nextIndex: number) => {
      if (!session) return;
      if (nextIndex < 0 || nextIndex >= session.questions.length) return;
      setCurrentIndex(nextIndex);
      setLastSavedNotice(null);
    },
    [session]
  );

  // Auto-save immediately on option selection so choices are never silently lost on navigation
  const selectOption = useCallback(
    (optionId: number) => {
      if (!currentQuestion) return;
      const qId = currentQuestion.id;
      setPendingByQuestion((prev) => ({ ...prev, [qId]: optionId }));
      setLastSavedNotice(null);
      void persistAnswer(qId, optionId);
    },
    [currentQuestion, persistAnswer]
  );

  const retrySaveCurrent = useCallback(async () => {
    if (!currentQuestion || draftOptionId === null) return;
    await persistAnswer(currentQuestion.id, draftOptionId);
  }, [currentQuestion, draftOptionId, persistAnswer]);

  const toggleFlagCurrent = useCallback(() => {
    if (!session || !currentQuestion) return;
    setFlaggedIds((prev) => {
      const next = { ...prev };
      if (next[currentQuestion.id]) {
        delete next[currentQuestion.id];
      } else {
        next[currentQuestion.id] = true;
      }
      writeFlagStorage(session.id, next);
      return next;
    });
  }, [session, currentQuestion]);

  const saveAndContinue = useCallback(async () => {
    if (!session || !currentQuestion) return;

    if (draftOptionId === null) {
      if (currentIndex < session.questions.length - 1) {
        setSaveErrorByQuestion((prev) => {
          if (!(currentQuestion.id in prev)) return prev;
          const next = { ...prev };
          delete next[currentQuestion.id];
          return next;
        });
        setCurrentIndex(currentIndex + 1);
        setLastSavedNotice(null);
      }
      return;
    }

    // If not yet confirmed saved on server (or failed earlier), persist now
    if (savedOptionId !== draftOptionId || saveError) {
      const ok = await persistAnswer(currentQuestion.id, draftOptionId);
      if (!ok) return;
    }

    if (currentIndex < session.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setLastSavedNotice(null);
    } else {
      const chosenKey =
        currentQuestion.options.find((o) => o.id === draftOptionId)?.optionKey ?? '';
      setLastSavedNotice(
        `Jawaban soal nomor ${currentQuestion.number} (${chosenKey}) telah tersimpan di server.`
      );
    }
  }, [
    session,
    currentQuestion,
    draftOptionId,
    savedOptionId,
    saveError,
    persistAnswer,
    currentIndex,
  ]);

  const skipQuestion = useCallback(() => {
    if (!session) return;
    const nextIdx = currentIndex < session.questions.length - 1 ? currentIndex + 1 : 0;
    jumpToQuestion(nextIdx);
  }, [session, currentIndex, jumpToQuestion]);

  return {
    session,
    loading,
    loadError,
    reload: loadSession,
    currentIndex,
    currentQuestion,
    draftOptionId,
    savedOptionId,
    selectOption,
    retrySaveCurrent,
    saving,
    saveError,
    lastSavedNotice,
    flaggedIds,
    flaggedCount,
    isCurrentFlagged: currentQuestion ? Boolean(flaggedIds[currentQuestion.id]) : false,
    toggleFlagCurrent,
    remainingSeconds,
    answeredCount,
    unansweredCount,
    totalQuestions,
    jumpToQuestion,
    saveAndContinue,
    skipQuestion,
    finishing,
    finishError,
    setFinishError,
    finishExam,
  };
}
