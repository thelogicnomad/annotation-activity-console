import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "@/store/store";
import { TasksState } from "./tasksSlice";
import { Task } from "../types/Task";

// Base State selector
export const selectTasksState = (state: RootState): TasksState => state.tasks;

// Entities selectors
export const selectTasksEntities = createSelector(
  selectTasksState,
  (state) => state.entities
);

export const selectCurrentPageTaskIds = createSelector(
  selectTasksState,
  (state) => state.currentPageTaskIds
);

// Map the IDs on the current page to their full entity details
export const selectCurrentPageTasks = createSelector(
  [selectCurrentPageTaskIds, selectTasksEntities],
  (ids, entities) => {
    return ids.map((id) => entities[id]).filter((task): task is Task => task !== undefined);
  }
);

// Select filter options
export const selectFilters = createSelector(
  selectTasksState,
  (state) => state.filters
);

// Filtered tasks on current page: filtered by type, status, and search term
export const selectFilteredTasks = createSelector(
  [selectCurrentPageTasks, selectFilters],
  (tasks, filters) => {
    const { type, status, search } = filters;
    let result = tasks;

    // Filter by type
    if (type) {
      result = result.filter((task) => task.type === type);
    }

    // Filter by status
    if (status) {
      result = result.filter((task) => task.status === status);
    }

    // Filter by search term (searches title and ID, case-insensitive)
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.id.toLowerCase().includes(query)
      );
    }

    return result;
  }
);

// Sorted tasks: applies chosen sort key and order
export const selectSortedTasks = createSelector(
  [selectFilteredTasks, selectFilters],
  (tasks, filters) => {
    const { sortBy, sortOrder } = filters;
    const sorted = [...tasks];

    sorted.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "updatedAt") {
        comparison = a.updatedAt - b.updatedAt;
      } else if (sortBy === "annotationCount") {
        comparison = a.annotationCount - b.annotationCount;
      } else if (sortBy === "title") {
        comparison = a.title.localeCompare(b.title);
      }

      return sortOrder === "desc" ? -comparison : comparison;
    });

    return sorted;
  }
);

// Selection selectors
export const selectSelectedTaskId = createSelector(
  selectTasksState,
  (state) => state.selectedTaskId
);

export const selectSelectedTask = createSelector(
  [selectSelectedTaskId, selectTasksEntities],
  (selectedId, entities) => (selectedId ? entities[selectedId] || null : null)
);

// Live WS events selectors
export const selectAllWsEvents = createSelector(
  selectTasksState,
  (state) => state.wsEvents
);

export const selectSelectedTaskEvents = createSelector(
  [selectSelectedTaskId, selectAllWsEvents],
  (selectedId, wsEvents) => (selectedId ? wsEvents[selectedId] || [] : [])
);

// General Metadata Selectors
export const selectPagination = createSelector(
  selectTasksState,
  (state) => ({
    page: state.page,
    pageSize: state.pageSize,
    total: state.total,
  })
);

export const selectConnectionStatus = createSelector(
  selectTasksState,
  (state) => state.wsConnectionStatus
);

export const selectStaleState = createSelector(
  selectTasksState,
  (state) => state.isStale
);

export const selectLoadingState = createSelector(
  selectTasksState,
  (state) => ({
    loading: state.loading,
    error: state.error,
  })
);
