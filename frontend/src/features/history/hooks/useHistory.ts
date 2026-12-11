import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SessionSummary } from '../../../shared/types/domain';
import { historyApi } from '../services/historyApi';

export function useHistory(dependencyKey: string) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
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

  return { sessions, loading, error, reload };
}
