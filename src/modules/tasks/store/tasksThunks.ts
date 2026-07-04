import { createAsyncThunk } from "@reduxjs/toolkit";
import { normalizeTasksPage } from "../api/normalize";
import { Task } from "../types/Task";

interface FetchTasksResponse {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
}

export const fetchTasksPage = createAsyncThunk<
  FetchTasksResponse,
  { page: number; pageSize: number },
  { rejectValue: string }
>("tasks/fetchTasksPage", async ({ page, pageSize }, { rejectWithValue }) => {
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    const response = await fetch(`${apiBase}/api/tasks?page=${page}&pageSize=${pageSize}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch tasks: ${response.statusText}`);
    }

    const data = (await response.json()) as {
      page: number;
      pageSize: number;
      total: number;
      items: unknown[];
    };

    // Normalize the raw data at the boundary
    const normalizedItems = normalizeTasksPage(data.items);

    return {
      items: normalizedItems,
      total: data.total,
      page: data.page,
      pageSize: data.pageSize,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch tasks page";
    return rejectWithValue(message);
  }
});
