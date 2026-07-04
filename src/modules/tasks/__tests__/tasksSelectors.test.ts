import { RootState } from "@/store/store";
import { selectSortedTasks, selectFilteredTasks } from "../store/tasksSelectors";
import { Task, TaskStatus } from "../types/Task";
import { TasksState } from "../store/tasksSlice";

describe("Tasks Selectors", () => {
  const mockTasks: Task[] = [
    {
      id: "t1",
      title: "Apple Task",
      type: "image",
      status: TaskStatus.IN_PROGRESS,
      assignee: null,
      annotationCount: 10,
      updatedAt: 1000,
      meta: {},
    },
    {
      id: "t2",
      title: "Banana Task",
      type: "audio",
      status: TaskStatus.DONE,
      assignee: null,
      annotationCount: 2,
      updatedAt: 2000,
      meta: {},
    },
    {
      id: "t3",
      title: "Cherry Task",
      type: "image",
      status: TaskStatus.TODO,
      assignee: null,
      annotationCount: 5,
      updatedAt: 1500,
      meta: {},
    },
  ];

  const baseTasksState: TasksState = {
    ids: ["t1", "t2", "t3"],
    entities: {
      t1: mockTasks[0],
      t2: mockTasks[1],
      t3: mockTasks[2],
    },
    currentPageTaskIds: ["t1", "t2", "t3"],
    page: 1,
    pageSize: 3,
    total: 3,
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
  };

  const mockRootState = (tasksState: TasksState): RootState => ({
    tasks: tasksState,
  });

  it("should filter by task type", () => {
    const state = mockRootState({
      ...baseTasksState,
      filters: { ...baseTasksState.filters, type: "image" },
    });
    const result = selectFilteredTasks(state);
    expect(result).toHaveLength(2);
    expect(result.map((t) => t.id)).toEqual(expect.arrayContaining(["t1", "t3"]));
  });

  it("should filter by task status", () => {
    const state = mockRootState({
      ...baseTasksState,
      filters: { ...baseTasksState.filters, status: TaskStatus.DONE },
    });
    const result = selectFilteredTasks(state);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it("should search task title and id case-insensitively", () => {
    const state = mockRootState({
      ...baseTasksState,
      filters: { ...baseTasksState.filters, search: "banana" },
    });
    const result = selectFilteredTasks(state);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it("should sort tasks by updatedAt descending by default", () => {
    const state = mockRootState(baseTasksState);
    const result = selectSortedTasks(state);
    expect(result.map((t) => t.id)).toEqual(["t2", "t3", "t1"]); // 2000, 1500, 1000
  });

  it("should sort tasks by annotationCount ascending", () => {
    const state = mockRootState({
      ...baseTasksState,
      filters: { ...baseTasksState.filters, sortBy: "annotationCount", sortOrder: "asc" },
    });
    const result = selectSortedTasks(state);
    expect(result.map((t) => t.id)).toEqual(["t2", "t3", "t1"]); // 2, 5, 10
  });
});
