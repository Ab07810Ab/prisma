import { Router, Response } from "express";
import { TaskStatus, TaskPriority } from "@prisma/client";
import prisma from "../lib/prisma";
import authMiddleware from "../middleware/auth";
import { AuthRequest, CreateTaskBody, UpdateTaskBody, TaskQuery } from "../types";

const router = Router();

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks — list all tasks for the authenticated user
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const { status, priority } = req.query as TaskQuery;

  // Validate optional filter values
  if (status && !Object.values(TaskStatus).includes(status)) {
    res.status(400).json({ message: `Invalid status. Must be one of: ${Object.values(TaskStatus).join(", ")}` });
    return;
  }

  if (priority && !Object.values(TaskPriority).includes(priority)) {
    res.status(400).json({ message: `Invalid priority. Must be one of: ${Object.values(TaskPriority).join(", ")}` });
    return;
  }

  try {
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        ...(status && { status }),
        ...(priority && { priority }),
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ tasks, count: tasks.length });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// POST /api/tasks — create a new task
router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const { title, description, status, priority, dueDate } = req.body as CreateTaskBody;

  if (!title || title.trim() === "") {
    res.status(400).json({ message: "Task title is required." });
    return;
  }

  if (status && !Object.values(TaskStatus).includes(status)) {
    res.status(400).json({ message: `Invalid status. Must be one of: ${Object.values(TaskStatus).join(", ")}` });
    return;
  }

  if (priority && !Object.values(TaskPriority).includes(priority)) {
    res.status(400).json({ message: `Invalid priority. Must be one of: ${Object.values(TaskPriority).join(", ")}` });
    return;
  }

  try {
    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description,
        status: status ?? TaskStatus.TO_DO,
        priority: priority ?? TaskPriority.MEDIUM,
        dueDate: dueDate ? new Date(dueDate) : null,
        userId,
      },
    });

    res.status(201).json({ message: "Task created successfully.", task });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// GET /api/tasks/:id — get a single task
router.get("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ message: "Invalid task ID." });
    return;
  }

  try {
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      res.status(404).json({ message: "Task not found." });
      return;
    }

    // Enforce ownership — User A cannot read User B's tasks
    if (task.userId !== userId) {
      res.status(403).json({ message: "Forbidden. You do not own this task." });
      return;
    }

    res.status(200).json({ task });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// PATCH /api/tasks/:id — update a task
router.patch("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ message: "Invalid task ID." });
    return;
  }

  const { title, description, status, priority, dueDate } = req.body as UpdateTaskBody;

  if (status && !Object.values(TaskStatus).includes(status)) {
    res.status(400).json({ message: `Invalid status. Must be one of: ${Object.values(TaskStatus).join(", ")}` });
    return;
  }

  if (priority && !Object.values(TaskPriority).includes(priority)) {
    res.status(400).json({ message: `Invalid priority. Must be one of: ${Object.values(TaskPriority).join(", ")}` });
    return;
  }

  try {
    const existing = await prisma.task.findUnique({ where: { id: taskId } });

    if (!existing) {
      res.status(404).json({ message: "Task not found." });
      return;
    }

    // Enforce ownership — User A cannot update User B's tasks
    if (existing.userId !== userId) {
      res.status(403).json({ message: "Forbidden. You do not own this task." });
      return;
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
        ...(priority !== undefined && { priority }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
    });

    res.status(200).json({ message: "Task updated successfully.", task: updated });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// DELETE /api/tasks/:id — delete a task
router.delete("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ message: "Invalid task ID." });
    return;
  }

  try {
    const existing = await prisma.task.findUnique({ where: { id: taskId } });

    if (!existing) {
      res.status(404).json({ message: "Task not found." });
      return;
    }

    // Enforce ownership — User A cannot delete User B's tasks
    if (existing.userId !== userId) {
      res.status(403).json({ message: "Forbidden. You do not own this task." });
      return;
    }

    await prisma.task.delete({ where: { id: taskId } });

    res.status(200).json({ message: "Task deleted successfully." });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

export default router;
