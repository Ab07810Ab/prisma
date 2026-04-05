import { Request } from "express";
import { TaskPriority, TaskStatus } from "@prisma/client";

// Extend Express Request to include authenticated user
export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
}

// Auth payloads
export interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

// Task payloads
export interface CreateTaskBody {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface UpdateTaskBody {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

// Query filters
export interface TaskQuery {
  status?: TaskStatus;
  priority?: TaskPriority;
}

// JWT Payload
export interface JwtPayload {
  id: number;
  email: string;
}
