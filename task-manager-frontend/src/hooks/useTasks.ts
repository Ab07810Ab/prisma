import { useState, useCallback } from "react";
import api from "../lib/api";
import { Task, TasksResponse, CreateTaskData, UpdateTaskData, TaskStatus, TaskPriority } from "../types";

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async (filters?: { status?: TaskStatus; priority?: TaskPriority }) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.priority) params.set("priority", filters.priority);
      const res = await api.get<TasksResponse>(`/tasks?${params}`);
      setTasks(res.data.tasks);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (data: CreateTaskData): Promise<Task> => {
    const res = await api.post<{ task: Task }>("/tasks", data);
    setTasks((prev) => [res.data.task, ...prev]);
    return res.data.task;
  }, []);

  const updateTask = useCallback(async (id: number, data: UpdateTaskData): Promise<Task> => {
    const res = await api.patch<{ task: Task }>(`/tasks/${id}`, data);
    setTasks((prev) => prev.map((t) => (t.id === id ? res.data.task : t)));
    return res.data.task;
  }, []);

  const deleteTask = useCallback(async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask };
};
