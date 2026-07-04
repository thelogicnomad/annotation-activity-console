import localforage from "localforage";

// Configure localforage instance
localforage.config({
  name: "predusk-tasks-db",
  storeName: "tasks_cache",
});

/**
 * Retrieves a cached item from IndexedDB by its key.
 */
export async function getCachedTasks<T>(key: string): Promise<T | null> {
  try {
    return await localforage.getItem<T>(key);
  } catch (error) {
    console.warn("IndexedDB cache read failure:", error);
    return null;
  }
}

/**
 * Saves an item to IndexedDB cache.
 * Uses requestIdleCallback (or setTimeout fallback) to defer serialization/writes
 * and prevent blocking the main thread during render or user interaction cycles.
 */
export function setCachedTasks<T>(key: string, data: T): void {
  const writeOperation = () => {
    localforage.setItem(key, data).catch((error) => {
      console.warn("IndexedDB cache write failure:", error);
    });
  };

  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(() => writeOperation(), { timeout: 1000 });
  } else {
    // Fallback to macro-task queue if idle callback is unavailable
    setTimeout(writeOperation, 0);
  }
}

/**
 * Clears all cache entries in the store.
 */
export async function clearCachedTasks(): Promise<void> {
  try {
    await localforage.clear();
  } catch (error) {
    console.warn("IndexedDB cache clear failure:", error);
  }
}
