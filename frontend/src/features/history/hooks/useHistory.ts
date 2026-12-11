import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SessionSummary } from '../../../shared/types/domain';
import { historyApi } from '../services/historyApi';

export function useHistory(dependencyKey: string) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    setActionError(null);
    try {
      const data = await historyApi.listSessions();
      setSessions(data.sessions);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Gagal memuat riwayat ujian.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload, dependencyKey]);

  const deleteSession = useCallback(async (sessionId: string): Promise<boolean> => {
    setDeleting(true);
    setActionError(null);
    try {
      await historyApi.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      return true;
    } catch (err) {
      setActionError(
        err instanceof ApiClientError ? err.message : 'Gagal menghapus riwayat ujian.'
      );
      return false;
    } finally {
      setDeleting(false);
    }
  }, []);

  const clearSessions = useCallback(async (): Promise<boolean> => {
    setDeleting(true);
    setActionError(null);
    try {
      await historyApi.clearSessions();
      setSessions([]);
      return true;
    } catch (err) {
      setActionError(
        err instanceof ApiClientError ? err.message : 'Gagal menghapus semua riwayat ujian.'
      );
      return false;
    } finally {
      setDeleting(false);
    }
  }, []);

  return {
    sessions,
    loading,
    error,
    actionError,
    deleting,
    reload,
    deleteSession,
    clearSessions,
  };
}
