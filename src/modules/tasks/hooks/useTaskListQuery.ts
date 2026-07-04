import { useEffect, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getCachedTasks, setCachedTasks } from "@/lib/indexedDbCache";
import { hydrateFromCache, setPage } from "../store/tasksSlice";
import { fetchTasksPage } from "../store/tasksThunks";
import { selectPagination, selectLoadingState, selectStaleState } from "../store/tasksSelectors";
import { Task } from "../types/Task";

interface CachedPageData {
  items: Task[];
  total: number;
  page: number;
}

export function useTaskListQuery() {
  const dispatch = useAppDispatch();
  const { page, pageSize } = useAppSelector(selectPagination);
  const { loading, error } = useAppSelector(selectLoadingState);
  const isStale = useAppSelector(selectStaleState);

  const fetchPage = useCallback(
    async (targetPage: number) => {
      const cacheKey = `tasks-page-${targetPage}-sz-${pageSize}`;

      // 1. Try to read from IndexedDB cache first for immediate hydration
      const cached = await getCachedTasks<CachedPageData>(cacheKey);
      if (cached) {
        dispatch(
          hydrateFromCache({
            tasks: cached.items,
            total: cached.total,
            page: cached.page,
          })
        );
      }

      // 2. Perform the network request to fetch fresh data (revalidation)
      const resultAction = await dispatch(
        fetchTasksPage({ page: targetPage, pageSize })
      );

      // 3. Cache the fresh data in IndexedDB on success
      if (fetchTasksPage.fulfilled.match(resultAction)) {
        const payload = resultAction.payload;
        setCachedTasks(cacheKey, {
          items: payload.items,
          total: payload.total,
          page: payload.page,
        });
      }
    },
    [dispatch, pageSize]
  );

  // Trigger hydration/fetching on page or config change
  useEffect(() => {
    fetchPage(page);
  }, [fetchPage, page]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      dispatch(setPage(newPage));
    },
    [dispatch]
  );

  const handleRetry = useCallback(() => {
    fetchPage(page);
  }, [fetchPage, page]);

  return {
    page,
    pageSize,
    loading,
    error,
    isStale,
    changePage: handlePageChange,
    retry: handleRetry,
  };
}
