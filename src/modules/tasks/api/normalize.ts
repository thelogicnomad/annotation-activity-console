import { Task, TaskStatus, TaskType } from "../types/Task";

export function normalizeStatus(rawStatus: unknown): { status: TaskStatus; rawStatus?: string } {
  let status = TaskStatus.TODO;
  let rawStatusStr: string | undefined;

  if (typeof rawStatus === "string") {
    const cleanStatus = rawStatus.toLowerCase().replace(/[\s_-]+/g, "");
    switch (cleanStatus) {
      case "todo":
        status = TaskStatus.TODO;
        break;
      case "inprogress":
        status = TaskStatus.IN_PROGRESS;
        break;
      case "qa":
        status = TaskStatus.QA;
        break;
      case "blocked":
        status = TaskStatus.BLOCKED;
        break;
      case "done":
        status = TaskStatus.DONE;
        break;
      default:
        status = TaskStatus.TODO;
        rawStatusStr = rawStatus;
        break;
    }
  } else if (rawStatus !== undefined && rawStatus !== null) {
    rawStatusStr = String(rawStatus);
  }

  return {
    status,
    ...(rawStatusStr !== undefined ? { rawStatus: rawStatusStr } : {}),
  };
}

/**
 * Normalizes a single raw task object of type `unknown` to the strict `Task` union type.
 * Ensures timestamps, types, status casing, and annotation counts are consistent.
 * Never throws on malformed tasks, instead falling back to safe defaults.
 */
export function normalizeTask(raw: unknown): Task {
  if (!raw || typeof raw !== "object") {
    return {
      id: "unknown-id",
      title: "Malformed Task Data",
      type: "unknown",
      status: TaskStatus.TODO,
      assignee: null,
      annotationCount: 0,
      updatedAt: Date.now(),
      meta: {},
    };
  }

  const record = raw as Record<string, unknown>;

  const id = typeof record.id === "string" ? record.id : "unknown-id";
  const title = typeof record.title === "string" ? record.title : `Task ${id}`;

  // 1. Type normalization (union check)
  let type: TaskType = "unknown";
  if (record.type === "image") {
    type = "image";
  } else if (record.type === "audio") {
    type = "audio";
  } else if (record.type === "text") {
    type = "text";
  }

  // 2. Status normalization (case-insensitive mapping with documented fallback)
  const normalizedStatusObj = normalizeStatus(record.status);
  const status = normalizedStatusObj.status;
  const rawStatus = normalizedStatusObj.rawStatus;

  // 3. Assignee normalization
  let assignee: { id: string; name: string } | null = null;
  if (record.assignee && typeof record.assignee === "object") {
    const rawAssignee = record.assignee as Record<string, unknown>;
    if (typeof rawAssignee.id === "string" && typeof rawAssignee.name === "string") {
      assignee = {
        id: rawAssignee.id,
        name: rawAssignee.name,
      };
    }
  }

  // 4. Annotation count normalization (convert string to number, guard NaN)
  let annotationCount = 0;
  if (typeof record.annotationCount === "number") {
    annotationCount = Number.isNaN(record.annotationCount) ? 0 : record.annotationCount;
  } else if (typeof record.annotationCount === "string") {
    const parsed = parseInt(record.annotationCount, 10);
    annotationCount = Number.isNaN(parsed) ? 0 : parsed;
  }

  // 5. UpdatedAt normalization (ISO string vs epoch-ms -> always epoch-ms number)
  let updatedAt = Date.now();
  if (typeof record.updatedAt === "number") {
    updatedAt = Number.isNaN(record.updatedAt) ? Date.now() : record.updatedAt;
  } else if (typeof record.updatedAt === "string") {
    const parsed = Date.parse(record.updatedAt);
    updatedAt = Number.isNaN(parsed) ? Date.now() : parsed;
  }

  // 6. Meta normalization
  let meta: Record<string, unknown> = {};
  if (record.meta && typeof record.meta === "object") {
    meta = { ...record.meta } as Record<string, unknown>;
  }

  return {
    id,
    title,
    type,
    status,
    assignee,
    annotationCount,
    updatedAt,
    meta,
    ...(rawStatus !== undefined ? { rawStatus } : {}),
  } as Task;
}

/**
 * Normalizes an array of raw tasks.
 */
export function normalizeTasksPage(rawList: unknown): Task[] {
  if (!Array.isArray(rawList)) {
    return [];
  }
  return rawList.map((item) => normalizeTask(item));
}
