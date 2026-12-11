import { useEffect, useState } from 'react';
import { ApiClientError } from '../../../shared/services/httpClient';
import { reviewApi } from '../services/reviewApi';
import type { ReviewResponse } from '../types/review.types';

export function useReviewSession(sessionId: string | undefined) {
  const [data, setData] = useState<ReviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    setLoading(true);
    setError(null);
    reviewApi
      .getReview(sessionId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError ? err.message : 'Gagal memuat hasil dan pembahasan.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  return { data, loading, error };
}
