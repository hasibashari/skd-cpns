import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { PolicyConfig } from '../../../shared/types/domain';
import { packagesApi } from '../services/packagesApi';
import type { PackageItem, TopicSummary } from '../types/packages.types';

export function useCatalog() {
  const [policy, setPolicy] = useState<PolicyConfig | null>(null);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [topics, setTopics] = useState<TopicSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await packagesApi.getCatalog();
      setPolicy(data.policy);
      setPackages(data.packages);
      setTopics(data.topics);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Gagal memuat daftar paket ujian.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { policy, packages, topics, loading, error, reload };
}
