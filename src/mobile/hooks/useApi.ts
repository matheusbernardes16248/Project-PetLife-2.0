import { UserContext } from "@/contexts/userContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { useFocusEffect } from "expo-router";
import { useState, useContext, useCallback } from "react";

interface UseFetchReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  fetchMore: () => void;
}

const useApi = <T>(
  endpoint: string,
  pageLimit: number,
  filters: string | null,
  mergeFunc: (prevData: T | null, newData: T) => T | null | null,
  options?: RequestInit,
): UseFetchReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState<number | null>(1);

  const { user } = useContext(UserContext);

  const id = String(user?.id);

  const base = getJsonServerBaseUrl();
  const url = `${base}/${endpoint}?usuario_id=${encodeURIComponent(id)}&_page=${page}&_per_page=${pageLimit}${filters}`;

  const fetchMore = async () => {
    if (loading || page === null || !mergeFunc) return;
    const controller = new AbortController();
    const { signal } = controller;
    try {
      const response = await fetch(url, { ...options, signal });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      const mergedData = mergeFunc(data, result);
      setData(mergedData);
      setPage(result.next);
      setError(null);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError(err as Error);
      }
    }
  };

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;

      const fetchData = async () => {
        setLoading(true);
        try {
          const response = await fetch(url, { ...options, signal });

          if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
          }

          const result = await response.json();
          setData(result);
          setPage(result.next);
          setError(null);
        } catch (err) {
          if ((err as Error).name !== "AbortError") {
            setError(err as Error);
          }
        } finally {
          setLoading(false);
        }
      };

      fetchData();

      return () => {
        controller.abort();
        setData(null);
        setError(null);
        setLoading(true);
        setPage(1);
      };
    }, []),
  );

  return { data, loading, error, fetchMore };
};

export default useApi;
