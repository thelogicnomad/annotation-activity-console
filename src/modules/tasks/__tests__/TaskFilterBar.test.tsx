import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, { TasksState } from "../store/tasksSlice";
import { TaskFilterBar } from "../components/TaskFilterBar";
import { TaskTable } from "../components/TaskTable";
import { Task, TaskStatus } from "../types/Task";
import "@testing-library/jest-dom";

// Helper to configure a preloaded test store
function createTestStore(preloadedTasksState?: Partial<TasksState>) {
  return configureStore({
    reducer: {
      tasks: tasksReducer,
    },
    preloadedState: preloadedTasksState
      ? {
          tasks: {
            ids: [],
            entities: {},
            currentPageTaskIds: [],
            page: 1,
            pageSize: 10,
            total: 0,
            loading: false,
            error: null,
            isStale: false,
            wsConnectionStatus: "closed" as const,
            selectedTaskId: null,
            filters: {
              type: "" as const,
              status: "" as const,
              search: "",
              sortBy: "updatedAt" as const,
              sortOrder: "desc" as const,
            },
            wsEvents: {},
            ...preloadedTasksState,
          },
        }
      : undefined,
  });
}

describe("TaskFilterBar Integration", () => {
  it("updates visible table rows when type filter changes", () => {
    const mockTasks: Task[] = [
      {
        id: "t1",
        title: "Image Classification Task",
        type: "image",
        status: TaskStatus.TODO,
        assignee: null,
        annotationCount: 1,
        updatedAt: 1000,
        meta: {},
      },
      {
        id: "t2",
        title: "Audio Transcription Task",
        type: "audio",
        status: TaskStatus.IN_PROGRESS,
        assignee: null,
        annotationCount: 2,
        updatedAt: 2000,
        meta: {},
      },
    ];

    const store = createTestStore({
      ids: ["t1", "t2"],
      entities: {
        t1: mockTasks[0],
        t2: mockTasks[1],
      },
      currentPageTaskIds: ["t1", "t2"],
      total: 2,
    });

    const mockChangePage = jest.fn();
    const mockRetry = jest.fn();

    const { container } = render(
      <Provider store={store}>
        <div>
          <TaskFilterBar />
          <TaskTable
            loading={false}
            error={null}
            onChangePage={mockChangePage}
            onRetry={mockRetry}
          />
        </div>
      </Provider>
    );

    // Verify initial rendering (both visible)
    expect(screen.getByText("Image Classification Task")).toBeInTheDocument();
    expect(screen.getByText("Audio Transcription Task")).toBeInTheDocument();

    // Select "Image" filter from the type select dropdown
    const typeSelect = container.querySelector("#task-type-filter") as HTMLSelectElement;
    expect(typeSelect).toBeInTheDocument();
    fireEvent.change(typeSelect, { target: { value: "image" } });

    // Assert rows updated dynamically (image matches, audio is removed)
    expect(screen.getByText("Image Classification Task")).toBeInTheDocument();
    expect(screen.queryByText("Audio Transcription Task")).not.toBeInTheDocument();
  });
});
