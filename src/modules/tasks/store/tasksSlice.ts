import { createEntityAdapter, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Task, TaskStatus, TaskType } from "../types/Task";
import { fetchTasksPage } from "./tasksThunks";

// WS Log Event structure
export interface WsEventLog {
  id: string;
  type: string;
  timestamp: number;
  detail: string;
}

export interface TasksState {
  ids: string[];
  entities: Record<string, Task>;
  currentPageTaskIds: string[]; // List of IDs on the current page (from DB/cache)
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  error: string | null;
  isStale: boolean;
  wsConnectionStatus: "connecting" | "open" | "reconnecting" | "closed";
  selectedTaskId: string | null;
  filters: {
    type: TaskType | "";
    status: TaskStatus | "";
    search: string;
    sortBy: "updatedAt" | "annotationCount" | "title";
    sortOrder: "asc" | "desc";
  };
  wsEvents: Record<string, WsEventLog[]>; // Live mini-feed logs per task ID
}

// Comparer sorts tasks by updatedAt descending (newest first)
const tasksAdapter = createEntityAdapter<Task>({
  sortComparer: (a, b) => b.updatedAt - a.updatedAt,
});

const initialState: TasksState = tasksAdapter.getInitialState({
  currentPageTaskIds: [],
  page: 1,
  pageSize: 20,
  total: 0,
  loading: false,
  error: null,
  isStale: false,
  wsConnectionStatus: "closed",
  selectedTaskId: null,
  filters: {
    type: "",
    status: "",
    search: "",
    sortBy: "updatedAt",
    sortOrder: "desc",
  },
  wsEvents: {},
});

export const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setPageSize: (state, action: PayloadAction<number>) => {
      state.pageSize = action.payload;
      state.page = 1; // Reset to page 1 on page size change
    },
    setSelectedTaskId: (state, action: PayloadAction<string | null>) => {
      state.selectedTaskId = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<TasksState["filters"]>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.page = 1; // Reset page to 1 when filters change
    },
    setWsConnectionStatus: (
      state,
      action: PayloadAction<TasksState["wsConnectionStatus"]>
    ) => {
      state.wsConnectionStatus = action.payload;
    },
    setStale: (state, action: PayloadAction<boolean>) => {
      state.isStale = action.payload;
    },
    hydrateFromCache: (
      state,
      action: PayloadAction<{ tasks: Task[]; total: number; page: number }>
    ) => {
      const { tasks, total, page } = action.payload;
      // Merge cached tasks into entities adapter
      tasksAdapter.upsertMany(state, tasks);
      // Track that these are the active task IDs for this page
      state.currentPageTaskIds = tasks.map((t) => t.id);
      state.total = total;
      state.page = page;
      state.isStale = true; // Mark as stale until validated
      state.loading = false;
      state.error = null;
    },
    // WebSocket updates a task directly in the entities store
    updateTaskFromWs: (state, action: PayloadAction<Partial<Task> & { id: string }>) => {
      const existingTask = state.entities[action.payload.id];
      if (existingTask) {
        // Merge the update
        const updated = {
          ...existingTask,
          ...action.payload,
          updatedAt: action.payload.updatedAt ?? Date.now(),
        } as Task;
        tasksAdapter.upsertOne(state, updated);
      } else {
        // If task is not in local memory (out-of-range task ID from WS),
        // upsert a minimal placeholder so it displays dynamically
        const placeholder: Task = {
          id: action.payload.id,
          title: `Unloaded Task (WS Event)`,
          type: (action.payload.type as TaskType) ?? "unknown",
          status: action.payload.status ?? TaskStatus.TODO,
          assignee: action.payload.assignee ?? null,
          annotationCount: action.payload.annotationCount ?? 0,
          updatedAt: action.payload.updatedAt ?? Date.now(),
          meta: action.payload.meta ?? {},
          isPlaceholder: true,
          rawStatus: action.payload.rawStatus,
        };
        tasksAdapter.upsertOne(state, placeholder);
      }
    },
    incrementAnnotationCount: (
      state,
      action: PayloadAction<{ taskId: string; updatedAt: number }>
    ) => {
      const { taskId, updatedAt } = action.payload;
      const existingTask = state.entities[taskId];
      if (existingTask) {
        existingTask.annotationCount += 1;
        existingTask.updatedAt = updatedAt;
      } else {
        const placeholder: Task = {
          id: taskId,
          title: `Unloaded Task (WS Event)`,
          type: "unknown",
          status: TaskStatus.TODO,
          assignee: null,
          annotationCount: 1,
          updatedAt: updatedAt,
          meta: {},
          isPlaceholder: true,
        };
        tasksAdapter.upsertOne(state, placeholder);
      }
    },
    // Add real-time event logs for details feed
    addWsEvent: (
      state,
      action: PayloadAction<{ taskId: string; event: Omit<WsEventLog, "id"> }>
    ) => {
      const { taskId, event } = action.payload;
      if (!state.wsEvents[taskId]) {
        state.wsEvents[taskId] = [];
      }
      const eventLog: WsEventLog = {
        id: `${taskId}-${event.timestamp}-${Math.random().toString(36).substr(2, 9)}`,
        ...event,
      };
      state.wsEvents[taskId].push(eventLog);
      // Keep last 50 events in feed to limit memory usage
      if (state.wsEvents[taskId].length > 50) {
        state.wsEvents[taskId].shift();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasksPage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasksPage.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.isStale = false; // Successfully validated, clear stale flag

        // Upsert items of this page into the global entities pool
        tasksAdapter.upsertMany(state, action.payload.items);

        // Keep track of the active page items
        state.currentPageTaskIds = action.payload.items.map((t) => t.id);
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
      })
      .addCase(fetchTasksPage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "An unknown error occurred";
      });
  },
});

export const {
  setPage,
  setPageSize,
  setSelectedTaskId,
  setFilters,
  setWsConnectionStatus,
  setStale,
  hydrateFromCache,
  updateTaskFromWs,
  incrementAnnotationCount,
  addWsEvent,
} = tasksSlice.actions;

export default tasksSlice.reducer;
