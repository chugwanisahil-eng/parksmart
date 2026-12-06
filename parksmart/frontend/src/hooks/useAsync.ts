import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '../services/api';

interface UseAsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useAsync<T>(
  fetcher: () => Promise<T>,
  deps: readonly unknown[] = []
) {
  const [state, setState] = useState<UseAsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  const execute = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetcher();
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (err) {
      const message =
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'An unexpected error occurred.';
      setState((prev) => ({ ...prev, loading: false, error: message }));
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void execute();
  }, [execute]);

  const setData = useCallback((updater: T | ((prev: T | null) => T | null)) => {
    setState((prev) => ({
      ...prev,
      data:
        typeof updater === 'function'
          ? (updater as (prev: T | null) => T | null)(prev.data)
          : updater,
    }));
  }, []);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    refetch: execute,
    setData,
  };
}
