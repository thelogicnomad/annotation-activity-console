export interface RawTask {
  id: string;
  title: string;
  type: string;
  status: string;
  assignee: { id: string; name: string } | null;
  annotationCount: number | string;
  updatedAt: number | string;
  meta: Record<string, unknown>;
}

export type TaskType = "image" | "audio" | "text" | "unknown";

export enum TaskStatus {
  TODO = "todo",
  IN_PROGRESS = "in_progress",
  QA = "qa",
  BLOCKED = "blocked",
  DONE = "done",
}

export interface BaseTask {
  id: string;
  title: string;
  status: TaskStatus;
  assignee: { id: string; name: string } | null;
  annotationCount: number;
  updatedAt: number; // always epoch milliseconds
  meta: Record<string, unknown>;
  rawStatus?: string; // stored when falling back to a default status
  isPlaceholder?: boolean; // flag indicating this task was created from a WS event before full fetch
}

export interface ImageTask extends BaseTask {
  type: "image";
}

export interface AudioTask extends BaseTask {
  type: "audio";
}

export interface TextTask extends BaseTask {
  type: "text";
}

export interface UnknownTask extends BaseTask {
  type: "unknown";
}

export type Task = ImageTask | AudioTask | TextTask | UnknownTask;
