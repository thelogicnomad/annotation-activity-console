import { normalizeTask } from "../api/normalize";
import { TaskStatus } from "../types/Task";

describe("normalizeTask", () => {
  it("should handle mixed timestamp formats (ISO string vs epoch-ms)", () => {
    const rawWithIso = {
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "todo",
      assignee: null,
      annotationCount: 5,
      updatedAt: "2026-07-04T12:00:00.000Z",
      meta: {},
    };
    const rawWithEpoch = {
      id: "t2",
      title: "Task 2",
      type: "audio",
      status: "todo",
      assignee: null,
      annotationCount: 5,
      updatedAt: 1719600000000,
      meta: {},
    };

    const taskIso = normalizeTask(rawWithIso);
    const taskEpoch = normalizeTask(rawWithEpoch);

    expect(taskIso.updatedAt).toBe(Date.parse("2026-07-04T12:00:00.000Z"));
    expect(taskEpoch.updatedAt).toBe(1719600000000);
  });

  it("should handle string vs number annotationCount", () => {
    const rawWithStringCount = {
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "todo",
      assignee: null,
      annotationCount: "12",
      updatedAt: 1719600000000,
      meta: {},
    };
    const rawWithInvalidStringCount = {
      id: "t2",
      title: "Task 2",
      type: "image",
      status: "todo",
      assignee: null,
      annotationCount: "abc",
      updatedAt: 1719600000000,
      meta: {},
    };

    const task1 = normalizeTask(rawWithStringCount);
    const task2 = normalizeTask(rawWithInvalidStringCount);

    expect(task1.annotationCount).toBe(12);
    expect(task2.annotationCount).toBe(0);
  });

  it("should handle null assignee and valid assignees", () => {
    const rawWithNull = {
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "todo",
      assignee: null,
      annotationCount: 1,
      updatedAt: 1719600000000,
      meta: {},
    };
    const rawWithAssignee = {
      id: "t2",
      title: "Task 2",
      type: "image",
      status: "todo",
      assignee: { id: "u1", name: "Asha" },
      annotationCount: 1,
      updatedAt: 1719600000000,
      meta: {},
    };

    const task1 = normalizeTask(rawWithNull);
    const task2 = normalizeTask(rawWithAssignee);

    expect(task1.assignee).toBeNull();
    expect(task2.assignee).toEqual({ id: "u1", name: "Asha" });
  });

  it("should normalize unknown task types to 'unknown'", () => {
    const rawWithVideo = {
      id: "t1",
      title: "Task 1",
      type: "video", // unknown type
      status: "todo",
      assignee: null,
      annotationCount: 1,
      updatedAt: 1719600000000,
      meta: {},
    };

    const task = normalizeTask(rawWithVideo);
    expect(task.type).toBe("unknown");
  });

  it("should normalize status casing and map unrecognized status to 'todo' with rawStatus details", () => {
    const cases = [
      { input: "in_progress", expected: TaskStatus.IN_PROGRESS },
      { input: "InProgress", expected: TaskStatus.IN_PROGRESS },
      { input: "done", expected: TaskStatus.DONE },
      { input: "QA", expected: TaskStatus.QA },
      { input: "todo", expected: TaskStatus.TODO },
      { input: "BLOCKED", expected: TaskStatus.BLOCKED },
    ];

    cases.forEach(({ input, expected }) => {
      const task = normalizeTask({
        id: "t1",
        title: "Task 1",
        type: "image",
        status: input,
        assignee: null,
        annotationCount: 1,
        updatedAt: 1719600000000,
        meta: {},
      });
      expect(task.status).toBe(expected);
      expect(task.rawStatus).toBeUndefined();
    });

    const taskFallback = normalizeTask({
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "WAITING_ON_APPROVAL",
      assignee: null,
      annotationCount: 1,
      updatedAt: 1719600000000,
      meta: {},
    });
    expect(taskFallback.status).toBe(TaskStatus.TODO);
    expect(taskFallback.rawStatus).toBe("WAITING_ON_APPROVAL");
  });

  it("should handle completely malformed tasks without throwing", () => {
    const badRecord = null;
    const badRecord2 = { foo: "bar" };

    expect(() => normalizeTask(badRecord)).not.toThrow();
    expect(() => normalizeTask(badRecord2)).not.toThrow();

    const result = normalizeTask(badRecord2);
    expect(result.id).toBe("unknown-id");
    expect(result.title).toBe("Task unknown-id");
  });
});
