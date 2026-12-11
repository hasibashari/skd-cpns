import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { OptionKey } from '../../../shared/types/domain';
import { examApi } from '../services/examApi';
import type { ActiveSession } from '../types/exam.types';
import { useServerTimer } from './useServerTimer';

export function useExamSession(
  sessionId: string | undefined,
  onRedirectToResult: (id: string) => void
) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftOptionId, setDraftOptionId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastSavedNotice, setLastSavedNotice] = useState<string | null>(null);

  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const { session: loaded } = await examApi.getSession(sessionId);
      if (loaded.status === 'FINISHED') {
        onRedirectToResult(loaded.id);
        return;
      }
      setSession(loaded);
      const firstQ = loaded.questions[0];
      if (firstQ) {
        setDraftOptionId(loaded.answers[firstQ.id]?.selectedOptionId ?? null);
      }
    } catch (err) {
      setLoadError(err instanceof ApiClientError ? err.message : 'Gagal memuat sesi ujian.');
    } finally {
      setLoading(false);
    }
  }, [sessionId, onRedirectToResult]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const finishExam = useCallback(async () => {
    if (!sessionId || finishing) return;
    setFinishing(true);
    setFinishError(null);
    try {
      await examApi.finishSession(sessionId);
      onRedirectToResult(sessionId);
    } catch (err) {
      setFinishError(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menyelesaikan sesi. Periksa koneksi Anda dan coba lagi.'
      );
      setFinishing(false);
    }
  }, [sessionId, finishing, onRedirectToResult]);

  const remainingSeconds = useServerTimer(
    session?.remainingSeconds ?? null,
    Boolean(session && session.status === 'IN_PROGRESS'),
    () => {
      void finishExam();
    }
  );

  const currentQuestion = session?.questions[currentIndex] ?? null;

  const answeredCount = useMemo(() => {
    if (!session) return 0;
    return Object.values(session.answers).filter((a) => a.selectedOptionId !== null).length;
  }, [session]);

  const totalQuestions = session?.questions.length ?? 0;
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  const jumpToQuestion = useCallback(
    (nextIndex: number) => {
      if (!session) return;
      if (nextIndex < 0 || nextIndex >= session.questions.length) return;
      const targetQ = session.questions[nextIndex];
      setCurrentIndex(nextIndex);
      setDraftOptionId(session.answers[targetQ.id]?.selectedOptionId ?? null);
      setSaveError(null);
      setLastSavedNotice(null);
    },
    [session]
  );

  const selectOption = useCallback((optionId: number) => {
    setDraftOptionId(optionId);
    setSaveError(null);
  }, []);

  const saveAndContinue = useCallback(async () => {
    if (!session || !currentQuestion || saving) return;

    if (draftOptionId === null) {
      setSaveError('Pilih salah satu opsi A–E terlebih dahulu, atau klik "Lewatkan Soal Ini".');
      return;
    }

    setSaving(true);
    setSaveError(null);
    setLastSavedNotice(null);

    try {
      const { answer } = await examApi.saveAnswer(session.id, currentQuestion.id, draftOptionId);
      const updatedAnswers = {
        ...session.answers,
        [currentQuestion.id]: {
          selectedOptionId: answer.selectedOptionId,
          optionKey: answer.optionKey as OptionKey,
        },
      };
      setSession((prev) => (prev ? { ...prev, answers: updatedAnswers } : prev));

      if (currentIndex < session.questions.length - 1) {
        const nextQ = session.questions[currentIndex + 1];
        setCurrentIndex(currentIndex + 1);
        setDraftOptionId(updatedAnswers[nextQ.id]?.selectedOptionId ?? null);
      } else {
        setLastSavedNotice(
          `Jawaban soal nomor ${currentQuestion.number} (${answer.optionKey}) tersimpan.`
        );
      }
    } catch (err) {
      if (
        err instanceof ApiClientError &&
        (err.code === 'SESSION_EXPIRED' || err.code === 'SESSION_FINISHED')
      ) {
        onRedirectToResult(session.id);
        return;
      }
      setSaveError(
        err instanceof ApiClientError
          ? err.message
          : 'Jawaban belum tersimpan karena gangguan koneksi. Silakan coba lagi.'
      );
    } finally {
      setSaving(false);
    }
  }, [session, currentQuestion, saving, draftOptionId, currentIndex, onRedirectToResult]);

  const skipQuestion = useCallback(() => {
    if (!session || saving) return;
    const nextIdx = currentIndex < session.questions.length - 1 ? currentIndex + 1 : 0;
    jumpToQuestion(nextIdx);
  }, [session, saving, currentIndex, jumpToQuestion]);

  return {
    session,
    loading,
    loadError,
    reload: loadSession,
    currentIndex,
    currentQuestion,
    draftOptionId,
    selectOption,
    saving,
    saveError,
    lastSavedNotice,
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
